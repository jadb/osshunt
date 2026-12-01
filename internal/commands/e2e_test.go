package commands_test

import (
	"os"
	"os/exec"
	"path/filepath"
	"strings"
	"testing"

	"github.com/modelcontextprotocol/go-sdk/mcp"

	"hop.top/kit/go/core/compliance"
)

// buildBinary compiles the default (thin client) binary, as shipped.
func buildBinary(t *testing.T) string {
	t.Helper()
	if testing.Short() {
		t.Skip("builds the binary")
	}
	bin := filepath.Join(t.TempDir(), "osshunt")
	cmd := exec.Command("go", "build", "-o", bin, "../../cmd/osshunt")
	if out, err := cmd.CombinedOutput(); err != nil {
		t.Fatalf("build: %v\n%s", err, out)
	}
	return bin
}

// minScore is the 12-factor floor for the built binary. The factors
// below it are named in the failing report.
const minScore = 9

// TestTwelveFactorCompliance runs the kit conformance gate against the
// built client binary, pointed at a live server build.
func TestTwelveFactorCompliance(t *testing.T) {
	bin := buildBinary(t)
	apiURL, _ := serverBuild(t)
	t.Setenv(remoteEnv, apiURL)

	rep, err := compliance.Run(bin, filepath.Join("..", "..", "cmd", "osshunt", "toolspec.yaml"))
	if err != nil {
		t.Fatal(err)
	}
	t.Logf("12fc score %d/%d", rep.Score, rep.Total)
	for _, r := range rep.Results {
		t.Logf("  %-22s %-5s %s", r.Name, r.Status, r.Details)
		if r.Status == "fail" {
			t.Errorf("factor %s failed: %s (%s)", r.Name, r.Details, r.Suggestion)
		}
	}
	if rep.Score < minScore {
		t.Errorf("score %d/%d, want at least %d", rep.Score, rep.Total, minScore)
	}
}

// TestStdioMCPFromBuiltBinary is the Claude Code MCP config path: the
// client binary spawned with `service start mcp --stdio`, its tools
// answering from the API.
func TestStdioMCPFromBuiltBinary(t *testing.T) {
	bin := buildBinary(t)
	apiURL, _ := serverBuild(t)
	home := isolate(t)

	cmd := exec.Command(bin, "service", "start", "mcp", "--stdio")
	cmd.Env = append(os.Environ(), remoteEnv+"="+apiURL,
		"XDG_CACHE_HOME="+filepath.Join(home, "CACHE"),
		"XDG_STATE_HOME="+filepath.Join(home, "STATE"),
		"XDG_DATA_HOME="+filepath.Join(home, "DATA"),
		"XDG_CONFIG_HOME="+filepath.Join(home, "CONFIG"),
		"XDG_RUNTIME_DIR="+filepath.Join(home, "RUNTIME"))
	client := mcp.NewClient(&mcp.Implementation{Name: "osshunt-test", Version: "0"}, nil)
	sess, err := client.Connect(t.Context(), &mcp.CommandTransport{Command: cmd}, nil)
	if err != nil {
		t.Fatal(err)
	}
	defer sess.Close()

	names := strings.Join(toolNames(t, sess), " ")
	for _, w := range wantTools {
		if !strings.Contains(names, w) {
			t.Errorf("stdio tools lack %s: %s", w, names)
		}
	}
	res, text := call(t, sess, "alternative_list", map[string]any{"for": "docsend"})
	if res.IsError || !strings.Contains(text+toJSON(res.StructuredContent), "papermark") {
		t.Fatalf("alternative_list over stdio: err=%v %.300s", res.IsError, text)
	}
}
