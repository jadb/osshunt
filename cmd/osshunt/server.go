//go:build server

package main

import (
	"fmt"

	"github.com/spf13/cobra"

	"hop.top/kit/go/console/cli"

	"github.com/jadb/osshunt/data"
	"github.com/jadb/osshunt/internal/catalog"
	"github.com/jadb/osshunt/internal/commands"
	"github.com/jadb/osshunt/internal/serve"
)

// source serves from the embedded snapshots.
func source(version string) commands.SourceFunc {
	var cat *catalog.Catalog
	var err error
	rd := func(n string) []byte {
		b, e := data.Snapshots.ReadFile("collections/" + n + ".json")
		if e != nil && err == nil {
			err = e
		}
		return b
	}
	cat, nerr := catalog.New(rd("categories"), rd("products"), rd("alternatives"))
	if err == nil {
		err = nerr
	}
	return func(*cobra.Command) (catalog.Source, func(), error) {
		if err != nil {
			return nil, func() {}, fmt.Errorf("embedded catalog: %w", err)
		}
		return catalog.Embedded{Cat: cat, Version: version}, func() {}, nil
	}
}

// wiring serves the catalog over REST (with OpenAPI) and MCP.
func wiring() []func(*cli.Root) { return serve.Wiring(version) }

// settings reports the embedded build's configuration.
func settings(*cobra.Command) commands.Settings { return commands.Settings{Source: "embedded"} }

// keys: the server build keeps no key.
func keys(string) *commands.Keys { return nil }
