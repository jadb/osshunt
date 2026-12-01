// Package remote is the thin client source: it sends a command to the
// REST projection of the same command on the API server and decodes the
// JSON envelope. No per-command mapping exists; the path and flags of
// the request are the route and query of the call.
package remote

import (
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"net/http"
	"net/url"
	"os"
	"path/filepath"
	"sort"
	"strings"
	"time"

	"hop.top/kit/go/core/xdg"
	"hop.top/kit/go/storage/httpcache"
	"hop.top/kit/go/storage/kv"
	_ "hop.top/kit/go/storage/kv/sqlite" // registers the sqlite backend

	"github.com/jadb/osshunt/internal/catalog"
)

// DefaultBase is the public API.
const DefaultBase = "https://api.osshunt.com"

// EnvBase overrides the API base URL (tests, local runs).
const EnvBase = "OSSHUNT_API"

// DefaultTTL is how long a response is served from the local cache.
const DefaultTTL = time.Hour

// Config configures a Client.
type Config struct {
	Base      string        // API base URL; default $OSSHUNT_API, then DefaultBase
	CacheDB   string        // sqlite path; default <xdg cache>/osshunt/http.db; "-" disables the cache
	TTL       time.Duration // default DefaultTTL
	Refresh   bool          // bypass the cache for this client
	Offline   bool          // never touch the network; cached answers only
	UserAgent string
	APIKey    string            // sent as X-API-Key; default $OSSHUNT_API_KEY, then the saved key
	Inner     http.RoundTripper // default http.DefaultTransport
}

// Client is a catalog.Source backed by the API.
type Client struct {
	base string
	http *http.Client
	ua   string
	key  string
	done func()
}

// New builds a Client. Close releases the cache store.
func New(cfg Config) (*Client, error) {
	base := cfg.Base
	if base == "" {
		base = os.Getenv(EnvBase)
	}
	if base == "" {
		base = DefaultBase
	}
	inner := cfg.Inner
	if inner == nil {
		inner = http.DefaultTransport
	}
	key := cfg.APIKey
	if key == "" {
		key = Key()
	}
	c := &Client{base: strings.TrimRight(base, "/"), ua: cfg.UserAgent, key: key, done: func() {}}
	if cfg.Offline {
		inner = offline{}
	}
	rt := inner
	if !cfg.Refresh && cfg.CacheDB != "-" {
		path := cfg.CacheDB
		if path == "" {
			p, err := xdg.CacheFile("osshunt", "http.db")
			if err != nil {
				return nil, fmt.Errorf("cache path: %w", err)
			}
			path = p
		}
		if err := os.MkdirAll(filepath.Dir(path), 0o755); err == nil {
			if st, err := kv.Open(kv.Config{Backend: "sqlite", Path: path}); err == nil {
				if ttl, ok := st.(kv.TTLStore); ok {
					d := cfg.TTL
					if d <= 0 {
						d = DefaultTTL
					}
					rt = httpcache.New(ttl, inner, httpcache.WithTTL(d))
					c.done = func() { _ = st.Close() }
				} else {
					_ = st.Close()
				}
			}
			// A cache that cannot open is not fatal: calls go to the network.
		}
	}
	c.http = &http.Client{Transport: rt, Timeout: 30 * time.Second}
	return c, nil
}

type offline struct{}

func (offline) RoundTrip(*http.Request) (*http.Response, error) {
	return nil, errors.New("offline: not in the local cache")
}

// CachePath is the default cache database path.
func CachePath() string {
	p, err := xdg.CacheFile("osshunt", "http.db")
	if err != nil {
		return ""
	}
	return p
}

// Base resolves the API base URL a zero-config client would use.
func Base() string {
	if b := os.Getenv(EnvBase); b != "" {
		return strings.TrimRight(b, "/")
	}
	return DefaultBase
}

// Close releases the cache store.
func (c *Client) Close() { c.done() }

type envelope struct {
	ExitCode *int            `json:"exit_code"`
	Data     json.RawMessage `json:"data"`
	Stdout   string          `json:"stdout"`
	Stderr   string          `json:"stderr"`
	Detail   string          `json:"detail"`
	Title    string          `json:"title"`
}

// Call implements catalog.Source.
func (c *Client) Call(ctx context.Context, r catalog.Request) (json.RawMessage, error) {
	u, err := url.Parse(c.base + "/v1/commands/" + strings.ReplaceAll(r.Path, " ", "/"))
	if err != nil {
		return nil, &catalog.Error{Kind: catalog.KindGeneric, Msg: err.Error()}
	}
	q := url.Values{}
	names := make([]string, 0, len(r.Flags))
	for k := range r.Flags {
		names = append(names, k)
	}
	sort.Strings(names) // stable URL, stable cache key
	for _, k := range names {
		q.Set(k, r.Flags[k])
	}
	for _, a := range r.Args {
		q.Add("arg", a)
	}
	u.RawQuery = q.Encode()
	req, err := http.NewRequestWithContext(ctx, http.MethodGet, u.String(), nil)
	if err != nil {
		return nil, &catalog.Error{Kind: catalog.KindGeneric, Msg: err.Error()}
	}
	req.Header.Set("Accept", "application/json")
	if c.ua != "" {
		req.Header.Set("User-Agent", c.ua)
	}
	if c.key != "" {
		// X-API-Key, not Authorization: the local cache stores a response to
		// a request with Authorization only when it is marked public.
		req.Header.Set("X-API-Key", c.key)
	}
	resp, err := c.http.Do(req)
	if err != nil {
		return nil, &catalog.Error{Kind: catalog.KindTransient, Msg: fmt.Sprintf("api unreachable: %v", err)}
	}
	defer resp.Body.Close()
	body, err := io.ReadAll(io.LimitReader(resp.Body, 64<<20))
	if err != nil {
		return nil, &catalog.Error{Kind: catalog.KindTransient, Msg: fmt.Sprintf("api read: %v", err)}
	}
	var env envelope
	_ = json.Unmarshal(body, &env)
	if resp.StatusCode == http.StatusUnauthorized {
		return nil, authFailure(c.key != "", body)
	}
	if resp.StatusCode == http.StatusOK && env.ExitCode != nil && *env.ExitCode == 0 && len(env.Data) > 0 {
		return env.Data, nil
	}
	return nil, failure(resp.StatusCode, env)
}

func failure(status int, env envelope) error {
	msg := strings.TrimSpace(env.Stderr)
	var inner struct {
		Message string `json:"message"`
	}
	if json.Unmarshal([]byte(msg), &inner) == nil && inner.Message != "" {
		msg = inner.Message // stderr carries the structured error envelope
	}
	if msg == "" {
		msg = strings.TrimSpace(env.Detail)
	}
	if msg == "" {
		msg = strings.TrimSpace(env.Title)
	}
	if msg == "" {
		msg = fmt.Sprintf("api answered %d", status)
	}
	// The envelope's own exit code wins; the HTTP status classifies the rest.
	kind := catalog.KindGeneric
	switch {
	case env.ExitCode != nil && *env.ExitCode == 2, status == http.StatusBadRequest:
		kind = catalog.KindUsage
	case env.ExitCode != nil && *env.ExitCode == 3, status == http.StatusNotFound:
		kind = catalog.KindNotFound
	case status == http.StatusTooManyRequests, status >= 500:
		kind = catalog.KindTransient
	}
	return &catalog.Error{Kind: kind, Msg: msg}
}

// authFailure explains a 401: no key sent, or the key is not valid. The
// Worker's answer carries the reason; the hint on how to get a key is ours.
func authFailure(sent bool, body []byte) error {
	var b struct {
		Message string `json:"message"`
	}
	_ = json.Unmarshal(body, &b)
	msg := strings.TrimSpace(b.Message)
	if msg == "" {
		msg = "the API refused the request: an API key is required"
		if sent {
			msg = "the API refused the request: the API key is not valid"
		}
	}
	hint := "set OSSHUNT_API_KEY or run `osshunt config set api-key` (key on stdin); get a key with `osshunt key request --email <newsletter address>`"
	return &catalog.Error{Kind: catalog.KindAuth, Msg: msg + " " + hint}
}
