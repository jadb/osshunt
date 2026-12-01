# Use the catalog from agents and scripts

One Go binary, `osshunt`, projects the same read-only commands onto a CLI, a REST API with OpenAPI, and MCP. Everything is a noun-verb command with `--format json`. The data is the same snapshot the website reads; alternatives in tier U, and mappings to them, are held back exactly as on the site.

- REST and OpenAPI: `https://api.osshunt.com`
- MCP (streamable HTTP): `https://api.osshunt.com/mcp`
- CLI and local MCP (stdio): `osshunt`, a thin client of the API

No key, no auth. Responses are CORS-open, cached at the edge per deploy, and rate limited per client (120 requests a minute).

## Commands

| Command | Returns |
|---|---|
| `catalog info` | counts, data checked-at date, build version |
| `catalog search <query> [--limit N]` | products whose id or name contains the query (id, name, kind, url, categories, tier) |
| `category list [--full] [--limit N]` / `category get <id>` | categories, ordered by audience rank |
| `software list [--category <id>] [--full] [--limit N]` / `software get <id>` | paid products |
| `alternative list [--for <paid-id>] [--category <id>] [--tier A,B,C,S] [--fit drop-in\|partial\|different-approach] [--osi[=false]] [--self-hostable[=false]] [--full] [--limit N]` | open-source alternatives |
| `alternative get <id>` | one open-source alternative |
| `mapping get <paid>--<oss>` / `mapping list [--from <paid-id>] [--full] [--limit N]` | mappings; `get` joins both products (the compare-page data) |
| `config show` | where this build gets its data, API base URL, cache path (CLI only) |

The usual question, what replaces a tool: `alternative list --for docsend`. Results come best fit first.

### List output: compact, paged

Every `list` and `search` answers with an envelope, so one call stays small:

```json
{ "total": 124, "count": 50, "truncated": true, "items": [ ... ] }
```

`total` is how many matched, `count` how many are in `items`, `truncated` says the limit cut some off. `--limit N` caps `items` (default 50; `0` means no limit). Items are compact by default; `--full` returns the full snapshot records. The flags are the same on the CLI, as REST query parameters (`?limit=10&full=true`) and as MCP tool arguments. A table on the CLI shows the items and prints a "showing N of M" line to stderr when cut.

| List | Compact fields |
|---|---|
| `alternative list` | id, name, url, repo, license, osi, tier, selfHostable, categories; with `--for` also fit, migrationNotes |
| `software list` | id, name, url, categories, pricing (entryAmount, currency, period, unit) |
| `mapping list` | id, from, to, fit |
| `category list` | id, name, audienceReach, audienceRank |
| `catalog search` | id, name, kind, url, categories, tier (no `--full`) |

`get` commands always return the full record; for an alternative or software product that includes its profile, evidence and health. The unfiltered `alternative list` is about 1.08 MB in full and about 11 KB compact at the default limit (27 KB with `--limit 0`).

Records are the snapshot JSON untouched. Field definitions are the schemas in `data/collections/*.schema.json`. `--tier U` is refused: that tier is held back.

Exit codes: 0 ok, 2 usage (bad flag or value), 3 not found, 6 transient (API unreachable). Errors on `--format json` are a JSON object on stderr.

## CLI

```
go install github.com/jadb/osshunt/cmd/osshunt@latest
osshunt alternative list --for docsend --format json
osshunt catalog search papermark
osshunt mapping get docsend--papermark --format json
```

The CLI calls the API and keeps answers in a local cache (`<user cache dir>/osshunt/http.db`, one hour). `--refresh` bypasses the cache; `--offline` answers from the cache only; `OSSHUNT_API` points at another base URL, such as a local server. A table is the default output, `--format json` is the machine form.

## REST

Every read command is a GET at `/v1/commands/<noun>/<verb>`. Flags go in the query string, the positional argument in `arg`:

```
curl 'https://api.osshunt.com/v1/commands/alternative/list?for=docsend'
curl 'https://api.osshunt.com/v1/commands/software/get?arg=docsend'
curl 'https://api.osshunt.com/v1/commands/alternative/list?tier=A,B&osi=true'
curl https://api.osshunt.com/v1/commands          # discovery
curl https://api.osshunt.com/openapi.json         # OpenAPI
```

Success is `{"exit_code":0,"data":...}`. Failure carries the exit code and the error object in `stderr`, with the matching HTTP status (400 usage, 404 not found). The `data` of a REST call is the same JSON the CLI prints; object keys come back sorted.

## MCP

Tools are named `<noun>_<verb>`: `alternative_list`, `alternative_get`, `software_list`, `software_get`, `mapping_get`, `mapping_list`, `category_list`, `category_get`, `catalog_info`, `catalog_search`. Flags are tool arguments; the positional id or query is an `args` array: `{"args": ["docsend"]}`.

Remote, for hosts that speak streamable HTTP:

```json
{ "mcpServers": { "osshunt": { "type": "http", "url": "https://api.osshunt.com/mcp" } } }
```

Local over stdio, for hosts that spawn a command (Claude Code `.mcp.json`, Claude Desktop, Cursor):

```json
{
  "mcpServers": {
    "osshunt": { "command": "osshunt", "args": ["service", "start", "mcp", "--stdio"] }
  }
}
```

Give `command` an absolute path where the host does not inherit your `PATH`. The stdio tools call the API through the same local cache as the CLI.

## How it is built

- `cmd/osshunt`: the binary. The default build is the thin client. `-tags server` embeds `data/collections` (`data/embed_server.go`) and serves REST, OpenAPI and MCP; that build runs on api.osshunt.com.
- `internal/catalog`: snapshots, filters, tier-U rule, and the `Source` interface with its embedded implementation.
- `internal/remote`: the remote `Source`. It sends a command to the REST route of the same command, so no per-command mapping exists. `kit/storage/httpcache` over a sqlite kv is the cache.
- `internal/commands`: the leaves. One tree feeds the CLI, REST, OpenAPI and MCP.
- Built on `hop.top/kit`, pinned to a release in `go.mod`.

## Findings from the build

- One listener does not carry both: the `api` and `mcp` services each own a listener, and kit refuses two services on one address (`osshunt service start --enable mcp --addr :8080 --mcp-addr :8081`). The container serves REST on 8080 and MCP on 8081; the Worker routes `/mcp` to 8081.
- kit's MCP tool names join the command path with a dot by default. The build sets `mcpsdk.WithToolNameSeparator("_")` so names match `[a-zA-Z0-9_-]`.
- `httpcache` stores GET 2xx responses by URL with a fixed TTL and does no revalidation, so the TTL is the freshness bound. The client builds a stable URL (sorted query) so equal calls share an entry.
- A REST call re-encodes `data`, so object key order differs from the CLI's; the parity test compares parsed JSON.
- Server memory: about 50 MB resident with the data loaded; the image is 30 MB.

## Tests

`make go-test` (vet, then `go test ./...`). Highlights: counts and tier-U rules on the real snapshots; remote-versus-embedded parity for every command over a live REST service; MCP `tools/list` and `tools/call` on both builds and over stdio from the built binary; the 12-factor gate (`hop.top/kit/go/core/compliance`) against the built binary with `cmd/osshunt/toolspec.yaml` (9 of 12; Observable Ops, Provenance and Auth Lifecycle are skipped by the gate as runtime-only or not applicable, none fail).
