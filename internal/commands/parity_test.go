package commands_test

import (
	"encoding/json"
	"reflect"
	"strings"
	"testing"

	"github.com/jadb/osshunt/internal/commands"
)

// every command, with flags, successes and each failure class.
var parityCases = [][]string{
	{"catalog", "info"},
	{"catalog", "search", "papermark"},
	{"catalog", "search", "docsend"},
	{"catalog", "search", "zzzz-nothing"},
	{"catalog", "search"},
	{"category", "list"},
	{"category", "get", "passwords"},
	{"category", "get", "nope"},
	{"software", "list"},
	{"software", "list", "--category", "document-sharing"},
	{"software", "list", "--category", "nope"},
	{"software", "get", "docsend"},
	{"software", "get", "papermark"},
	{"software", "get", "nope"},
	{"alternative", "list"},
	{"alternative", "list", "--for", "docsend"},
	{"alternative", "list", "--for", "docsend", "--fit", "partial"},
	{"alternative", "list", "--for", "docsend", "--tier", "B"},
	{"alternative", "list", "--tier", "B,C"},
	{"alternative", "list", "--fit", "partial"},
	{"alternative", "list", "--osi"},
	{"alternative", "list", "--osi=false"},
	{"alternative", "list", "--self-hostable"},
	{"alternative", "list", "--category", "document-sharing"},
	{"alternative", "list", "--tier", "U"},
	{"alternative", "list", "--fit", "bogus"},
	{"alternative", "list", "--for", "nope"},
	{"alternative", "list", "--full", "--limit", "5"},
	{"alternative", "list", "--limit", "0"},
	{"alternative", "list", "--for", "docsend", "--full"},
	{"alternative", "list", "--limit", "-1"},
	{"alternative", "list", "--limit", "abc"},
	{"software", "list", "--full", "--limit", "3"},
	{"software", "list", "--limit", "0", "--category", "document-sharing"},
	{"category", "list", "--full"},
	{"category", "list", "--limit", "2"},
	{"mapping", "list", "--limit", "4", "--full"},
	{"mapping", "list", "--limit", "0"},
	{"catalog", "search", "a", "--limit", "7"},
	{"alternative", "get", "papermark"},
	{"alternative", "get", "docsend"},
	{"alternative", "get", "nope"},
	{"mapping", "get", "docsend--papermark"},
	{"mapping", "get", "nope"},
	{"mapping", "list"},
	{"mapping", "list", "--from", "docsend"},
	{"mapping", "list", "--from", "nope"},
}

func decode(t *testing.T, s string) any {
	t.Helper()
	var v any
	if err := json.Unmarshal([]byte(s), &v); err != nil {
		t.Fatalf("not JSON: %v\n%.300s", err, s)
	}
	return v
}

func errMessage(stderr string) string {
	var e struct{ Message string }
	if json.Unmarshal([]byte(strings.TrimSpace(stderr)), &e) == nil && e.Message != "" {
		return e.Message
	}
	return strings.TrimSpace(stderr)
}

// TestRemoteMatchesEmbedded runs every command against the embedded
// source and against the remote source pointed at the real REST
// service, and requires identical JSON and exit codes.
func TestRemoteMatchesEmbedded(t *testing.T) {
	apiURL, _ := serverBuild(t)
	embedded := commands.New(commands.Options{Version: "test", Source: embeddedSource(t)})
	client := commands.New(commands.Options{Version: "test", Source: remoteSource(apiURL)})

	for _, c := range parityCases {
		name := strings.Join(c, " ")
		args := append(append([]string{}, c...), "--format", "json")
		wantOut, wantErr, wantCode := run(t, embedded, args...)
		gotOut, gotErr, gotCode := run(t, client, args...)
		if gotCode != wantCode {
			t.Errorf("%s: exit code remote=%d embedded=%d\nremote stderr: %s", name, gotCode, wantCode, gotErr)
			continue
		}
		if wantCode != 0 {
			if errMessage(gotErr) != errMessage(wantErr) {
				t.Errorf("%s: error remote=%q embedded=%q", name, errMessage(gotErr), errMessage(wantErr))
			}
			continue
		}
		if !reflect.DeepEqual(decode(t, gotOut), decode(t, wantOut)) {
			t.Errorf("%s: remote output differs from embedded\nremote:   %.200s\nembedded: %.200s", name, gotOut, wantOut)
		}
	}
}

// TestParityCasesCoverEveryLeaf keeps the table honest: a new leaf
// without a parity case fails here.
func TestParityCasesCoverEveryLeaf(t *testing.T) {
	root := commands.New(commands.Options{Version: "test", Source: embeddedSource(t)})
	covered := map[string]bool{}
	for _, c := range parityCases {
		covered[c[0]+" "+c[1]] = true
	}
	for _, noun := range root.Cmd.Commands() {
		switch noun.Name() {
		case "catalog", "category", "software", "alternative", "mapping":
		default:
			continue
		}
		for _, verb := range noun.Commands() {
			if !covered[noun.Name()+" "+verb.Name()] {
				t.Errorf("no parity case for %s %s", noun.Name(), verb.Name())
			}
		}
	}
}

func TestExitCodes(t *testing.T) {
	root := commands.New(commands.Options{Version: "test", Source: embeddedSource(t)})
	for args, want := range map[string]int{
		"software get docsend --format json":         0,
		"software get nope --format json":            3,
		"alternative list --tier U --format json":    2,
		"alternative list --fit bogus --format json": 2,
		"software get --format json":                 2,
		"alternative get docsend --format json":      3,
	} {
		if _, _, got := run(t, root, strings.Fields(args)...); got != want {
			t.Errorf("%s: exit %d, want %d", args, got, want)
		}
	}
}

func TestTableOutputIsDefault(t *testing.T) {
	root := commands.New(commands.Options{Version: "test", Source: embeddedSource(t)})
	out, _, code := run(t, root, "alternative", "list", "--for", "docsend")
	if code != 0 || !strings.Contains(out, "papermark") || !strings.Contains(out, "FIT") {
		t.Fatalf("table output = %q (exit %d)", out, code)
	}
	if strings.HasPrefix(strings.TrimSpace(out), "[") {
		t.Fatal("default output must be a table, not JSON")
	}
}
