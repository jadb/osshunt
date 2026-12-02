# celld

[Product](https://celld.dev) · Checked 2026-12-02. Unknown means unverified; not-offered means no matching offering established in the reviewed scope. Moats and selection reasons are editorial assessments based on the linked product facts, not proven competitive outcomes.

## Organization

Deno Land Inc. (business); ownership: **public-subsidiary**; funding: **funded**.

Started 2021 (company-founded); years active: 5; years in business: 5. Ages are approximate calendar-year differences as of 2026-12-02.

Parent: Cloudflare, Inc. (NYSE: NET); acquired 2026-10-08.

Listed symbols: NYSE: NET.

Deno Land Inc. announced itself as 'The Deno Company' on 2021-03-29 with a 4.9 million USD seed (post bylined by Ryan Dahl and Bert Belder; incorporation date not stated, so 2021 is the announcement year). A 21 million USD Series A led by Sequoia Capital followed on 2022-06-21. Cloudflare's Form 10-Q for the quarter ended 2026-09-30 (Note 16, subsequent events) states that on 2026-10-08 Cloudflare acquired Deno Land Inc. for approximately 26.5 million USD in cash, so the acquisition is closed and Cloudflare is recorded as parent. Cloudflare's 2026-10-09 post says celld is merging into workerd; the merge has not been reported as shipped. Investor names are historical, not a cap table; the company is now wholly owned. [1](https://deno.com/blog/the-deno-company) [2](https://deno.com/blog/series-a) [3](https://www.sec.gov/Archives/edgar/data/0001477333/000147733326000061/cloud-20260930.htm) [4](https://blog.cloudflare.com/deno-joins-cloudflare/) [5](https://github.com/denoland/celld)

Known investors: [Sequoia Capital](https://deno.com/blog/series-a), [Nat Friedman](https://deno.com/blog/series-a), [Four Rivers Ventures](https://deno.com/blog/series-a), [Insight Partners](https://deno.com/blog/series-a), [Long Journey Ventures](https://deno.com/blog/series-a), [Dylan Field](https://deno.com/blog/series-a), [Automattic](https://deno.com/blog/series-a), [Netlify](https://deno.com/blog/series-a), [Shasta Ventures](https://deno.com/blog/series-a), [Mozilla Corporation](https://deno.com/blog/the-deno-company), [Guillermo Rauch (Rauch Capital)](https://deno.com/blog/the-deno-company).

## Starting prices

Monthly is the monthly-billed amount; annual is the full annual amount. Annual totals derived from annual-billed monthly rates are identified in notes. Minimum quantities, scope and usage denominators matter. A dash is unavailable or unresolved, not zero.

| Role | Plan | Status | Monthly | Annual total | One-time | Usage rate | Minimum | Scope and evidence |
|---|---|---|---|---|---|---|---|---|
| entry | Open source (self-hosted) | free | USD 0/organization | — | — | — | unspecified | free self-hosted. Apache-2.0 daemon; no paid plans listed on celld.dev. [1](https://celld.dev) |
| popular | unknown | not-offered | — | — | — | — | unspecified | n/a. No paid plans. [1](https://celld.dev) |
| business | unknown | not-offered | — | — | — | — | unspecified | n/a. No paid plans. [1](https://celld.dev) |
| enterprise | unknown | not-offered | — | — | — | — | unspecified | n/a. No enterprise plan found. [1](https://celld.dev) |

## Defensibility assessments

- Runs unchanged Cloudflare Workers and Durable Objects projects on any host with bucket-based ownership and no consensus service, so the code written for the reference product moves as-is. [1](https://celld.dev/docs/services/durable-objects)

## Three product reasons to consider it

1. Wrangler bundles and Durable Object classes run without code changes within the documented compatibility boundary. [1](https://celld.dev/docs/services/durable-objects)
2. One writer per cell with epoch fencing; state and alarms are durable in your bucket. [1](https://celld.dev/docs/services/durable-objects)
3. Hibernatable WebSockets, alarms, KV, Queues, D1, R2 and Workflows bindings supported. [1](https://celld.dev/docs/services/durable-objects)

## Corporate sponsorship

Status: **business-fallback**. Maintained by Deno Land; no separate corporate sponsor identified. [1](https://blog.cloudflare.com/deno-joins-cloudflare/)

- [Deno Land Inc.](https://deno.com): business-steward. [Evidence](https://celld.dev).

## Self-operation requirements

Mode: **server**. Vendor example sizing: about USD 48 a month per 8 GB node, up to 2,500 resident cells per node (vendor estimate, not verified). [1](https://celld.dev)

| Component | Requirement | Alternative group | Applies when | Detail and evidence |
|---|---|---|---|---|
| celld daemon (one process per node) | required | — | Runtime | Embeds V8; deploy reads a Wrangler project and builds the bundle with esbuild. [1](https://celld.dev) |
| S3-compatible, Google Cloud Storage or Azure Blob bucket | one-of | bucket | State store | Holds every cell's SQLite replica and fleet leases. [1](https://celld.dev) |

Resources: CPU not specified; memory not specified; storage not specified; OS not specified. Per-node RAM figure from vendor cost example only. [1](https://celld.dev)

## One-click and installer options

Status: **none-found**. celld.dev shows no first-party one-click option; a third-party Railway template appeared in search and is not recorded. [1](https://blog.cloudflare.com/deno-joins-cloudflare/)

Verified one-click/marketplace option: **no**. Unverified options remain unknown in the status above.

One-command installers are labelled separately; manual Docker Compose instructions are not one-click deployment.


[Structured profile](../../research/profiles/celld.json) · [Claim ledger](../../research/profile-claims/celld.jsonl) · [Research steps](../../research/profile-audits/celld.md)
