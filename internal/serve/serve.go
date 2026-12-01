// Package serve wires the REST service. It is imported by the server
// build only, so the thin client does not link the API stack.
package serve

import (
	"hop.top/kit/go/console/cli"
	"hop.top/kit/go/console/cli/service"
	"hop.top/kit/go/transport/api"

	"github.com/jadb/osshunt/internal/commands"
)

// Wiring serves the catalog over REST, with OpenAPI at /openapi.json,
// and over MCP. The catalog is public and read-only: no auth, and both
// listeners may bind non-loopback because the container's edge proxy
// reaches them. REST and MCP are two services on two listeners.
func Wiring(version string) []func(*cli.Root) {
	return []func(*cli.Root){
		service.WithAPI(service.APIConfig{
			OpenAPI: &api.OpenAPIConfig{
				Title:       "OSSHunt API",
				Version:     version,
				Description: "Read-only catalog of paid software and the open-source alternatives that replace it.",
				Servers:     []api.ServerConfig{{URL: "https://api.osshunt.com"}},
			},
			InsecureRemote:   true,
			InsecureNoPolicy: true,
		}),
		commands.MCP(true),
	}
}
