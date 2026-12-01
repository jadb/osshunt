package commands

import (
	"errors"

	"hop.top/kit/go/console/cli"
	"hop.top/kit/go/console/cli/mcpserve"
	"hop.top/kit/go/console/output"
	"hop.top/kit/go/transport/mcpsdk"
)

const mcpInstructions = "OSSHunt catalog: find open-source alternatives to paid software. " +
	"Start with alternative_list with for=<paid-id>; catalog_search finds a paid id by name."

// MCP registers the `mcp` service: every leaf as one tool, named with an
// underscore (alternative_list) so hosts that restrict tool names to
// [a-zA-Z0-9_-] accept them. public opens non-loopback binds, for the
// server build behind the edge proxy; the catalog is public and
// read-only, so no auth is configured.
func MCP(public bool) func(*cli.Root) {
	return mcpserve.With(mcpserve.Config{
		InsecureRemote:   public,
		InsecureNoPolicy: public,
		Instructions:     mcpInstructions,
		ServerOptions:    []mcpsdk.Option{mcpsdk.WithToolNameSeparator("_")},
	})
}

// ExitCode maps a failure to its kit exit-code class; unclassified is 1.
func ExitCode(err error) int {
	type withCLIError interface{ AsCLIError() *output.Error }
	var ce withCLIError
	if errors.As(err, &ce) {
		if out := ce.AsCLIError(); out != nil && out.ExitCode != 0 {
			return out.ExitCode
		}
	}
	return 1
}
