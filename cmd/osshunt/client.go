//go:build !server

package main

import (
	"context"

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
	st := commands.Settings{
		Source: "remote", API: remote.Base(), Cache: remote.CachePath(), TTL: remote.DefaultTTL.String(),
		APIKey: "(none)",
	}
	if k, from := remote.KeySource(); k != "" {
		st.APIKey = remote.Mask(k) + " (" + from + ")"
	}
	return st
}

// keys wires the key commands to the config file and the API.
func keys(version string) *commands.Keys {
	return &commands.Keys{
		Save: func(key string) (string, error) { return remote.ConfigPath(), remote.SaveKey(key) },
		Request: func(ctx context.Context, email string) (string, error) {
			return remote.RequestKey(ctx, email, "osshunt/"+version)
		},
		Mask: remote.Mask,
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
