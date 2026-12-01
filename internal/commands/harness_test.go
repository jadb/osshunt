package commands_test

import (
	"bytes"
	"context"
	"fmt"
	"os"
	"path/filepath"
	"sync"
	"sync/atomic"
	"testing"
	"time"

	"github.com/spf13/cobra"

	"hop.top/kit/go/console/cli"
	"hop.top/kit/go/console/cli/service"
	"hop.top/kit/go/console/serve"
	"hop.top/kit/go/runtime/bus"

	"github.com/jadb/osshunt/internal/catalog"
	"github.com/jadb/osshunt/internal/commands"
	"github.com/jadb/osshunt/internal/remote"
	srv "github.com/jadb/osshunt/internal/serve"
)

const remoteEnv = remote.EnvBase

// isolate points every XDG dir at a fresh short temp dir, so services,
// control sockets and caches never touch the real ones.
func isolate(t *testing.T) string {
	t.Helper()
	dir, err := os.MkdirTemp("", "osh")
	if err != nil {
		t.Fatal(err)
	}
	t.Cleanup(func() { _ = os.RemoveAll(dir) })
	for _, k := range []string{"CONFIG", "DATA", "CACHE", "STATE", "RUNTIME"} {
		p := filepath.Join(dir, k)
		if err := os.MkdirAll(p, 0o700); err != nil {
			t.Fatal(err)
		}
		t.Setenv("XDG_"+k+"_HOME", p)
	}
	t.Setenv("XDG_RUNTIME_DIR", filepath.Join(dir, "RUNTIME"))
	t.Setenv(remoteEnv, "")
	return dir
}

func snapshotBytes(t testing.TB, name string) []byte {
	t.Helper()
	b, err := os.ReadFile(filepath.Join("..", "..", "data", "collections", name+".json"))
	if err != nil {
		t.Fatal(err)
	}
	return b
}

// embeddedSource is the server build's source over the real snapshots.
func embeddedSource(t testing.TB) commands.SourceFunc {
	t.Helper()
	cat, err := catalog.New(snapshotBytes(t, "categories"), snapshotBytes(t, "products"), snapshotBytes(t, "alternatives"))
	if err != nil {
		t.Fatal(err)
	}
	return func(*cobra.Command) (catalog.Source, func(), error) {
		return catalog.Embedded{Cat: cat, Version: "test"}, func() {}, nil
	}
}

// remoteSource is the client build's source against base, with no
// local cache so every call reaches the server.
func remoteSource(base string) commands.SourceFunc {
	return func(*cobra.Command) (catalog.Source, func(), error) {
		c, err := remote.New(remote.Config{Base: base, CacheDB: "-"})
		if err != nil {
			return nil, func() {}, err
		}
		return c, c.Close, nil
	}
}

type safeBuffer struct {
	mu sync.Mutex
	b  bytes.Buffer
}

func (s *safeBuffer) Write(p []byte) (int, error) {
	s.mu.Lock()
	defer s.mu.Unlock()
	return s.b.Write(p)
}

func (s *safeBuffer) String() string {
	s.mu.Lock()
	defer s.mu.Unlock()
	return s.b.String()
}

// run executes one command line on root and returns stdout, stderr and
// the process exit code it would have.
func run(t *testing.T, root *cli.Root, args ...string) (string, string, int) {
	t.Helper()
	var out, errb safeBuffer
	root.Cmd.SetOut(&out)
	root.Cmd.SetErr(&errb)
	root.SetArgs(args)
	err := root.Execute(context.Background())
	code := 0
	if err != nil {
		code = commands.ExitCode(err)
	}
	return out.String(), errb.String(), code
}

var scopeSeq atomic.Int64

// served is a running `service start` of a root.
type served struct {
	ready  chan serve.EventPayload
	errCh  chan error
	cancel context.CancelFunc
	stderr *safeBuffer
}

func start(t *testing.T, root *cli.Root, b bus.Bus, ready chan serve.EventPayload, args ...string) *served {
	t.Helper()
	s := &served{ready: ready, errCh: make(chan error, 1), stderr: &safeBuffer{}}
	root.Cmd.SetErr(s.stderr)
	root.Cmd.SetOut(&safeBuffer{})
	ctx, cancel := context.WithCancel(context.Background())
	s.cancel = cancel
	root.SetArgs(append([]string{"service", "start"}, args...))
	go func() { s.errCh <- root.Execute(ctx) }()
	t.Cleanup(func() {
		cancel()
		select {
		case <-s.errCh:
		case <-time.After(10 * time.Second):
			t.Error("service did not stop")
		}
		_ = b.Close(context.Background())
	})
	return s
}

// waitReady blocks until the named service reports ready and returns
// its address.
func (s *served) waitReady(t *testing.T, name string) string {
	t.Helper()
	deadline := time.After(20 * time.Second)
	for {
		select {
		case p := <-s.ready:
			if p.Service == name {
				return p.Address
			}
		case err := <-s.errCh:
			s.errCh <- err
			t.Fatalf("service returned before %q was ready: %v\n%s", name, err, s.stderr.String())
		case <-deadline:
			t.Fatalf("%q never became ready\n%s", name, s.stderr.String())
		}
	}
}

func newBus(t *testing.T) (bus.Bus, chan serve.EventPayload) {
	t.Helper()
	b := bus.New()
	ready := make(chan serve.EventPayload, 16)
	b.Subscribe("kit.serve.service.ready_reported", func(_ context.Context, e bus.Event) error {
		if p, ok := e.Payload.(serve.EventPayload); ok {
			ready <- p
		}
		return nil
	})
	return b, ready
}

func scoped(b bus.Bus) []func(*cli.Root) {
	scope := fmt.Sprintf("t%d", scopeSeq.Add(1))
	return []func(*cli.Root){
		service.WithServiceBus(b),
		service.WithServiceControlScope(func(*cobra.Command) (string, error) { return scope, nil }),
	}
}

// serverBuild starts the server build's REST and MCP services over the
// real snapshots, on free loopback ports.
func serverBuild(t *testing.T) (apiURL, mcpURL string) {
	t.Helper()
	isolate(t)
	b, ready := newBus(t)
	root := commands.New(commands.Options{
		Version: "test",
		Source:  embeddedSource(t),
		Wiring:  append(srv.Wiring("test"), scoped(b)...),
	})
	s := start(t, root, b, ready, "--enable", "mcp", "--addr", "127.0.0.1:0", "--mcp-addr", "127.0.0.1:0")
	apiAddr := s.waitReady(t, "api")
	mcpURL = s.waitReady(t, "mcp")
	return "http://" + apiAddr, mcpURL
}
