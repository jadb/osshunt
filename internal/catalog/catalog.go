// Package catalog is the read-only view over the committed snapshots:
// categories, paid software, OSS alternatives and the mappings between
// them. Records pass through as snapshot JSON; only the fields used to
// filter are typed.
package catalog

import (
	"encoding/json"
	"fmt"
	"sort"
	"strings"

	"github.com/invopop/jsonschema"
)

// heldBack lists the tiers withheld everywhere, as the site does: the
// OSS product and every mapping that points to it are neither listed,
// linked nor counted.
var heldBack = map[string]bool{"U": true}

// Record is one snapshot record, passed through untouched.
type Record json.RawMessage

// MarshalJSON returns the record bytes as they were read.
func (r Record) MarshalJSON() ([]byte, error) {
	if len(r) == 0 {
		return []byte("null"), nil
	}
	return r, nil
}

// UnmarshalJSON keeps the raw bytes.
func (r *Record) UnmarshalJSON(b []byte) error {
	*r = append((*r)[0:0], b...)
	return nil
}

// JSONSchema describes a record as an open object; the field-level
// schemas live in data/collections/*.schema.json.
func (Record) JSONSchema() *jsonschema.Schema {
	return &jsonschema.Schema{Type: "object", AdditionalProperties: jsonschema.TrueSchema}
}

type product struct {
	ID           string   `json:"id"`
	Name         string   `json:"name"`
	Kind         string   `json:"kind"`
	URL          string   `json:"url"`
	Categories   []string `json:"categories"`
	Tier         string   `json:"tier"`
	OSI          bool     `json:"osi"`
	SelfHostable bool     `json:"selfHostable"`
	Profile      struct {
		CheckedAt string `json:"checkedAt"`
	} `json:"profile"`
	Health struct {
		CheckedAt string `json:"checkedAt"`
	} `json:"health"`
	raw Record
}

type category struct {
	ID           string `json:"id"`
	AudienceRank int    `json:"audienceRank"`
	raw          Record
}

type mapping struct {
	ID   string `json:"id"`
	From string `json:"from"`
	To   string `json:"to"`
	Fit  string `json:"fit"`
	raw  Record
}

// Catalog is an immutable, filtered view of one snapshot set.
type Catalog struct {
	categories []category
	software   []product // paid
	oss        []product // OSS, held-back tiers removed
	mappings   []mapping // mappings to held-back products removed

	byID      map[string]*product // paid and OSS, held-back removed
	catByID   map[string]*category
	mapByID   map[string]*mapping
	mapByFrom map[string][]*mapping
	mapByTo   map[string][]*mapping
	checkedAt string
}

// New builds a Catalog from the three snapshot files.
func New(categoriesJSON, productsJSON, alternativesJSON []byte) (*Catalog, error) {
	var cats, prods, maps []json.RawMessage
	for _, in := range []struct {
		name string
		src  []byte
		dst  *[]json.RawMessage
	}{{"categories", categoriesJSON, &cats}, {"products", productsJSON, &prods}, {"alternatives", alternativesJSON, &maps}} {
		if err := json.Unmarshal(in.src, in.dst); err != nil {
			return nil, fmt.Errorf("catalog: %s: %w", in.name, err)
		}
	}
	c := &Catalog{
		byID: map[string]*product{}, catByID: map[string]*category{},
		mapByID: map[string]*mapping{}, mapByFrom: map[string][]*mapping{}, mapByTo: map[string][]*mapping{},
	}
	for _, raw := range cats {
		var x category
		if err := json.Unmarshal(raw, &x); err != nil {
			return nil, fmt.Errorf("catalog: category: %w", err)
		}
		x.raw = Record(raw)
		c.categories = append(c.categories, x)
	}
	sort.SliceStable(c.categories, func(i, j int) bool {
		if c.categories[i].AudienceRank != c.categories[j].AudienceRank {
			return c.categories[i].AudienceRank < c.categories[j].AudienceRank
		}
		return c.categories[i].ID < c.categories[j].ID
	})
	held := map[string]bool{}
	for _, raw := range prods {
		var p product
		if err := json.Unmarshal(raw, &p); err != nil {
			return nil, fmt.Errorf("catalog: product: %w", err)
		}
		p.raw = Record(raw)
		switch {
		case p.Kind == "oss" && heldBack[p.Tier]:
			held[p.ID] = true
			continue
		case p.Kind == "oss":
			c.oss = append(c.oss, p)
		default:
			c.software = append(c.software, p)
		}
		for _, d := range []string{p.Profile.CheckedAt, p.Health.CheckedAt} {
			if d > c.checkedAt {
				c.checkedAt = d
			}
		}
	}
	for i := range c.software {
		c.byID[c.software[i].ID] = &c.software[i]
	}
	for i := range c.oss {
		c.byID[c.oss[i].ID] = &c.oss[i]
	}
	for i := range c.categories {
		c.catByID[c.categories[i].ID] = &c.categories[i]
	}
	for _, raw := range maps {
		var m mapping
		if err := json.Unmarshal(raw, &m); err != nil {
			return nil, fmt.Errorf("catalog: mapping: %w", err)
		}
		if held[m.To] {
			continue
		}
		m.raw = Record(raw)
		c.mappings = append(c.mappings, m)
	}
	for i := range c.mappings {
		m := &c.mappings[i]
		c.mapByID[m.ID] = m
		c.mapByFrom[m.From] = append(c.mapByFrom[m.From], m)
		c.mapByTo[m.To] = append(c.mapByTo[m.To], m)
	}
	return c, nil
}

// Info is the catalog summary.
type Info struct {
	Version   string `json:"version" table:"VERSION"`
	CheckedAt string `json:"checkedAt" table:"CHECKED"`
	Counts    Counts `json:"counts" table:"-"`
}

// Counts are the visible record counts.
type Counts struct {
	Categories   int `json:"categories"`
	Software     int `json:"software"`
	Alternatives int `json:"alternatives"`
	Mappings     int `json:"mappings"`
}

// Info summarises the catalog; version is the build version.
func (c *Catalog) Info(version string) Info {
	return Info{Version: version, CheckedAt: c.checkedAt, Counts: Counts{
		Categories: len(c.categories), Software: len(c.software),
		Alternatives: len(c.oss), Mappings: len(c.mappings),
	}}
}

// Hit is one search result.
type Hit struct {
	ID         string   `json:"id"`
	Name       string   `json:"name"`
	Kind       string   `json:"kind"`
	URL        string   `json:"url"`
	Categories []string `json:"categories"`
	Tier       string   `json:"tier,omitempty"`
}

// Search matches the query, case-insensitively, against product ids and
// names (paid and OSS). Exact matches rank first, then prefixes, then
// substrings; ties break by id.
func (c *Catalog) Search(query string) []Hit {
	q := strings.ToLower(strings.TrimSpace(query))
	type scored struct {
		p    *product
		rank int
	}
	var found []scored
	for _, list := range [][]product{c.software, c.oss} {
		for i := range list {
			p := &list[i]
			id, name := strings.ToLower(p.ID), strings.ToLower(p.Name)
			rank := -1
			switch {
			case q == "":
			case id == q || name == q:
				rank = 0
			case strings.HasPrefix(id, q) || strings.HasPrefix(name, q):
				rank = 1
			case strings.Contains(id, q) || strings.Contains(name, q):
				rank = 2
			}
			if rank >= 0 {
				found = append(found, scored{p, rank})
			}
		}
	}
	sort.SliceStable(found, func(i, j int) bool {
		if found[i].rank != found[j].rank {
			return found[i].rank < found[j].rank
		}
		return found[i].p.ID < found[j].p.ID
	})
	out := make([]Hit, 0, len(found))
	for _, f := range found {
		out = append(out, Hit{ID: f.p.ID, Name: f.p.Name, Kind: f.p.Kind, URL: f.p.URL, Categories: f.p.Categories, Tier: f.p.Tier})
	}
	return out
}

// Categories lists categories ordered by audienceRank.
func (c *Catalog) Categories() []Record {
	out := make([]Record, 0, len(c.categories))
	for _, x := range c.categories {
		out = append(out, x.raw)
	}
	return out
}

// Category returns one category.
func (c *Catalog) Category(id string) (Record, bool) {
	if x, ok := c.catByID[id]; ok {
		return x.raw, true
	}
	return nil, false
}

// HasCategory reports whether the id names a category.
func (c *Catalog) HasCategory(id string) bool { _, ok := c.catByID[id]; return ok }

func inCategory(p *product, cat string) bool {
	if cat == "" {
		return true
	}
	for _, x := range p.Categories {
		if x == cat {
			return true
		}
	}
	return false
}

// Software lists paid products, optionally within one category.
func (c *Catalog) Software(cat string) []Record {
	out := []Record{}
	for i := range c.software {
		if inCategory(&c.software[i], cat) {
			out = append(out, c.software[i].raw)
		}
	}
	return out
}

// SoftwareGet returns one paid product.
func (c *Catalog) SoftwareGet(id string) (Record, bool) {
	if p, ok := c.byID[id]; ok && p.Kind != "oss" {
		return p.raw, true
	}
	return nil, false
}

// AlternativeGet returns one OSS product.
func (c *Catalog) AlternativeGet(id string) (Record, bool) {
	if p, ok := c.byID[id]; ok && p.Kind == "oss" {
		return p.raw, true
	}
	return nil, false
}

// Fits are the mapping fit values, best first.
var Fits = []string{"drop-in", "partial", "different-approach"}

// Tiers are the tiers a caller may filter on; U is held back.
var Tiers = []string{"A", "B", "C", "S"}

func fitRank(f string) int {
	for i, x := range Fits {
		if x == f {
			return i
		}
	}
	return len(Fits)
}

// AltFilter selects OSS alternatives. Nil booleans do not filter.
type AltFilter struct {
	For          string   // paid id: only its mapped alternatives, with the mapping joined
	Category     string   // category id
	Tiers        []string // empty = all visible tiers
	Fit          string   // mapping fit
	OSI          *bool
	SelfHostable *bool
}

// Alternatives lists OSS alternatives. With For set, each record carries
// its mapping under "mapping" and the list is ordered by fit, then id.
func (c *Catalog) Alternatives(f AltFilter) []Record {
	tiers := map[string]bool{}
	for _, t := range f.Tiers {
		tiers[t] = true
	}
	ok := func(p *product) bool {
		return inCategory(p, f.Category) &&
			(len(tiers) == 0 || tiers[p.Tier]) &&
			(f.OSI == nil || p.OSI == *f.OSI) &&
			(f.SelfHostable == nil || p.SelfHostable == *f.SelfHostable)
	}
	out := []Record{}
	if f.For != "" {
		ms := append([]*mapping(nil), c.mapByFrom[f.For]...)
		sort.SliceStable(ms, func(i, j int) bool {
			if ri, rj := fitRank(ms[i].Fit), fitRank(ms[j].Fit); ri != rj {
				return ri < rj
			}
			return ms[i].To < ms[j].To
		})
		for _, m := range ms {
			p := c.byID[m.To]
			if p == nil || p.Kind != "oss" || !ok(p) || (f.Fit != "" && m.Fit != f.Fit) {
				continue
			}
			out = append(out, splice(p.raw, "mapping", m.raw))
		}
		return out
	}
	for i := range c.oss {
		p := &c.oss[i]
		if !ok(p) {
			continue
		}
		if f.Fit != "" && !c.hasFit(p.ID, f.Fit) {
			continue
		}
		out = append(out, p.raw)
	}
	return out
}

func (c *Catalog) hasFit(to, fit string) bool {
	for _, m := range c.mapByTo[to] {
		if m.Fit == fit {
			return true
		}
	}
	return false
}

// HasSoftware reports whether id names a visible paid product.
func (c *Catalog) HasSoftware(id string) bool { _, ok := c.SoftwareGet(id); return ok }

// MappingGet returns one mapping with both products joined under
// "software" and "alternative".
func (c *Catalog) MappingGet(id string) (Record, bool) {
	m, ok := c.mapByID[id]
	if !ok {
		return nil, false
	}
	r := m.raw
	if p := c.byID[m.From]; p != nil {
		r = splice(r, "software", p.raw)
	}
	if p := c.byID[m.To]; p != nil {
		r = splice(r, "alternative", p.raw)
	}
	return r, true
}

// Mappings lists mappings, optionally from one paid product.
func (c *Catalog) Mappings(from string) []Record {
	out := []Record{}
	for i := range c.mappings {
		if from == "" || c.mappings[i].From == from {
			out = append(out, c.mappings[i].raw)
		}
	}
	return out
}

// splice adds key: val to the JSON object obj without re-encoding it.
func splice(obj Record, key string, val Record) Record {
	b := []byte(obj)
	end := len(b) - 1
	for end >= 0 && b[end] != '}' {
		end--
	}
	if end < 0 {
		return obj
	}
	k, _ := json.Marshal(key)
	out := make([]byte, 0, len(b)+len(k)+len(val)+2)
	out = append(out, b[:end]...)
	out = append(out, ',')
	out = append(out, k...)
	out = append(out, ':')
	out = append(out, val...)
	out = append(out, '}')
	return out
}
