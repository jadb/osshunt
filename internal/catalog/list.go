package catalog

import (
	"bytes"
	"encoding/json"
	"strconv"
)

// DefaultLimit is how many items a list returns unless --limit says otherwise.
const DefaultLimit = 50

// List is the envelope every list command answers with: the items on
// this page, how many matched in all, and whether the limit cut some off.
type List[T any] struct {
	Total     int  `json:"total"`
	Count     int  `json:"count"`
	Truncated bool `json:"truncated"`
	Items     []T  `json:"items"`
}

// Compact field sets, per noun: enough to pick a candidate without a
// follow-up call. `get` and --full return the whole snapshot record.
var (
	categoryFields    = []string{"id", "name", "audienceReach", "audienceRank"}
	softwareFields    = []string{"id", "name", "url", "categories"}
	alternativeFields = []string{"id", "name", "url", "repo", "license", "osi", "tier", "selfHostable", "categories"}
	mappingFields     = []string{"id", "from", "to", "fit"}
	pricingFields     = []string{"entryAmount", "currency", "period", "unit"}
)

// project keeps the named top-level keys of a JSON object, in the order
// given, values untouched. Missing keys are omitted.
func project(r Record, keys ...string) Record {
	var m map[string]json.RawMessage
	if json.Unmarshal(r, &m) != nil {
		return r
	}
	var b bytes.Buffer
	b.WriteByte('{')
	first := true
	for _, k := range keys {
		v, ok := m[k]
		if !ok {
			continue
		}
		if !first {
			b.WriteByte(',')
		}
		first = false
		kb, _ := json.Marshal(k)
		b.Write(kb)
		b.WriteByte(':')
		b.Write(v)
	}
	b.WriteByte('}')
	return Record(b.Bytes())
}

func compactSoftware(r Record) Record {
	out := project(r, softwareFields...)
	var m map[string]json.RawMessage
	if json.Unmarshal(r, &m) == nil && m["pricing"] != nil {
		out = splice(out, "pricing", project(Record(m["pricing"]), pricingFields...))
	}
	return out
}

func compactAlternative(r Record) Record {
	out := project(r, alternativeFields...)
	var m struct {
		Mapping map[string]json.RawMessage `json:"mapping"`
	}
	if json.Unmarshal(r, &m) == nil && m.Mapping != nil {
		for _, k := range []string{"fit", "migrationNotes"} {
			if v, ok := m.Mapping[k]; ok {
				out = splice(out, k, Record(v))
			}
		}
	}
	return out
}

// listOpts are the paging flags every list shares.
type listOpts struct {
	full  bool
	limit int
}

func parseListOpts(flags map[string]string, allowFull bool) (listOpts, error) {
	o := listOpts{limit: DefaultLimit}
	if v, ok := flags["full"]; ok {
		b, err := strconv.ParseBool(v)
		if err != nil {
			return o, usage("--full %q: want true or false", v)
		}
		o.full = b
	}
	if v, ok := flags["limit"]; ok {
		n, err := strconv.Atoi(v)
		if err != nil || n < 0 {
			return o, usage("--limit %q: want a number, 0 for no limit", v)
		}
		o.limit = n
	}
	return o, nil
}

func page[T any](items []T, o listOpts) List[T] {
	total := len(items)
	if o.limit > 0 && total > o.limit {
		items = items[:o.limit]
	}
	if items == nil {
		items = []T{}
	}
	return List[T]{Total: total, Count: len(items), Truncated: len(items) < total, Items: items}
}

func records(in []Record, o listOpts, compact func(Record) Record) List[Record] {
	if !o.full {
		// compact only what the page keeps
		if o.limit > 0 && len(in) > o.limit {
			out := make([]Record, o.limit)
			for i := range out {
				out[i] = compact(in[i])
			}
			l := page(in, o)
			l.Items = out
			return l
		}
		out := make([]Record, len(in))
		for i, r := range in {
			out[i] = compact(r)
		}
		return page(out, o)
	}
	return page(in, o)
}
