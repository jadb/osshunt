package commands

import (
	"context"
	"io"
	"os"
	"strings"

	"github.com/spf13/cobra"

	"hop.top/kit/go/console/cli"
	"hop.top/kit/go/console/output"
	"hop.top/kit/go/transport/cmdsurface"
)

// Keys is the thin client's key handling: saving the key it sends and
// asking the API to mail one. The server build has none, so it registers
// no key commands.
type Keys struct {
	// Save stores the key and returns where.
	Save func(key string) (path string, err error)
	// Request asks the API to mail a key to a newsletter address.
	Request func(ctx context.Context, email string) (message string, err error)
	// Mask shortens a key for display.
	Mask func(key string) string
}

type savedKey struct {
	APIKey string `json:"apiKey" table:"API KEY"`
	Path   string `json:"path" table:"FILE"`
}

type keyAsk struct {
	Status  string `json:"status" table:"STATUS"`
	Message string `json:"message" table:"MESSAGE"`
}

const maxKeyBytes = 512

// withhold keeps a client-only command off the served surfaces.
func withhold(c *cobra.Command) {
	cli.SetWithholdFrom(c, cmdsurface.SurfaceREST, cmdsurface.SurfaceSSE, cmdsurface.SurfaceRPC, cmdsurface.SurfaceMCP)
}

// configSet is `config set api-key`. The key arrives on stdin, never as
// an argument, so it stays out of shell history and process listings.
func configSet(root *cli.Root, k *Keys) *cobra.Command {
	leaf := &cobra.Command{
		Use:   "api-key",
		Short: "Save the API key (read from stdin)",
		Long: "Save the API key the client sends with every request. The key is read from standard input, " +
			"so it never appears in shell history: `osshunt config set api-key < keyfile`. " +
			"$OSSHUNT_API_KEY overrides the saved key.",
		Args: cobra.NoArgs,
		RunE: func(cmd *cobra.Command, _ []string) error {
			if f, ok := cmd.InOrStdin().(*os.File); ok {
				if st, err := f.Stat(); err == nil && st.Mode()&os.ModeCharDevice != 0 {
					return output.UsageError("pipe the key on stdin: osshunt config set api-key < keyfile")
				}
			}
			b, err := io.ReadAll(io.LimitReader(cmd.InOrStdin(), maxKeyBytes+1))
			if err != nil {
				return output.GenericError("read stdin: " + err.Error())
			}
			key := strings.TrimSpace(string(b))
			if key == "" || len(b) > maxKeyBytes || strings.ContainsAny(key, " \t\r\n") {
				return output.UsageError("stdin must hold one API key")
			}
			if cli.IsDryRun(cmd) {
				return cli.RenderPlan(cmd, cli.Plan{Effects: []cli.Effect{
					{Kind: "update", Target: "config:api-key", Reversible: true, Detail: "save " + k.Mask(key)},
				}})
			}
			path, err := k.Save(key)
			if err != nil {
				return output.GenericError("save API key: " + err.Error())
			}
			return output.Dispatch(cmd, root.Viper, []savedKey{{APIKey: k.Mask(key), Path: path}})
		},
	}
	cli.SetSideEffect(leaf, cli.SideEffectWriteLocal)
	cli.SetIdempotency(leaf, cli.IdempotencyYes)
	withhold(leaf)
	if err := cli.SetOutputSchema(leaf, cli.OutputSchema{Type: &[]savedKey{}, Version: "1.0"}); err != nil {
		panic(err)
	}
	set := group("set", "Save a setting", leaf)
	cli.SetHierarchical(set)
	withhold(set)
	return set
}

// keyGroup is `key request --email <address>`.
func keyGroup(root *cli.Root, k *Keys) *cobra.Command {
	leaf := &cobra.Command{
		Use:   "request",
		Short: "Ask for an API key by email",
		Long: "Ask the API to mail a key to a confirmed OSSHunt newsletter address. The answer is the same for every address, " +
			"so success means the request was accepted, not that a key will arrive. Requesting again replaces the earlier key.",
		Args: cobra.NoArgs,
		RunE: func(cmd *cobra.Command, _ []string) error {
			email, _ := cmd.Flags().GetString("email")
			email = strings.TrimSpace(email)
			if email == "" || strings.Count(email, "@") != 1 {
				return output.UsageError("--email must be the newsletter address")
			}
			if cli.IsDryRun(cmd) {
				return cli.RenderPlan(cmd, cli.Plan{Effects: []cli.Effect{
					{Kind: "create", Target: "api-key:" + email, Detail: "mail a new key; an earlier key stops working"},
				}})
			}
			msg, err := k.Request(cmd.Context(), email)
			if err != nil {
				return classify(err)
			}
			return output.Dispatch(cmd, root.Viper, []keyAsk{{Status: "accepted", Message: msg}})
		},
	}
	leaf.Flags().String("email", "", "Newsletter address to mail the key to")
	_ = leaf.MarkFlagRequired("email")
	cli.SetSideEffect(leaf, cli.SideEffectWriteShared)
	cli.SetIdempotency(leaf, cli.IdempotencyNo)
	withhold(leaf)
	if err := cli.SetOutputSchema(leaf, cli.OutputSchema{Type: &[]keyAsk{}, Version: "1.0"}); err != nil {
		panic(err)
	}
	g := group("key", "API keys", leaf)
	withhold(g)
	return g
}
