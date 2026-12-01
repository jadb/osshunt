package remote

import (
	"context"
	"errors"
	"net/http"
	"net/http/httptest"
	"path/filepath"
	"strings"
	"sync/atomic"
	"testing"

	"github.com/jadb/osshunt/internal/catalog"
)

func fakeAPI(t *testing.T, status int, body string) (*httptest.Server, *atomic.Int64, *atomic.Value) {
	t.Helper()
	var hits atomic.Int64
	var last atomic.Value
	s := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		hits.Add(1)
		last.Store(r.URL.String())
		w.Header().Set("Content-Type", "application/json")
		w.WriteHeader(status)
		_, _ = w.Write([]byte(body))
	}))
	t.Cleanup(s.Close)
	return s, &hits, &last
}

func client(t *testing.T, base string, cfg Config) *Client {
	t.Helper()
	cfg.Base = base
	if cfg.CacheDB == "" {
		cfg.CacheDB = filepath.Join(t.TempDir(), "http.db")
	}
	c, err := New(cfg)
	if err != nil {
		t.Fatal(err)
	}
	t.Cleanup(c.Close)
	return c
}

var req = catalog.Request{Path: "alternative list", Flags: map[string]string{"for": "docsend", "tier": "B,C"}, Args: nil}

func TestCallBuildsRouteAndQuery(t *testing.T) {
	s, _, last := fakeAPI(t, 200, `{"exit_code":0,"data":[{"id":"x"}]}`)
	got, err := client(t, s.URL, Config{CacheDB: "-"}).Call(context.Background(), req)
	if err != nil || string(got) != `[{"id":"x"}]` {
		t.Fatalf("call = %s, %v", got, err)
	}
	if want := "/v1/commands/alternative/list?for=docsend&tier=B%2CC"; last.Load() != want {
		t.Fatalf("url = %v, want %v", last.Load(), want)
	}
	s2, _, last2 := fakeAPI(t, 200, `{"exit_code":0,"data":{}}`)
	_, _ = client(t, s2.URL, Config{CacheDB: "-"}).Call(context.Background(), catalog.Request{Path: "software get", Args: []string{"a b"}})
	if want := "/v1/commands/software/get?arg=a+b"; last2.Load() != want {
		t.Fatalf("url = %v, want %v", last2.Load(), want)
	}
}

func TestCacheServesRepeatsAndRefreshBypasses(t *testing.T) {
	s, hits, _ := fakeAPI(t, 200, `{"exit_code":0,"data":[1]}`)
	db := filepath.Join(t.TempDir(), "http.db")
	c := client(t, s.URL, Config{CacheDB: db})
	for i := 0; i < 3; i++ {
		if _, err := c.Call(context.Background(), req); err != nil {
			t.Fatal(err)
		}
	}
	if hits.Load() != 1 {
		t.Fatalf("server hits = %d, want 1 (cache)", hits.Load())
	}
	c.Close()

	// A new process (new client, same store) still hits the cache.
	c2 := client(t, s.URL, Config{CacheDB: db})
	if _, err := c2.Call(context.Background(), req); err != nil || hits.Load() != 1 {
		t.Fatalf("second client: hits=%d err=%v, want cache hit", hits.Load(), err)
	}
	// Another query is another entry.
	other := req
	other.Flags = map[string]string{"for": "x"}
	_, _ = c2.Call(context.Background(), other)
	if hits.Load() != 2 {
		t.Fatalf("hits = %d, want 2", hits.Load())
	}
	// --refresh goes to the network every time.
	r := client(t, s.URL, Config{CacheDB: db, Refresh: true})
	_, _ = r.Call(context.Background(), req)
	_, _ = r.Call(context.Background(), req)
	if hits.Load() != 4 {
		t.Fatalf("hits = %d, want 4 with refresh", hits.Load())
	}
}

func TestCacheAnswersWhenOffline(t *testing.T) {
	s, _, _ := fakeAPI(t, 200, `{"exit_code":0,"data":[1]}`)
	db := filepath.Join(t.TempDir(), "http.db")
	c := client(t, s.URL, Config{CacheDB: db})
	if _, err := c.Call(context.Background(), req); err != nil {
		t.Fatal(err)
	}
	s.Close() // network gone
	got, err := c.Call(context.Background(), req)
	if err != nil || string(got) != "[1]" {
		t.Fatalf("offline call = %s, %v; want the cached answer", got, err)
	}
	other := req
	other.Flags = map[string]string{"for": "uncached"}
	_, err = c.Call(context.Background(), other)
	var ce *catalog.Error
	if !errors.As(err, &ce) || ce.Kind != catalog.KindTransient {
		t.Fatalf("uncached offline call = %v, want a transient error", err)
	}
}

func TestFailuresAreClassified(t *testing.T) {
	for _, tc := range []struct {
		status int
		body   string
		kind   catalog.ErrKind
		msg    string
	}{
		{404, `{"exit_code":3,"stderr":"{\"message\":\"software \\\"x\\\" not found\",\"exit_code\":3}"}`, catalog.KindNotFound, `software "x" not found`},
		{400, `{"exit_code":2,"stderr":"USAGE: bad"}`, catalog.KindUsage, "USAGE: bad"},
		{404, `{"title":"Not Found","detail":"unknown_command"}`, catalog.KindNotFound, "unknown_command"},
		{429, `rate limited`, catalog.KindTransient, "api answered 429"},
		{503, `{}`, catalog.KindTransient, "api answered 503"},
		{200, `not json`, catalog.KindGeneric, "api answered 200"},
	} {
		s, _, _ := fakeAPI(t, tc.status, tc.body)
		_, err := client(t, s.URL, Config{CacheDB: "-"}).Call(context.Background(), req)
		var ce *catalog.Error
		if !errors.As(err, &ce) || ce.Kind != tc.kind || !strings.Contains(ce.Msg, tc.msg) {
			t.Errorf("status %d: err = %v, want kind %d containing %q", tc.status, err, tc.kind, tc.msg)
		}
	}
}

func TestDefaultBaseAndEnv(t *testing.T) {
	t.Setenv(EnvBase, "http://example.invalid/")
	c, err := New(Config{CacheDB: "-"})
	if err != nil || c.base != "http://example.invalid" {
		t.Fatalf("env base = %q, %v", c.base, err)
	}
	t.Setenv(EnvBase, "")
	c, _ = New(Config{CacheDB: "-"})
	if c.base != DefaultBase {
		t.Fatalf("default base = %q", c.base)
	}
}

func TestOfflineServesCacheOnly(t *testing.T) {
	s, hits, _ := fakeAPI(t, 200, `{"exit_code":0,"data":[1]}`)
	db := filepath.Join(t.TempDir(), "http.db")
	online := client(t, s.URL, Config{CacheDB: db})
	if _, err := online.Call(context.Background(), req); err != nil {
		t.Fatal(err)
	}
	online.Close()
	off := client(t, s.URL, Config{CacheDB: db, Offline: true})
	if got, err := off.Call(context.Background(), req); err != nil || string(got) != "[1]" {
		t.Fatalf("offline cached call = %s, %v", got, err)
	}
	other := req
	other.Flags = map[string]string{"for": "uncached"}
	if _, err := off.Call(context.Background(), other); err == nil || hits.Load() != 1 {
		t.Fatalf("offline uncached call: err=%v hits=%d, want an error and no request", err, hits.Load())
	}
}
