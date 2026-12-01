package catalog

import (
	"context"
	"encoding/json"
	"fmt"
	"strconv"
	"strings"
)

// Request is one command call: the command path ("alternative list"),
// the flags the caller set, and its positional arguments. The embedded
// source runs it against the snapshots; the remote source sends it to
// the REST projection of the same command.
type Request struct {
	Path  string
	Flags map[string]string
	Args  []string
}

// ErrKind classifies a failure so every surface can map it to its own
// status or exit code.
type ErrKind int

const (
	// KindUsage is a bad flag or argument (exit 2, HTTP 400).
	KindUsage ErrKind = iota + 1
	// KindNotFound is an unknown id (exit 3, HTTP 404).
	KindNotFound
	// KindTransient is a retryable failure, such as the network (exit 6).
	KindTransient
	// KindGeneric is any other failure (exit 1).
	KindGeneric
	// KindAuth is a missing or rejected API key (exit 5, HTTP 401).
	KindAuth
)

// Error is a classified source failure.
type Error struct {
	Kind ErrKind
	Msg  string
}

func (e *Error) Error() string { return e.Msg }

func usage(format string, a ...any) error {
	return &Error{KindUsage, fmt.Sprintf(format, a...)}
}
func notFound(format string, a ...any) error {
	return &Error{KindNotFound, fmt.Sprintf(format, a...)}
}

// Source answers a Request with the command's JSON data.
type Source interface {
	Call(ctx context.Context, req Request) (json.RawMessage, error)
}

// Embedded answers from an in-process Catalog.
type Embedded struct {
	Cat     *Catalog
	Version string
}

// Call implements Source.
func (e Embedded) Call(_ context.Context, req Request) (json.RawMessage, error) {
	c := e.Cat
	one := func() (string, error) {
		if len(req.Args) != 1 || strings.TrimSpace(req.Args[0]) == "" {
			return "", usage("%s takes exactly one argument", req.Path)
		}
		return strings.ToLower(strings.TrimSpace(req.Args[0])), nil
	}
	none := func() error {
		if len(req.Args) != 0 {
			return usage("%s takes no arguments", req.Path)
		}
		return nil
	}
	flag := func(name string) string { return strings.ToLower(strings.TrimSpace(req.Flags[name])) }
	switch req.Path {
	case "catalog info":
		if err := none(); err != nil {
			return nil, err
		}
		return json.Marshal(c.Info(e.Version))
	case "catalog search":
		if len(req.Args) != 1 || strings.TrimSpace(req.Args[0]) == "" {
			return nil, usage("catalog search takes one query")
		}
		o, err := parseListOpts(req.Flags, false)
		if err != nil {
			return nil, err
		}
		return json.Marshal(page(c.Search(req.Args[0]), o))
	case "category list":
		if err := none(); err != nil {
			return nil, err
		}
		o, err := parseListOpts(req.Flags, true)
		if err != nil {
			return nil, err
		}
		return json.Marshal(records(c.Categories(), o, func(r Record) Record { return project(r, categoryFields...) }))
	case "category get":
		id, err := one()
		if err != nil {
			return nil, err
		}
		r, ok := c.Category(id)
		if !ok {
			return nil, notFound("category %q not found", id)
		}
		return json.Marshal(r)
	case "software list":
		if err := none(); err != nil {
			return nil, err
		}
		cat := flag("category")
		if cat != "" && !c.HasCategory(cat) {
			return nil, notFound("category %q not found", cat)
		}
		o, err := parseListOpts(req.Flags, true)
		if err != nil {
			return nil, err
		}
		return json.Marshal(records(c.Software(cat), o, compactSoftware))
	case "software get":
		id, err := one()
		if err != nil {
			return nil, err
		}
		r, ok := c.SoftwareGet(id)
		if !ok {
			return nil, notFound("software %q not found", id)
		}
		return json.Marshal(r)
	case "alternative list":
		if err := none(); err != nil {
			return nil, err
		}
		f, err := e.altFilter(req)
		if err != nil {
			return nil, err
		}
		o, err := parseListOpts(req.Flags, true)
		if err != nil {
			return nil, err
		}
		return json.Marshal(records(c.Alternatives(f), o, compactAlternative))
	case "alternative get":
		id, err := one()
		if err != nil {
			return nil, err
		}
		r, ok := c.AlternativeGet(id)
		if !ok {
			return nil, notFound("alternative %q not found", id)
		}
		return json.Marshal(r)
	case "mapping get":
		id, err := one()
		if err != nil {
			return nil, err
		}
		r, ok := c.MappingGet(id)
		if !ok {
			return nil, notFound("mapping %q not found", id)
		}
		return json.Marshal(r)
	case "mapping list":
		if err := none(); err != nil {
			return nil, err
		}
		from := flag("from")
		if from != "" && !c.HasSoftware(from) {
			return nil, notFound("software %q not found", from)
		}
		o, err := parseListOpts(req.Flags, true)
		if err != nil {
			return nil, err
		}
		return json.Marshal(records(c.Mappings(from), o, func(r Record) Record { return project(r, mappingFields...) }))
	}
	return nil, notFound("unknown command %q", req.Path)
}

func (e Embedded) altFilter(req Request) (AltFilter, error) {
	c := e.Cat
	f := AltFilter{
		For:      strings.ToLower(strings.TrimSpace(req.Flags["for"])),
		Category: strings.ToLower(strings.TrimSpace(req.Flags["category"])),
		Fit:      strings.ToLower(strings.TrimSpace(req.Flags["fit"])),
	}
	if f.For != "" && !c.HasSoftware(f.For) {
		return f, notFound("software %q not found", f.For)
	}
	if f.Category != "" && !c.HasCategory(f.Category) {
		return f, notFound("category %q not found", f.Category)
	}
	if f.Fit != "" && !contains(Fits, f.Fit) {
		return f, usage("--fit %q: want one of %s", f.Fit, strings.Join(Fits, ", "))
	}
	if t := strings.TrimSpace(req.Flags["tier"]); t != "" {
		for _, part := range strings.Split(t, ",") {
			part = strings.ToUpper(strings.TrimSpace(part))
			if !contains(Tiers, part) {
				return f, usage("--tier %q: want a comma list of %s", part, strings.Join(Tiers, ", "))
			}
			f.Tiers = append(f.Tiers, part)
		}
	}
	for name, dst := range map[string]**bool{"osi": &f.OSI, "self-hostable": &f.SelfHostable} {
		v, ok := req.Flags[name]
		if !ok {
			continue
		}
		b, err := strconv.ParseBool(v)
		if err != nil {
			return f, usage("--%s %q: want true or false", name, v)
		}
		*dst = &b
	}
	return f, nil
}

func contains(list []string, s string) bool {
	for _, x := range list {
		if x == s {
			return true
		}
	}
	return false
}
