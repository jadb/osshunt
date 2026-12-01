// Package commands holds the read-only noun-verb leaves. Each leaf turns
// its flags and arguments into a catalog.Request and hands it to a
// Source, so the same code serves the embedded server build and the thin
// remote client.
package commands

import (
	"encoding/json"
	"errors"
	"fmt"
	"strings"
	"time"

	"github.com/spf13/cobra"
	"github.com/spf13/pflag"

	"hop.top/kit/go/console/cli"
	"hop.top/kit/go/console/output"

	"github.com/jadb/osshunt/internal/catalog"
)

// SourceFunc resolves the Source a command runs against, with a
// release func. It is called per run, so help and completion never open
// a cache or a connection.
type SourceFunc func(cmd *cobra.Command) (catalog.Source, func(), error)

type spec struct {
	use, short, long string
	args             cobra.PositionalArgs
	argNames         string // kit/args: the operand's name, so served surfaces carry it
	flags            func(*pflag.FlagSet)
	schema           any // pointer to the JSON shape
	rows             func(json.RawMessage) (any, error)
	ttl              time.Duration
}

func leaf(root *cli.Root, src SourceFunc, path string, s spec) *cobra.Command {
	c := &cobra.Command{
		Use:   s.use,
		Short: s.short,
		Long:  s.long,
		Args:  s.args,
		RunE: func(cmd *cobra.Command, args []string) error {
			source, done, err := src(cmd)
			if err != nil {
				return output.WrapError(err, output.CodePrerequisite, output.ExitPrerequisite)
			}
			defer done()
			data, err := source.Call(cmd.Context(), request(cmd, path, args))
			if err != nil {
				return classify(err)
			}
			return emit(cmd, root, data, s.rows)
		},
	}
	if s.argNames != "" {
		c.Annotations = map[string]string{"kit/args": s.argNames}
	}
	if s.flags != nil {
		s.flags(c.Flags())
	}
	cli.SetSideEffect(c, cli.SideEffectRead)
	cli.SetIdempotency(c, cli.IdempotencyYes)
	if s.ttl > 0 {
		cli.SetCacheTTL(c, s.ttl)
	}
	if err := cli.SetOutputSchema(c, cli.OutputSchema{Type: s.schema, Version: "1.0"}); err != nil {
		panic(err)
	}
	return c
}

// request lifts the flags the caller set (and only those) plus the
// operands into the call both sources understand.
func request(cmd *cobra.Command, path string, args []string) catalog.Request {
	flags := map[string]string{}
	cmd.LocalFlags().VisitAll(func(f *pflag.Flag) {
		if f.Changed && f.Name != "help" {
			flags[f.Name] = f.Value.String()
		}
	})
	return catalog.Request{Path: path, Flags: flags, Args: args}
}

func classify(err error) error {
	var ce *catalog.Error
	if !errors.As(err, &ce) {
		return output.GenericError(err.Error())
	}
	msg := strings.TrimSpace(ce.Msg)
	switch ce.Kind {
	case catalog.KindUsage:
		return output.UsageError(msg)
	case catalog.KindNotFound:
		return output.NotFoundError(msg)
	case catalog.KindTransient:
		return output.TransientError(msg)
	case catalog.KindAuth:
		return output.UnauthorizedError(msg)
	}
	return output.GenericError(msg)
}

// emit renders the data: the snapshot JSON as it is for machine
// formats, a compact table for the default one.
func emit(cmd *cobra.Command, root *cli.Root, data json.RawMessage, rows func(json.RawMessage) (any, error)) error {
	format := ""
	if f := cmd.Flags().Lookup("format"); f != nil {
		format = f.Value.String()
	}
	if (format == "" || format == "table") && rows != nil {
		r, err := rows(data)
		if err != nil {
			return output.GenericError(fmt.Sprintf("decode: %v", err))
		}
		note(cmd, data)
		return output.Dispatch(cmd, root.Viper, r)
	}
	var v any = data
	if format != "json" && format != "" {
		if err := json.Unmarshal(data, &v); err != nil {
			return output.GenericError(fmt.Sprintf("decode: %v", err))
		}
	}
	return output.Dispatch(cmd, root.Viper, v)
}

// note tells a person, on stderr, when a list was cut short.
func note(cmd *cobra.Command, data json.RawMessage) {
	var env struct {
		Total, Count int
		Truncated    bool
	}
	if len(data) > 0 && data[0] == '{' && json.Unmarshal(data, &env) == nil && env.Truncated {
		fmt.Fprintf(cmd.ErrOrStderr(), "showing %d of %d; use --limit 0 for all\n", env.Count, env.Total)
	}
}
