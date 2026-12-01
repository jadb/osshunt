package remote

import (
	"context"
	"io"
	"net/http"
	"net/http/httptest"
	"os"
	"strings"
	"testing"

	"github.com/jadb/osshunt/internal/catalog"
)

const sampleKey = "osh_abcdefghijklmnopqrstuvwxyz0123456789ABCDEFG"

func isolateKey(t *testing.T) {
	t.Helper()
	t.Setenv("XDG_CONFIG_HOME", t.TempDir())
	t.Setenv(EnvKey, "")
}

func TestKeyPrecedenceEnvThenSaved(t *testing.T) {
	isolateKey(t)
	if k, src := KeySource(); k != "" || src != "" {
		t.Fatalf("no key set: got %q from %q", k, src)
	}
	if err := SaveKey(sampleKey + "\n"); err != nil {
		t.Fatal(err)
	}
	if k, src := KeySource(); k != sampleKey || src != "config" {
		t.Fatalf("saved: got %q from %q", k, src)
	}
	t.Setenv(EnvKey, "osh_fromenv")
	if k, src := KeySource(); k != "osh_fromenv" || src != "env" {
		t.Fatalf("env must win: got %q from %q", k, src)
	}
}

func TestSaveKeyIsOwnerOnlyAndRejectsEmpty(t *testing.T) {
	isolateKey(t)
	if err := SaveKey("  "); err == nil {
		t.Fatal("empty key must be refused")
	}
	if err := SaveKey(sampleKey); err != nil {
		t.Fatal(err)
	}
	st, err := os.Stat(ConfigPath())
	if err != nil {
		t.Fatal(err)
	}
	if st.Mode().Perm() != 0o600 {
		t.Fatalf("config file mode %v, want 0600", st.Mode().Perm())
	}
}

func TestMaskHidesTheMiddle(t *testing.T) {
	m := Mask(sampleKey)
	if strings.Contains(m, sampleKey[5:40]) || !strings.HasPrefix(m, "osh_") || !strings.HasSuffix(m, sampleKey[len(sampleKey)-4:]) {
		t.Fatalf("mask = %q", m)
	}
	if Mask("short") != "****" || Mask("") != "" {
		t.Fatalf("short/empty masks: %q %q", Mask("short"), Mask(""))
	}
}

func TestCallSendsKeyHeaderOnly(t *testing.T) {
	isolateKey(t)
	var got http.Header
	s := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		got = r.Header.Clone()
		_, _ = w.Write([]byte(`{"exit_code":0,"data":[1]}`))
	}))
	t.Cleanup(s.Close)
	c := client(t, s.URL, Config{APIKey: sampleKey})
	if _, err := c.Call(context.Background(), req); err != nil {
		t.Fatal(err)
	}
	if got.Get("X-API-Key") != sampleKey || got.Get("Authorization") != "" {
		t.Fatalf("headers: X-API-Key=%q Authorization=%q", got.Get("X-API-Key"), got.Get("Authorization"))
	}
	// No key anywhere: no header.
	got = nil
	c2 := client(t, s.URL, Config{CacheDB: "-"})
	if _, err := c2.Call(context.Background(), req); err != nil {
		t.Fatal(err)
	}
	if got.Get("X-API-Key") != "" {
		t.Fatal("no key configured, header must be absent")
	}
}

func TestCallPicksUpEnvKey(t *testing.T) {
	isolateKey(t)
	t.Setenv(EnvKey, "osh_env")
	var got string
	s := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		got = r.Header.Get("X-API-Key")
		_, _ = w.Write([]byte(`{"exit_code":0,"data":[1]}`))
	}))
	t.Cleanup(s.Close)
	if _, err := client(t, s.URL, Config{}).Call(context.Background(), req); err != nil {
		t.Fatal(err)
	}
	if got != "osh_env" {
		t.Fatalf("key header = %q", got)
	}
}

func TestUnauthorizedIsAuthKindWithHint(t *testing.T) {
	isolateKey(t)
	body := `{"error":"unauthorized","message":"An API key is required.","get_a_key":"POST /v1/keys"}`
	s, _, _ := fakeAPI(t, 401, body)
	for name, key := range map[string]string{"missing": "", "rejected": sampleKey} {
		_, err := client(t, s.URL, Config{CacheDB: "-", APIKey: key}).Call(context.Background(), req)
		var ce *catalog.Error
		if !asCatalog(err, &ce) || ce.Kind != catalog.KindAuth {
			t.Fatalf("%s: err = %v, want KindAuth", name, err)
		}
		if !strings.Contains(ce.Msg, "OSSHUNT_API_KEY") || !strings.Contains(ce.Msg, "key request") {
			t.Fatalf("%s: message lacks the hint: %q", name, ce.Msg)
		}
	}
}

func asCatalog(err error, target **catalog.Error) bool {
	ce, ok := err.(*catalog.Error)
	*target = ce
	return ok
}

func TestRequestKey(t *testing.T) {
	isolateKey(t)
	var body string
	status := http.StatusAccepted
	s := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		b, _ := io.ReadAll(r.Body)
		body = r.Method + " " + r.URL.Path + " " + string(b)
		w.WriteHeader(status)
		_, _ = w.Write([]byte(`{"message":"msg"}`))
	}))
	t.Cleanup(s.Close)
	t.Setenv(EnvBase, s.URL)

	msg, err := RequestKey(context.Background(), "a@x.io", "t")
	if err != nil || msg != "msg" {
		t.Fatalf("202: %q %v", msg, err)
	}
	if body != `POST /v1/keys {"email":"a@x.io"}` {
		t.Fatalf("request = %q", body)
	}
	for st, want := range map[int]catalog.ErrKind{400: catalog.KindUsage, 429: catalog.KindTransient, 503: catalog.KindTransient, 418: catalog.KindGeneric} {
		status = st
		_, err := RequestKey(context.Background(), "a@x.io", "t")
		var ce *catalog.Error
		if !asCatalog(err, &ce) || ce.Kind != want {
			t.Fatalf("%d: err=%v want kind %v", st, err, want)
		}
	}
}
