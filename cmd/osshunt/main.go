// Command osshunt is the OSSHunt catalog for the command line, REST and
// MCP. The default build is a thin client of the public API; the
// `server` build tag embeds the data and serves it.
package main

import (
	"context"
	"os"

	"github.com/jadb/osshunt/internal/commands"
)

// version is stamped at build time: -ldflags "-X main.version=...".
var version = "dev"

func main() {
	root := commands.New(commands.Options{
		Version:  version,
		Source:   source(version),
		Wiring:   wiring(),
		Settings: settings,
		Keys:     keys(version),
	})
	if err := root.Execute(context.Background()); err != nil {
		os.Exit(commands.ExitCode(err))
	}
}
