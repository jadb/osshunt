package catalog

import (
	"context"
	"encoding/json"
	"reflect"
	"sort"
	"testing"
)

type envelope struct {
	Total, Count int
	Truncated    bool
	Items        []map[string]json.RawMessage
}

func list(t *testing.T, e Embedded, path string, flags map[string]string, args ...string) envelope {
	t.Helper()
	b, err := e.Call(context.Background(), Request{Path: path, Flags: flags, Args: args})
	if err != nil {
		t.Fatalf("%s %v: %v", path, flags, err)
	}
	var env envelope
	if err := json.Unmarshal(b, &env); err != nil {
		t.Fatalf("%s: %v\n%.200s", path, err, b)
	}
	return env
}

func keys(m map[string]json.RawMessage) []string {
	var k []string
	for x := range m {
		k = append(k, x)
	}
	sort.Strings(k)
	return k
}

func sorted(s ...string) []string { sort.Strings(s); return s }

func TestCompactFieldSets(t *testing.T) {
	c, _, _, _ := load(t)
	e := Embedded{Cat: c, Version: "v"}
	for _, tc := range []struct {
		path  string
		flags map[string]string
		want  []string
	}{
		{"category list", nil, categoryFields},
		{"software list", nil, append(append([]string{}, softwareFields...), "pricing")},
		{"alternative list", nil, alternativeFields},
		{"alternative list", map[string]string{"for": "docsend"}, append(append([]string{}, alternativeFields...), "fit", "migrationNotes")},
		{"mapping list", nil, mappingFields},
	} {
		env := list(t, e, tc.path, tc.flags)
		if len(env.Items) == 0 {
			t.Fatalf("%s: no items", tc.path)
		}
		for _, it := range env.Items {
			if !reflect.DeepEqual(keys(it), sorted(tc.want...)) {
				t.Fatalf("%s %v: keys %v, want %v", tc.path, tc.flags, keys(it), sorted(tc.want...))
			}
		}
	}
	// pricing keeps only the entry price fields
	for _, it := range list(t, e, "software list", nil).Items {
		var p map[string]json.RawMessage
		_ = json.Unmarshal(it["pricing"], &p)
		if !reflect.DeepEqual(keys(p), sorted(pricingFields...)) {
			t.Fatalf("pricing keys %v", keys(p))
		}
	}
}

func TestLimitAndTotal(t *testing.T) {
	c, _, _, _ := load(t)
	e := Embedded{Cat: c}
	all := list(t, e, "alternative list", map[string]string{"limit": "0"})
	if all.Truncated || all.Count != all.Total || all.Total != c.Info("").Counts.Alternatives {
		t.Fatalf("limit 0: %+v", all)
	}
	def := list(t, e, "alternative list", nil)
	if def.Count != DefaultLimit || def.Total != all.Total || !def.Truncated {
		t.Fatalf("default: count=%d total=%d truncated=%v", def.Count, def.Total, def.Truncated)
	}
	three := list(t, e, "alternative list", map[string]string{"limit": "3"})
	if three.Count != 3 || !three.Truncated || three.Total != all.Total {
		t.Fatalf("limit 3: %+v", three)
	}
	for i, it := range three.Items {
		if string(it["id"]) != string(all.Items[i]["id"]) {
			t.Fatalf("limit changed order at %d", i)
		}
	}
	big := list(t, e, "category list", map[string]string{"limit": "1000"})
	if big.Truncated || big.Count != big.Total {
		t.Fatalf("limit above total: %+v", big)
	}
	none := list(t, e, "software list", map[string]string{"category": "document-sharing", "limit": "1"})
	if none.Count != 1 || none.Total < 1 {
		t.Fatalf("filtered limit: %+v", none)
	}
	hits := list(t, e, "catalog search", map[string]string{"limit": "2"}, "a")
	if hits.Count != 2 || hits.Total <= 2 || !hits.Truncated {
		t.Fatalf("search limit: %+v", hits)
	}
}

func TestFullReturnsSnapshotRecords(t *testing.T) {
	c, _, _, _ := load(t)
	e := Embedded{Cat: c}
	full := list(t, e, "category list", map[string]string{"full": "true", "limit": "0"})
	want := c.Categories()
	if full.Count != len(want) {
		t.Fatalf("count %d want %d", full.Count, len(want))
	}
	b, _ := e.Call(context.Background(), Request{Path: "category list", Flags: map[string]string{"full": "true", "limit": "0"}})
	var raw struct{ Items []json.RawMessage }
	_ = json.Unmarshal(b, &raw)
	for i := range want {
		var a, b any
		_ = json.Unmarshal(raw.Items[i], &a)
		_ = json.Unmarshal(want[i], &b)
		if !reflect.DeepEqual(a, b) {
			t.Fatalf("--full rewrote category %d", i)
		}
	}
	// get stays full
	b, err := e.Call(context.Background(), Request{Path: "alternative get", Args: []string{"papermark"}})
	var rec map[string]json.RawMessage
	if err != nil || json.Unmarshal(b, &rec) != nil || rec["profile"] == nil {
		t.Fatalf("alternative get is not the full record: %v", err)
	}
}

func TestListFlagsRejectBadValues(t *testing.T) {
	c, _, _, _ := load(t)
	e := Embedded{Cat: c}
	for _, f := range []map[string]string{{"limit": "-1"}, {"limit": "x"}, {"full": "maybe"}} {
		_, err := e.Call(context.Background(), Request{Path: "mapping list", Flags: f})
		if ce, ok := err.(*Error); !ok || ce.Kind != KindUsage {
			t.Errorf("%v: err = %v, want usage", f, err)
		}
	}
}
