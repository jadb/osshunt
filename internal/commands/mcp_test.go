package commands_test

import (
	"encoding/json"
	"strings"
	"testing"

	"github.com/modelcontextprotocol/go-sdk/mcp"

	"hop.top/kit/go/console/cli"

	"github.com/jadb/osshunt/internal/commands"
)

func dial(t *testing.T, endpoint string) *mcp.ClientSession {
	t.Helper()
	client := mcp.NewClient(&mcp.Implementation{Name: "osshunt-test", Version: "0"}, nil)
	sess, err := client.Connect(t.Context(), &mcp.StreamableClientTransport{Endpoint: endpoint}, nil)
	if err != nil {
		t.Fatal(err)
	}
	t.Cleanup(func() { _ = sess.Close() })
	return sess
}

func toolNames(t *testing.T, sess *mcp.ClientSession) []string {
	t.Helper()
	res, err := sess.ListTools(t.Context(), nil)
	if err != nil {
		t.Fatal(err)
	}
	var names []string
	for _, tool := range res.Tools {
		names = append(names, tool.Name)
	}
	return names
}

func call(t *testing.T, sess *mcp.ClientSession, tool string, args map[string]any) (*mcp.CallToolResult, string) {
	t.Helper()
	res, err := sess.CallTool(t.Context(), &mcp.CallToolParams{Name: tool, Arguments: args})
	if err != nil {
		t.Fatalf("%s: %v", tool, err)
	}
	var b strings.Builder
	for _, c := range res.Content {
		if tc, ok := c.(*mcp.TextContent); ok {
			b.WriteString(tc.Text)
		}
	}
	return res, b.String()
}

var wantTools = []string{
	"catalog_info", "catalog_search", "category_list", "category_get",
	"software_list", "software_get", "alternative_list", "alternative_get",
	"mapping_get", "mapping_list",
}

func checkTools(t *testing.T, endpoint string) {
	t.Helper()
	sess := dial(t, endpoint)

	names := toolNames(t, sess)
	have := map[string]bool{}
	for _, n := range names {
		have[n] = true
		if strings.HasPrefix(n, "service") {
			t.Errorf("tool %q must not be served", n)
		}
	}
	for _, w := range wantTools {
		if !have[w] {
			t.Errorf("tools/list lacks %s (have %v)", w, names)
		}
	}

	res, text := call(t, sess, "alternative_list", map[string]any{"for": "docsend"})
	if res.IsError {
		t.Fatalf("alternative_list: %s", text)
	}
	body := text
	if res.StructuredContent != nil {
		b, _ := json.Marshal(res.StructuredContent)
		body = string(b)
	}
	for _, id := range []string{"papermark", "coneshare"} {
		if !strings.Contains(body, `"`+id+`"`) {
			t.Errorf("alternative_list for=docsend lacks %s: %.300s", id, body)
		}
	}

	res, text = call(t, sess, "software_get", map[string]any{"args": []any{"docsend"}})
	if res.IsError || !strings.Contains(text+toJSON(res.StructuredContent), "docsend") {
		t.Errorf("software_get docsend: err=%v %.200s", res.IsError, text)
	}

	res, text = call(t, sess, "software_get", map[string]any{"args": []any{"nope"}})
	if !res.IsError || !strings.Contains(text, "not found") {
		t.Errorf("software_get nope: isError=%v %q, want a not-found error result", res.IsError, text)
	}

	res, text = call(t, sess, "alternative_list", map[string]any{"limit": 2})
	if res.IsError {
		t.Fatalf("alternative_list limit: %s", text)
	}
	var env struct {
		Total, Count int
		Truncated    bool
		Items        []map[string]any
	}
	raw := toJSON(res.StructuredContent)
	if res.StructuredContent == nil {
		raw = text
	}
	if err := json.Unmarshal([]byte(raw), &env); err != nil || env.Count != 2 || len(env.Items) != 2 || env.Total <= 2 || !env.Truncated {
		t.Errorf("alternative_list limit=2: %v %+v", err, env)
	}
	if _, has := env.Items[0]["profile"]; has {
		t.Error("compact alternative_list carries the full profile")
	}
	res, text = call(t, sess, "alternative_list", map[string]any{"limit": 1, "full": true})
	if res.IsError || !strings.Contains(text+toJSON(res.StructuredContent), `"profile"`) {
		t.Errorf("alternative_list full=true lacks full records: %.200s", text)
	}

	res, text = call(t, sess, "alternative_list", map[string]any{"tier": "U"})
	if !res.IsError {
		t.Errorf("tier U must be refused over MCP, got %.200s", text)
	}
}

func toJSON(v any) string {
	b, _ := json.Marshal(v)
	return string(b)
}

// TestMCPServer drives tools/list and tools/call against the server
// build's mcp service.
func TestMCPServer(t *testing.T) {
	_, mcpURL := serverBuild(t)
	checkTools(t, mcpURL)
}

// TestMCPClientBuild serves the thin client's tools: each call goes
// through the remote source to the REST service.
func TestMCPClientBuild(t *testing.T) {
	apiURL, _ := serverBuild(t)
	b, ready := newBus(t)
	root := commands.New(commands.Options{
		Version: "test",
		Source:  remoteSource(apiURL),
		Wiring:  append([]func(*cli.Root){commands.MCP(false)}, scoped(b)...),
	})
	s := start(t, root, b, ready, "mcp", "--mcp-addr", "127.0.0.1:0")
	checkTools(t, s.waitReady(t, "mcp"))
}
