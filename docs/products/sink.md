# Sink

[Product](https://sink.cool) · Checked 2026-11-30. Unknown means unverified; not-offered means no matching offering established in the reviewed scope. Moats and selection reasons are editorial assessments based on the linked product facts, not proven competitive outcomes.

## Organization

miantiao-me (Sink) (individual); ownership: **individual**; funding: **not-applicable**.

Started 2024 (project-started); years active: 2; years in business: not established/applicable. Ages are approximate calendar-year differences as of 2026-11-30.

Repository created 2024-05-05 under a personal GitHub account; README states AGPL-3.0-only copyright miantiao-me and a GitHub Sponsors link. README recommends the managed S.EE service for business needs; the relationship between the author and S.EE was not established. [1](https://github.com/miantiao-me/Sink/blob/6718f0a5eeaddd9b0347cd18b4ff9f2de48e6fea/README.md) [2](https://github.com/miantiao-me/Sink)

Known equity investors: none listed in the reviewed evidence; this alone does not establish bootstrapping.

## Starting prices

Monthly is the monthly-billed amount; annual is the full annual amount. Annual totals derived from annual-billed monthly rates are identified in notes. Minimum quantities, scope and usage denominators matter. A dash is unavailable or unresolved, not zero.

| Role | Plan | Status | Monthly | Annual total | One-time | Usage rate | Minimum | Scope and evidence |
|---|---|---|---|---|---|---|---|---|
| entry | Self-hosted (AGPL) | free | USD 0/site | — | — | — | unspecified | free self-hosted. No license cost; runs on Cloudflare account services whose usage can be billed by Cloudflare. [1](https://github.com/miantiao-me/Sink/blob/6718f0a5eeaddd9b0347cd18b4ff9f2de48e6fea/README.md) |
| popular | unknown | not-offered | — | — | — | — | unspecified | none identified. No hosted edition of Sink itself identified. [1](https://github.com/miantiao-me/Sink/blob/6718f0a5eeaddd9b0347cd18b4ff9f2de48e6fea/README.md) |
| business | S.EE managed service | unknown | — | — | — | — | unspecified | separate managed service. README points business needs to S.EE; the page shows a monthly plan list loaded by script and structured data hinting from USD 5.99 a month. Not confirmed as Sink hosting. [1](https://s.ee/) |
| enterprise | unknown | not-offered | — | — | — | — | unspecified | none identified. No enterprise edition identified. [1](https://github.com/miantiao-me/Sink/blob/6718f0a5eeaddd9b0347cd18b4ff9f2de48e6fea/README.md) |

## Defensibility assessments

- Zero-server deployment on Cloudflare with built-in analytics and an MCP endpoint, but tied to Cloudflare and aimed at individuals and small teams. [1](https://github.com/miantiao-me/Sink/blob/6718f0a5eeaddd9b0347cd18b4ff9f2de48e6fea/README.md)

## Three product reasons to consider it

1. Near-real-time analytics, device and country routing, passwords, expiry and QR codes with a one-token dashboard. [1](https://github.com/miantiao-me/Sink/blob/6718f0a5eeaddd9b0347cd18b4ff9f2de48e6fea/README.md)
2. Serverless deployment through Cloudflare Workers Git integration with D1 and KV, no VM to patch. [1](https://docs.sink.cool/)
3. JSON import and export and CSV analytics export ease moving links in and out. [1](https://github.com/miantiao-me/Sink/blob/6718f0a5eeaddd9b0347cd18b4ff9f2de48e6fea/README.md)

## Corporate sponsorship

Status: **none-found**. README credits Cloudflare, NuxtHub and design templates, which are acknowledgements, not sponsorship; GitHub Sponsors link for the author. [1](https://github.com/miantiao-me/Sink/blob/6718f0a5eeaddd9b0347cd18b4ff9f2de48e6fea/README.md)


## Self-operation requirements

Mode: **server**. Deployment is by forking the repository and connecting Workers Builds; a single NUXT_SITE_TOKEN secret protects the dashboard and API. Not executed. [1](https://docs.sink.cool/) [2](https://github.com/miantiao-me/Sink/blob/6718f0a5eeaddd9b0347cd18b4ff9f2de48e6fea/README.md)

| Component | Requirement | Alternative group | Applies when | Detail and evidence |
|---|---|---|---|---|
| Cloudflare account (Workers or Pages) | required | — | Hosting | Workers recommended; Pages deprecated. [1](https://docs.sink.cool/) [2](https://github.com/miantiao-me/Sink/blob/6718f0a5eeaddd9b0347cd18b4ff9f2de48e6fea/README.md) |
| Cloudflare D1 | required | — | Authoritative link store | Binding DB. [1](https://docs.sink.cool/) [2](https://github.com/miantiao-me/Sink/blob/6718f0a5eeaddd9b0347cd18b4ff9f2de48e6fea/README.md) |
| Cloudflare Workers KV | required | — | Read cache for redirects | Binding KV. [1](https://docs.sink.cool/) [2](https://github.com/miantiao-me/Sink/blob/6718f0a5eeaddd9b0347cd18b4ff9f2de48e6fea/README.md) |
| Cloudflare Analytics Engine | optional | — | Visit statistics | Recommended; links work without it. Needs an account API token to read. [1](https://docs.sink.cool/) [2](https://github.com/miantiao-me/Sink/blob/6718f0a5eeaddd9b0347cd18b4ff9f2de48e6fea/README.md) |
| Cloudflare R2 | optional | — | Backups and social images | Optional. [1](https://docs.sink.cool/) [2](https://github.com/miantiao-me/Sink/blob/6718f0a5eeaddd9b0347cd18b4ff9f2de48e6fea/README.md) |
| Cloudflare Workers AI | optional | — | Slug and metadata suggestions | Optional. [1](https://docs.sink.cool/) [2](https://github.com/miantiao-me/Sink/blob/6718f0a5eeaddd9b0347cd18b4ff9f2de48e6fea/README.md) |
| Node.js and pnpm | conditional | — | Build and CLI deploy | pnpm build and pnpm deploy:worker through Workers Builds. [1](https://docs.sink.cool/) [2](https://github.com/miantiao-me/Sink/blob/6718f0a5eeaddd9b0347cd18b4ff9f2de48e6fea/README.md) |

Resources: CPU not specified; memory not specified; storage not specified; OS not specified. Serverless; limits come from the Cloudflare plan. [1](https://docs.sink.cool/) [2](https://github.com/miantiao-me/Sink/blob/6718f0a5eeaddd9b0347cd18b4ff9f2de48e6fea/README.md)

## One-click and installer options

Status: **none-found**. Git-integration deployment steps documented; no deploy button or marketplace listing found in the README or Workers guide. [1](https://docs.sink.cool/) [2](https://github.com/miantiao-me/Sink/blob/6718f0a5eeaddd9b0347cd18b4ff9f2de48e6fea/README.md)

Verified one-click/marketplace option: **no**. Unverified options remain unknown in the status above.

One-command installers are labelled separately; manual Docker Compose instructions are not one-click deployment.


[Structured profile](../../research/profiles/sink.json) · [Claim ledger](../../research/profile-claims/sink.jsonl) · [Research steps](../../research/profile-audits/sink.md)
