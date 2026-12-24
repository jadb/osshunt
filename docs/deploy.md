# Deploy the site

The Astro site in `site/` builds to static files in `site/dist` and is served by a Cloudflare Worker with static assets, worker name `osshunt` (config: `site/wrangler.jsonc`). Cloudflare Pages is now delegated to Workers, so this is the current path. A small worker script, `site/worker.mjs`, runs only for `/badge/*` (`run_worker_first`); every other path is served straight from the assets. [Badges](badges.md).

- Live: https://osshunt.ideacrafters-llc.workers.dev
- Push to `main` that touches `site/`, `data/collections/` or `lib/`: production deploy (`wrangler deploy`).
- Same-repo pull request: preview version uploaded with tag `pr-<number>` (`wrangler versions upload`); the preview URL is in the Cloudflare dashboard under the worker's versions.
- Workflow: `.github/workflows/deploy-site.yml`. Wrangler is pinned to 4.148.0, past the 14-day age gate.
- Repository secrets required: `CLOUDFLARE_API_TOKEN` (Workers Scripts: Edit) and `CLOUDFLARE_ACCOUNT_ID`.
- Local: `cd site && pnpm install --frozen-lockfile && pnpm run build && pnpm dlx wrangler@4.148.0 deploy`.
- Unknown paths return `dist/404.html`.

## Custom domain

`osshunt.com` is served by this worker (`routes` with `custom_domain: true` in `site/wrangler.jsonc`). The zone is in the Idea Crafters Cloudflare account and the registrar nameservers point at Cloudflare. `workers_dev` and `preview_urls` stay on, so the workers.dev address and PR preview URLs keep working.

For a new site, the `cfsite` helper (`~/.agents/scripts/cfsite`) scaffolds the workflow, creates the zone, checks and sets the registrar nameservers, creates the scoped deploy token, sets the repo secrets and deploys.

The history backend in `worker/history/` is a separate Worker and is not deployed by this workflow.

## API server

`api.osshunt.com` is a separate Worker, `osshunt-api` (`worker/api/`), in front of one Cloudflare Container that runs the server build of `osshunt` (`Dockerfile`, `go build -tags server`). [What the API serves](api.md).

- Container: Durable Object Container API (`containers` with `scheduling_policy: durable_object`, class `ApiContainer`), image built from `../../Dockerfile` by wrangler with Docker on the machine. Instance type `lite` (1/16 vCPU, 256 MiB, 2 GB), the smallest; the process uses about 50 MB. The container sleeps after 10 minutes without a request (`setInactivityTimeout`) and a cold start answers the first request after the health check passes.
- Ports: REST and OpenAPI on 8080, MCP on 8081. The Worker sends `/mcp` to 8081 and everything else to 8080 (`ctx.container.getTcpPort(port).fetch`). Two services cannot share one listener.
- Edge: the Worker checks the API key first, then adds CORS `*`, a per-key rate limit (`ratelimits` binding `LIMITER`, 120 a minute, per client IP on the open paths; no resource to create), and caches GET responses in the Cache API under a key that includes `CF_VERSION.id`, so every deploy starts a clean cache. Each deploy also gets its own container (Durable Object named after the version id): a running container keeps the image it started with, so new data and code take effect at once and the previous container stops after 10 idle minutes. Only GET/HEAD, plus POST/DELETE on `/mcp`, are allowed.
- Workflow: `.github/workflows/deploy-api.yml`. Tests run on every change; pull requests do `wrangler deploy --dry-run` (builds the image); main deploys. Repository secrets: `CLOUDFLARE_API_TOKEN_API`, its own token (account: Workers Scripts, Workers Containers and Cloudchamber Write, Account Settings Read; `osshunt.com` zone: Workers Routes Write, Zone Read), and `CLOUDFLARE_ACCOUNT_ID`, shared with the site. Wrangler is pinned to 4.148.0.
- Custom domain: `routes` with `custom_domain: true` for `api.osshunt.com`; the zone is the one that serves `osshunt.com`. `workers_dev` stays on for the workers.dev address.
- Local: `cd worker/api && pnpm dlx wrangler@4.148.0 deploy --dry-run` needs a running Docker. The server build alone: `make go-build`, then `bin/osshunt-server service start --enable mcp --addr 127.0.0.1:8080 --mcp-addr 127.0.0.1:8081`.

### API keys

Request handling is in `worker/api/lib/` (tests: `test/api-keys.test.mjs`, run by `pnpm test`); `POST /v1/keys` and the key check are described in [api.md](api.md#api-key).

- Durable Object class `KeyStore` (binding `KEYS`, SQLite, declared in `exports` next to `ApiContainer`; no resource to create). One instance holds key hashes and the request counters, so counting and minting are atomic. Never delete or rename the class: that drops the stored keys.
- Worker secrets (`wrangler secret put`, in `worker/api`): `AAARRR_LEADS_KEY` (lead lookup at `console.aaarrr.tools`, tenant `osshunt`), `LISTMONK_USER` and `LISTMONK_TOKEN` (listmonk API user and token), `CF_ACCESS_CLIENT_ID` and `CF_ACCESS_CLIENT_SECRET` (service token for the Cloudflare Access app in front of `lists.aaarrr.tools/api/tx`). Plain vars in `wrangler.jsonc`: `LISTMONK_URL` and `LISTMONK_TX_TEMPLATE_ID` (the `aaarrr-service` transactional template, id 5).
- Ops prerequisites, outside this repo: the listmonk transactional template must pass the content through: subject `{{ .Tx.Data.subject }}`, body `{{ .Tx.Data.html }}`. The Worker sends `subscriber_email` with `subscriber_mode: external` (an accepted single-address form in listmonk v6.2.0, `cmd/tx.go`), the template id, `data` holding `subject`, `html` and `text`, and `altbody: {{ .Tx.Data.text }}`. The Access policy must let the service token through, and the sender `no-reply@osshunt.com` must be valid for the listmonk SMTP. Without any secret the Worker still answers `202` on key requests, sends nothing and logs the missing name; authentication keeps working for keys already issued.
- A request is answered `202` before anything is looked up; the lookup, the mail and the key minting happen after the response. The mail goes first: when listmonk refuses it, no key is minted and the old key keeps working.
- The `ratelimits` binding (`LIMITER`) counts per Cloudflare location, so it only bounds a client at one edge. Checks that must hold globally live in the `KeyStore` Durable Object: the `/v1/keys` request limits and the per-key address limit (3 distinct addresses, IPv6 as /64, in a sliding 10 minutes; tables `rate_hits` and `key_addresses`). The store keeps salted SHA-256 hashes of addresses, never the addresses. The Worker remembers each accepted (key, address) pair for 60 seconds in the isolate, so only a new pair costs a Durable Object call.

## Analytics, consent and newsletter

Public brand settings live in `site/src/lib/brand-stack.ts`: tenant `osshunt`,
publishable key, Turnstile site key, Umami website ID, `newsletter` lineup and
topic, `osshunt-headline` experiment flag, `PRIVACY_POLICY_VERSION`, and
`CONSENT_FALLBACK`.

- **Build-time consent config:** `consentForPage()` fetches banner config from
  `console.aaarrr.tools` and falls back to `CONSENT_FALLBACK` during offline
  builds (`make ci`). Rebuild and deploy after changing consent notices or
  topics, and keep `PRIVACY_POLICY_VERSION` synced with
  `site/src/pages/privacy.astro`.
- **Consent-gated telemetry:** `ConsentBanner.astro` and `ConsentManager.tsx`
  store `aaarrr_consent` and gate both Umami (`stats.aaarrr.tools/script.js`)
  and `/aaarrr.js` (`page_view`, `newsletter_subscribed`, and
  `osshunt-headline` evaluation/exposure) on analytics consent.
- **Newsletter signup:** `NewsletterForm.tsx` posts double opt-in signups to
  `api.aaarrr.tools/v1/waitlist/signups` on `/`, `/software/[id]/`, and
  `/api/`.
- **Origin check:** stack endpoints accept `osshunt.com` origins only;
  `localhost` and `*.workers.dev` previews exercise layout and UI only.
- **Browser modules:** see `site/src/lib/aaarrr/README.md`.
