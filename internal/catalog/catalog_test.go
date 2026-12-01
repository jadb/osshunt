package catalog

import (
	"encoding/json"
	"os"
	"path/filepath"
	"sort"
	"strings"
	"testing"
)

func snapshot(t testing.TB, name string) []byte {
	t.Helper()
	b, err := os.ReadFile(filepath.Join("..", "..", "data", "collections", name+".json"))
	if err != nil {
		t.Fatal(err)
	}
	return b
}

// load returns the catalog and the raw snapshot records, to count
// against.
func load(t testing.TB) (*Catalog, []map[string]any, []map[string]any, []map[string]any) {
	t.Helper()
	cb, pb, ab := snapshot(t, "categories"), snapshot(t, "products"), snapshot(t, "alternatives")
	c, err := New(cb, pb, ab)
	if err != nil {
		t.Fatal(err)
	}
	var cats, prods, alts []map[string]any
	for src, dst := range map[*[]byte]*[]map[string]any{&cb: &cats, &pb: &prods, &ab: &alts} {
		if err := json.Unmarshal(*src, dst); err != nil {
			t.Fatal(err)
		}
	}
	return c, cats, prods, alts
}

func ids(rs []Record) []string {
	var out []string
	for _, r := range rs {
		var x struct{ ID string }
		_ = json.Unmarshal(r, &x)
		out = append(out, x.ID)
	}
	return out
}

func TestCountsAreSnapshotMinusHeldBack(t *testing.T) {
	c, cats, prods, alts := load(t)
	var paid, oss, heldBack int
	held := map[string]bool{}
	for _, p := range prods {
		switch {
		case p["kind"] == "paid":
			paid++
		case p["tier"] == "U":
			heldBack++
			held[p["id"].(string)] = true
		default:
			oss++
		}
	}
	if heldBack == 0 {
		t.Fatal("snapshot has no tier U; the hold-back test would prove nothing")
	}
	mappings := 0
	for _, a := range alts {
		if !held[a["to"].(string)] {
			mappings++
		}
	}
	if mappings == len(alts) {
		t.Fatal("no mapping points to a tier U product; the hold-back test would prove nothing")
	}
	got := c.Info("v").Counts
	want := Counts{Categories: len(cats), Software: paid, Alternatives: oss, Mappings: mappings}
	if got != want {
		t.Fatalf("counts = %+v, want %+v", got, want)
	}
}

func TestTierUIsNeverReachable(t *testing.T) {
	c, _, prods, alts := load(t)
	held := map[string]bool{}
	for _, p := range prods {
		if p["kind"] == "oss" && p["tier"] == "U" {
			held[p["id"].(string)] = true
		}
	}
	all := c.Alternatives(AltFilter{})
	for _, id := range ids(all) {
		if held[id] {
			t.Errorf("alternative list holds back %s", id)
		}
	}
	for id := range held {
		if _, ok := c.AlternativeGet(id); ok {
			t.Errorf("alternative get returns held-back %s", id)
		}
		if hits := c.Search(id); len(hits) != 0 {
			for _, h := range hits {
				if h.ID == id {
					t.Errorf("search returns held-back %s", id)
				}
			}
		}
	}
	for _, a := range alts {
		id := a["id"].(string)
		_, ok := c.MappingGet(id)
		if held[a["to"].(string)] == ok {
			t.Errorf("mapping %s: held-back target=%v but get ok=%v", id, held[a["to"].(string)], ok)
		}
	}
	// no record anywhere, joined or not, mentions a held-back id as a mapping target
	var blob strings.Builder
	for _, from := range c.software {
		for _, r := range c.Alternatives(AltFilter{For: from.ID}) {
			blob.Write(r)
		}
		for _, r := range c.Mappings(from.ID) {
			blob.Write(r)
		}
	}
	for id := range held {
		if strings.Contains(blob.String(), `"to":"`+id+`"`) {
			t.Errorf("a mapping to held-back %s leaked", id)
		}
	}
}

func TestTierFilterRefusesU(t *testing.T) {
	_, err := Embedded{}.altFilter(Request{Flags: map[string]string{"tier": "A,U"}})
	if e, ok := err.(*Error); !ok || e.Kind != KindUsage {
		t.Fatalf("--tier U = %v, want usage error", err)
	}
}

func TestAlternativesForDocsend(t *testing.T) {
	c, _, _, _ := load(t)
	got := ids(c.Alternatives(AltFilter{For: "docsend"}))
	if want := []string{"coneshare", "papermark"}; strings.Join(got, ",") != strings.Join(want, ",") {
		t.Fatalf("for docsend = %v, want %v", got, want)
	}
	for _, r := range c.Alternatives(AltFilter{For: "docsend"}) {
		var x struct {
			ID      string
			Mapping struct {
				ID, From, To, Fit, MigrationNotes string
				Sources                           []string
			}
		}
		if err := json.Unmarshal(r, &x); err != nil {
			t.Fatalf("joined record is not JSON: %v", err)
		}
		if x.Mapping.From != "docsend" || x.Mapping.To != x.ID || x.Mapping.Fit == "" || x.Mapping.MigrationNotes == "" || len(x.Mapping.Sources) == 0 {
			t.Errorf("mapping not joined: %+v", x.Mapping)
		}
	}
}

func TestForOrdersByFitThenID(t *testing.T) {
	c, _, _, _ := load(t)
	var last int
	for _, s := range c.software {
		last = -1
		for _, r := range c.Alternatives(AltFilter{For: s.ID}) {
			var x struct{ Mapping struct{ Fit string } }
			_ = json.Unmarshal(r, &x)
			if rk := fitRank(x.Mapping.Fit); rk < last {
				t.Fatalf("%s: fit %s after a worse fit", s.ID, x.Mapping.Fit)
			} else {
				last = rk
			}
		}
	}
}

func TestFilters(t *testing.T) {
	c, _, prods, _ := load(t)
	yes, no := true, false
	byID := map[string]map[string]any{}
	for _, p := range prods {
		byID[p["id"].(string)] = p
	}
	check := func(name string, f AltFilter, pred func(p map[string]any) bool) {
		t.Helper()
		got := ids(c.Alternatives(f))
		if len(got) == 0 {
			t.Errorf("%s: no results; the filter proves nothing", name)
		}
		for _, id := range got {
			if !pred(byID[id]) {
				t.Errorf("%s: %s should not match", name, id)
			}
		}
		// completeness: every visible OSS product satisfying pred is returned
		set := map[string]bool{}
		for _, id := range got {
			set[id] = true
		}
		for _, o := range c.oss {
			if pred(byID[o.ID]) != set[o.ID] {
				t.Errorf("%s: %s match=%v returned=%v", name, o.ID, pred(byID[o.ID]), set[o.ID])
			}
		}
	}
	check("tier B,C", AltFilter{Tiers: []string{"B", "C"}}, func(p map[string]any) bool { return p["tier"] == "B" || p["tier"] == "C" })
	check("osi", AltFilter{OSI: &yes}, func(p map[string]any) bool { return p["osi"] == true })
	check("not osi", AltFilter{OSI: &no}, func(p map[string]any) bool { return p["osi"] == false })
	check("self-hostable", AltFilter{SelfHostable: &yes}, func(p map[string]any) bool { return p["selfHostable"] == true })
	check("category", AltFilter{Category: "document-sharing"}, func(p map[string]any) bool {
		for _, x := range p["categories"].([]any) {
			if x == "document-sharing" {
				return true
			}
		}
		return false
	})
	// fit without --for: any mapping with that fit
	fits := map[string]map[string]bool{}
	for _, m := range c.mappings {
		if fits[m.To] == nil {
			fits[m.To] = map[string]bool{}
		}
		fits[m.To][m.Fit] = true
	}
	check("fit partial", AltFilter{Fit: "partial"}, func(p map[string]any) bool { return fits[p["id"].(string)]["partial"] })
}

func TestSearch(t *testing.T) {
	c, _, _, _ := load(t)
	hits := c.Search("PaperMark")
	if len(hits) == 0 || hits[0].ID != "papermark" || hits[0].Kind != "oss" {
		t.Fatalf("search papermark = %+v", hits)
	}
	hits = c.Search("docsend")
	if len(hits) == 0 || hits[0].ID != "docsend" || hits[0].Kind != "paid" {
		t.Fatalf("search docsend = %+v", hits)
	}
	prefixSeen := false
	for _, h := range c.Search("pap") {
		starts := strings.HasPrefix(strings.ToLower(h.ID), "pap") || strings.HasPrefix(strings.ToLower(h.Name), "pap")
		if prefixSeen && starts {
			t.Fatalf("prefix match %s ranked after a substring match", h.ID)
		}
		if !starts {
			prefixSeen = true
		}
	}
	if len(c.Search("")) != 0 || len(c.Search("zzzz-nothing")) != 0 {
		t.Fatal("empty and unknown queries must find nothing")
	}
}

func TestGetAndLists(t *testing.T) {
	c, cats, _, _ := load(t)
	if got := len(c.Categories()); got != len(cats) {
		t.Fatalf("categories = %d, want %d", got, len(cats))
	}
	if !sortedByRank(c) {
		t.Fatal("categories are not ordered by audienceRank")
	}
	if _, ok := c.SoftwareGet("papermark"); ok {
		t.Fatal("software get must not return an OSS product")
	}
	if _, ok := c.AlternativeGet("docsend"); ok {
		t.Fatal("alternative get must not return a paid product")
	}
	m, ok := c.MappingGet("docsend--papermark")
	if !ok {
		t.Fatal("mapping docsend--papermark missing")
	}
	var x struct {
		Software    struct{ ID, Kind string }
		Alternative struct{ ID, Kind string }
	}
	if err := json.Unmarshal(m, &x); err != nil || x.Software.ID != "docsend" || x.Software.Kind != "paid" || x.Alternative.ID != "papermark" || x.Alternative.Kind != "oss" {
		t.Fatalf("mapping get join = %s (%v)", m, err)
	}
	if got := len(c.Mappings("docsend")); got != 2 {
		t.Fatalf("mappings from docsend = %d, want 2", got)
	}
}

func sortedByRank(c *Catalog) bool {
	return sort.SliceIsSorted(c.categories, func(i, j int) bool { return c.categories[i].AudienceRank < c.categories[j].AudienceRank })
}

func TestRecordsPassThroughUntouched(t *testing.T) {
	c, _, _, _ := load(t)
	raw := snapshot(t, "categories")
	var recs []json.RawMessage
	_ = json.Unmarshal(raw, &recs)
	want := map[string]string{}
	for _, r := range recs {
		var x struct{ ID string }
		_ = json.Unmarshal(r, &x)
		want[x.ID] = string(r)
	}
	for _, r := range c.Categories() {
		var x struct{ ID string }
		_ = json.Unmarshal(r, &x)
		if string(r) != want[x.ID] {
			t.Fatalf("category %s was rewritten", x.ID)
		}
	}
}

func TestSpliceKeepsObjectValid(t *testing.T) {
	out := splice(Record(`{"a":1}`+"\n"), "b", Record(`{"c":[1,2]}`))
	var v map[string]any
	if err := json.Unmarshal(out, &v); err != nil || v["a"] != float64(1) {
		t.Fatalf("splice = %s (%v)", out, err)
	}
}
