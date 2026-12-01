//go:build server

// Package data carries the catalog snapshots into the server build.
// The default (client) build embeds nothing and calls the remote API.
package data

import "embed"

// Snapshots holds the three committed JSON collections.
//
//go:embed collections/categories.json collections/products.json collections/alternatives.json
var Snapshots embed.FS

// Embedded reports whether this build carries the snapshots.
const Embedded = true
