package commands

import (
	"time"

	"github.com/spf13/cobra"
	"github.com/spf13/pflag"

	"hop.top/kit/go/console/cli"
	"hop.top/kit/go/console/output"
	"hop.top/kit/go/transport/cmdsurface"

	"github.com/jadb/osshunt/internal/catalog"
)

const cacheTTL = 10 * time.Minute

// Options wires a root. Build-specific parts (which source, which served
// surfaces) come from the caller.
type Options struct {
	Version string
	Source  SourceFunc
	// Wiring are extra root options: services, status, policy loaders.
	Wiring []func(*cli.Root)
	// Settings reports the effective runtime settings for `config show`.
	// Nil reports only the version.
	Settings func(*cobra.Command) Settings
	// Keys enables `config set api-key` and `key request`; nil on the
	// server build, which has no key to keep.
	Keys *Keys
}

// Settings is what `config show` prints: where this build gets its data
// and where it keeps state.
type Settings struct {
	Version string `json:"version" table:"VERSION"`
	Source  string `json:"source" table:"SOURCE"`     // "remote" or "embedded"
	API     string `json:"api,omitempty" table:"API"` // base URL, remote only
	Cache   string `json:"cache,omitempty" table:"CACHE"`
	TTL     string `json:"cacheTTL,omitempty" table:"TTL"`
	APIKey  string `json:"apiKey,omitempty" table:"API KEY"` // masked, with where it comes from
}

// New builds the osshunt command tree.
func New(o Options) *cli.Root {
	wiring := append([]func(*cli.Root){cli.WithStatus(cli.StatusConfig{})}, o.Wiring...)
	root := cli.New(cli.Config{
		Name:    "osshunt",
		Version: o.Version,
		Short:   "Find open-source alternatives to paid software",
	}, wiring...)
	root.Cmd.Long = "Read-only access to the OSSHunt catalog: paid tools, the open-source " +
		"alternatives that replace them, and how well each maps. Use --format json for machine output."
	root.Cmd.AddCommand(
		group("catalog", "Catalog summary and search",
			leaf(root, o.Source, "catalog info", spec{
				use: "info", short: "Show catalog counts, data date and build version",
				long:   "Show how many categories, paid products, alternatives and mappings the catalog holds, the date its data was last checked and this build's version.",
				args:   cobra.NoArgs,
				schema: &catalog.Info{}, rows: infoRows, ttl: cacheTTL,
			}),
			leaf(root, o.Source, "catalog search", spec{
				use: "search <query>", short: "Find products by id or name",
				long:     "Find paid and open-source products whose id or name contains the query, case-insensitively. Exact matches come first.",
				args:     cobra.ExactArgs(1),
				argNames: "query",
				flags:    func(f *pflag.FlagSet) { paging(f, false) },
				schema:   &catalog.List[catalog.Hit]{}, rows: hitRows, ttl: cacheTTL,
			}),
		),
		group("category", "Software categories",
			leaf(root, o.Source, "category list", spec{
				use: "list", short: "List categories by audience rank",
				long: "List every category, ordered by audienceRank.", args: cobra.NoArgs,
				flags:  func(f *pflag.FlagSet) { paging(f, true) },
				schema: &catalog.List[catalog.Record]{}, rows: categoryRows, ttl: cacheTTL,
			}),
			leaf(root, o.Source, "category get", spec{
				use: "get <id>", short: "Show one category",
				long: "Show one category by id.", args: cobra.ExactArgs(1), argNames: "id",
				schema: &catalog.Record{}, rows: categoryRows, ttl: cacheTTL,
			}),
		),
		group("software", "Paid software",
			leaf(root, o.Source, "software list", spec{
				use: "list", short: "List paid products",
				long: "List paid products, optionally within one category.", args: cobra.NoArgs,
				flags: func(f *pflag.FlagSet) {
					f.String("category", "", "Only products in this category id")
					paging(f, true)
				},
				schema: &catalog.List[catalog.Record]{}, rows: softwareRows, ttl: cacheTTL,
			}),
			leaf(root, o.Source, "software get", spec{
				use: "get <id>", short: "Show one paid product",
				long: "Show one paid product by id, with its profile and pricing.", args: cobra.ExactArgs(1), argNames: "id",
				schema: &catalog.Record{}, rows: softwareRows, ttl: cacheTTL,
			}),
		),
		group("alternative", "Open-source alternatives",
			leaf(root, o.Source, "alternative list", spec{
				use: "list", short: "List open-source alternatives",
				long: "List open-source alternatives. With --for <paid-id> each result carries its mapping: " +
					"fit, migration notes and sources, best fit first. This is the usual question: what replaces this tool.",
				args: cobra.NoArgs,
				flags: func(f *pflag.FlagSet) {
					f.String("for", "", "Only alternatives mapped from this paid product id, with the mapping joined")
					f.String("category", "", "Only alternatives in this category id")
					f.String("tier", "", "Only these tiers, comma-separated: A,B,C,S")
					f.String("fit", "", "Only this mapping fit: drop-in, partial, different-approach")
					f.Bool("osi", false, "Only alternatives whose license is (true) or is not (false) OSI-approved")
					f.Bool("self-hostable", false, "Only alternatives that can (true) or cannot (false) be self-hosted")
					paging(f, true)
				},
				schema: &catalog.List[catalog.Record]{}, rows: alternativeRows, ttl: cacheTTL,
			}),
			leaf(root, o.Source, "alternative get", spec{
				use: "get <id>", short: "Show one open-source alternative",
				long: "Show one open-source alternative by id, with license, tier, hosting and health.", args: cobra.ExactArgs(1), argNames: "id",
				schema: &catalog.Record{}, rows: alternativeRows, ttl: cacheTTL,
			}),
		),
		group("mapping", "Paid-to-open-source mappings",
			leaf(root, o.Source, "mapping get", spec{
				use: "get <paid>--<oss>", short: "Show one mapping with both products",
				long:     "Show one mapping by id (<paid-id>--<oss-id>): fit, migration notes, sources and both products. This is the compare-page data.",
				args:     cobra.ExactArgs(1),
				argNames: "id",
				schema:   &catalog.Record{}, rows: mappingRows, ttl: cacheTTL,
			}),
			leaf(root, o.Source, "mapping list", spec{
				use: "list", short: "List mappings",
				long: "List mappings, optionally from one paid product.", args: cobra.NoArgs,
				flags: func(f *pflag.FlagSet) {
					f.String("from", "", "Only mappings from this paid product id")
					paging(f, true)
				},
				schema: &catalog.List[catalog.Record]{}, rows: mappingRows, ttl: cacheTTL,
			}),
		),
	)
	show := configShow(root, o)
	cfg := group("config", "Effective settings", show)
	if o.Keys != nil {
		cfg.AddCommand(configSet(root, o.Keys))
		cli.SetHierarchical(cfg) // `config set api-key` is three deep
		root.Cmd.AddCommand(keyGroup(root, o.Keys))
	}
	// `osshunt config` is `osshunt config show`.
	cfg.Long, cfg.Args, cfg.RunE = show.Long, cobra.NoArgs, show.RunE
	cli.SetTopLevelVerb(cfg)
	cli.SetSideEffect(cfg, cli.SideEffectRead)
	cli.SetIdempotency(cfg, cli.IdempotencyYes)
	cli.SetWithholdFrom(cfg, cmdsurface.SurfaceREST, cmdsurface.SurfaceSSE, cmdsurface.SurfaceRPC, cmdsurface.SurfaceMCP)
	root.Cmd.AddCommand(cfg)
	return root
}

// configShow prints the effective settings. It describes this process,
// so served surfaces do not carry it.
func configShow(root *cli.Root, o Options) *cobra.Command {
	c := &cobra.Command{
		Use:   "show",
		Short: "Show where this build gets its data and keeps its cache",
		Long:  "Show the effective settings: data source, API base URL (OSSHUNT_API), local cache file and its TTL.",
		Args:  cobra.NoArgs,
		RunE: func(cmd *cobra.Command, _ []string) error {
			st := Settings{Version: o.Version, Source: "unknown"}
			if o.Settings != nil {
				st = o.Settings(cmd)
				st.Version = o.Version
			}
			return output.Dispatch(cmd, root.Viper, []Settings{st})
		},
	}
	cli.SetSideEffect(c, cli.SideEffectRead)
	cli.SetIdempotency(c, cli.IdempotencyYes)
	cli.SetWithholdFrom(c, cmdsurface.SurfaceREST, cmdsurface.SurfaceSSE, cmdsurface.SurfaceRPC, cmdsurface.SurfaceMCP)
	if err := cli.SetOutputSchema(c, cli.OutputSchema{Type: &[]Settings{}, Version: "1.0"}); err != nil {
		panic(err)
	}
	return c
}

// paging adds the flags every list shares.
func paging(f *pflag.FlagSet, full bool) {
	if full {
		f.Bool("full", false, "Return full snapshot records instead of the compact fields")
	}
	f.Int("limit", catalog.DefaultLimit, "Return at most this many items; 0 means no limit. The output reports the total")
}

func group(use, short string, children ...*cobra.Command) *cobra.Command {
	g := &cobra.Command{Use: use, Short: short}
	g.AddCommand(children...)
	return g
}
