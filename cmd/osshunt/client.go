//go:build !server

package main

import (
	"github.com/spf13/cobra"

	"hop.top/kit/go/console/cli"

	"github.com/jadb/osshunt/internal/catalog"
	"github.com/jadb/osshunt/internal/commands"
	"github.com/jadb/osshunt/internal/remote"
)

// source calls the public API through the local HTTP cache.
func source(version string) commands.SourceFunc {
	return func(cmd *cobra.Command) (catalog.Source, func(), error) {
		c, err := remote.New(remote.Config{
			Refresh: flagSet(cmd, "refresh"), Offline: flagSet(cmd, "offline"),
			UserAgent: "osshunt/" + version,
		})
		if err != nil {
			return nil, func() {}, err
		}
		return c, c.Close, nil
	}
}

func flagSet(cmd *cobra.Command, name string) bool {
	f := cmd.Flags().Lookup(name)
	return f != nil && f.Value.String() == "true"
}

// settings reports the thin client's configuration.
func settings(*cobra.Command) commands.Settings {
	return commands.Settings{
		Source: "remote", API: remote.Base(), Cache: remote.CachePath(), TTL: remote.DefaultTTL.String(),
	}
}

// wiring adds `service start mcp --stdio`, whose tools call the API like
// the CLI does, and the --refresh flag.
func wiring() []func(*cli.Root) {
	return []func(*cli.Root){
		func(r *cli.Root) {
			r.Cmd.PersistentFlags().Bool("refresh", false, "Bypass the local response cache")
		},
		commands.MCP(false),
	}
}
