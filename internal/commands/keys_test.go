package commands_test

import (
	"context"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"

	"github.com/spf13/cobra"

	"github.com/jadb/osshunt/internal/catalog"
	"github.com/jadb/osshunt/internal/commands"
	"github.com/jadb/osshunt/internal/remote"
)

const testKey = "osh_abcdefghijklmnopqrstuvwxyz0123456789ABCDEFG"

type fakeKeys struct {
	saved, asked string
	askErr       error
}

func (f *fakeKeys) keys() *commands.Keys {
	return &commands.Keys{
		Save:    func(k string) (string, error) { f.saved = k; return "/cfg/config.json", nil },
		Request: func(_ context.Context, e string) (string, error) { f.asked = e; return "on its way", f.askErr },
		Mask:    remote.Mask,
	}
}

func clientRoot(f *fakeKeys) (root func() *commands.Options) {
	return func() *commands.Options {
		o := &commands.Options{Version: "test", Source: remoteSource("http://127.0.0.1:1"), Keys: f.keys()}
		return o
	}
}

func TestConfigSetAPIKeyReadsStdinAndMasks(t *testing.T) {
	f := &fakeKeys{}
	root := commands.New(*clientRoot(f)())
	root.Cmd.SetIn(strings.NewReader(testKey + "\n"))
	out, errOut, code := run(t, root, "config", "set", "api-key", "--format", "json")
	if code != 0 || f.saved != testKey {
		t.Fatalf("exit %d saved %q\n%s", code, f.saved, errOut)
	}
	if strings.Contains(out, testKey) || !strings.Contains(out, "osh_...") {
		t.Fatalf("output must show the masked key only: %s", out)
	}
}

func TestConfigSetAPIKeyRefusesBadInput(t *testing.T) {
	for name, in := range map[string]string{"empty": "", "two words": "osh_a osh_b", "too long": strings.Repeat("a", 600)} {
		f := &fakeKeys{}
		root := commands.New(*clientRoot(f)())
		root.Cmd.SetIn(strings.NewReader(in))
		if _, _, code := run(t, root, "config", "set", "api-key"); code != 2 || f.saved != "" {
			t.Errorf("%s: exit %d saved %q, want usage error and nothing saved", name, code, f.saved)
		}
	}
}

func TestConfigSetAPIKeyDryRunSavesNothing(t *testing.T) {
	f := &fakeKeys{}
	root := commands.New(*clientRoot(f)())
	root.Cmd.SetIn(strings.NewReader(testKey))
	out, _, code := run(t, root, "config", "set", "api-key", "--dry-run", "--format", "json")
	if code != 0 || f.saved != "" || strings.Contains(out, testKey) {
		t.Fatalf("exit %d saved %q out %s", code, f.saved, out)
	}
}

func TestConfigShowMasksKey(t *testing.T) {
	o := *clientRoot(&fakeKeys{})()
	o.Settings = func(*cobra.Command) commands.Settings {
		return commands.Settings{Source: "remote", APIKey: remote.Mask(testKey) + " (env)"}
	}
	out, _, code := run(t, commands.New(o), "config", "show", "--format", "json")
	if code != 0 || strings.Contains(out, testKey) || !strings.Contains(out, "(env)") {
		t.Fatalf("exit %d out %s", code, out)
	}
}

func TestKeyRequest(t *testing.T) {
	f := &fakeKeys{}
	out, _, code := run(t, commands.New(*clientRoot(f)()), "key", "request", "--email", "a@x.io", "--format", "json")
	if code != 0 || f.asked != "a@x.io" || !strings.Contains(out, "on its way") {
		t.Fatalf("exit %d asked %q out %s", code, f.asked, out)
	}
	if _, _, code := run(t, commands.New(*clientRoot(&fakeKeys{})()), "key", "request"); code != 2 {
		t.Errorf("missing --email: exit %d, want 2", code)
	}
	if _, _, code := run(t, commands.New(*clientRoot(&fakeKeys{})()), "key", "request", "--email", "nope"); code != 2 {
		t.Errorf("bad --email: exit %d, want 2", code)
	}
	bad := &fakeKeys{askErr: &catalog.Error{Kind: catalog.KindTransient, Msg: "slow down"}}
	if _, _, code := run(t, commands.New(*clientRoot(bad)()), "key", "request", "--email", "a@x.io"); code != 6 {
		t.Errorf("rate limited: exit %d, want 6", code)
	}
	var dry fakeKeys
	if _, _, code := run(t, commands.New(*clientRoot(&dry)()), "key", "request", "--email", "a@x.io", "--dry-run"); code != 0 || dry.asked != "" {
		t.Errorf("dry-run: exit %d asked %q", code, dry.asked)
	}
}

func TestKeyCommandsAbsentWithoutKeys(t *testing.T) {
	root := commands.New(commands.Options{Version: "test", Source: embeddedSource(t)})
	for _, args := range [][]string{{"key", "request", "--email", "a@x.io"}, {"config", "set", "api-key"}} {
		if _, _, code := run(t, root, args...); code == 0 {
			t.Errorf("%v must not exist on the server build", args)
		}
	}
}

// A 401 from the API ends as exit 5, with the way to get a key.
func TestUnauthorizedExitsFive(t *testing.T) {
	isolate(t)
	s := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, _ *http.Request) {
		w.WriteHeader(http.StatusUnauthorized)
		_, _ = w.Write([]byte(`{"error":"unauthorized","message":"An API key is required."}`))
	}))
	t.Cleanup(s.Close)
	t.Setenv(remote.EnvKey, "")
	root := commands.New(commands.Options{Version: "test", Source: remoteSource(s.URL)})
	_, errOut, code := run(t, root, "catalog", "info", "--format", "json")
	if code != 5 {
		t.Fatalf("exit %d, want 5\n%s", code, errOut)
	}
	if !strings.Contains(errOut, "key request") {
		t.Errorf("stderr lacks the hint: %s", errOut)
	}
}
