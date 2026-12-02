# Kener

[Product](https://kener.ing) · Checked 2026-12-02. Unknown means unverified; not-offered means no matching offering established in the reviewed scope. Moats and selection reasons are editorial assessments based on the linked product facts, not proven competitive outcomes.

## Organization

Raj Nandan Sharma (Kener) (individual); ownership: **individual**; funding: **not-applicable**.

Started 2023 (project-started); years active: 3; years in business: not established/applicable. Ages are approximate calendar-year differences as of 2026-12-02.

Docs state Kener is built and maintained by Rajnandan1; repository created 2023-12-01; license copyright 2026 Raj Nandan Sharma. No company or funding found. [1](https://github.com/rajnandan1/kener/blob/fee20513d9cda011c91b3d20521fdda646465adf/LICENSE) [2](https://kener.ing/docs/v4/getting-started/introduction)

Known equity investors: none listed in the reviewed evidence; this alone does not establish bootstrapping.

## Starting prices

Monthly is the monthly-billed amount; annual is the full annual amount. Annual totals derived from annual-billed monthly rates are identified in notes. Minimum quantities, scope and usage denominators matter. A dash is unavailable or unresolved, not zero.

| Role | Plan | Status | Monthly | Annual total | One-time | Usage rate | Minimum | Scope and evidence |
|---|---|---|---|---|---|---|---|---|
| entry | Self-hosted (MIT) | free | USD 0/site | — | — | — | unspecified | free self-hosted. Zero license cost; operator pays for hosting and Redis. [1](https://github.com/rajnandan1/kener/blob/fee20513d9cda011c91b3d20521fdda646465adf/LICENSE) |
| popular | unknown | not-offered | — | — | — | — | unspecified | none identified. No paid edition identified. [1](https://kener.ing/docs/v4/getting-started/introduction) |
| business | unknown | not-offered | — | — | — | — | unspecified | none identified. No paid edition identified. [1](https://kener.ing/docs/v4/getting-started/introduction) |
| enterprise | unknown | not-offered | — | — | — | — | unspecified | none identified. No paid support or enterprise edition identified. [1](https://kener.ing/docs/v4/getting-started/introduction) |

## Defensibility assessments

- Modern SvelteKit UI with built-in subscriptions, OpenID Connect and multi-language support from a single maintainer, with fast release cadence (v4 line). [1](https://github.com/rajnandan1/kener)

## Three product reasons to consider it

1. Monitors, incidents, maintenances, user subscriptions and RSS feed in core concepts. [1](https://kener.ing/docs/v4/getting-started/introduction)
2. OpenID Connect user management and internationalization. [1](https://kener.ing/docs/v4/getting-started/introduction)
3. Deploy buttons for several platforms in the README. [1](https://github.com/rajnandan1/kener/blob/fee20513d9cda011c91b3d20521fdda646465adf/README.md)

## Corporate sponsorship

Status: **none-found**. Single maintainer; docs ask for stars or sponsorship; no corporate sponsor identified. [1](https://kener.ing/docs/v4/getting-started/introduction)


## Self-operation requirements

Mode: **server**. Strong KENER_SECRET_KEY and ORIGIN must be set before first start. Not executed. [1](https://kener.ing/docs/v4/getting-started/quick-start)

| Component | Requirement | Alternative group | Applies when | Detail and evidence |
|---|---|---|---|---|
| Docker or Node.js | one-of | runtime | Runtime | Docker Compose recommended. [1](https://kener.ing/docs/v4/getting-started/quick-start) |
| Redis | required | — | Caching | Docs state Kener uses Redis for caching; the Compose file includes it. [1](https://kener.ing/docs/v4/getting-started/quick-start) |
| Relational database (see Database Setup) | required | — | Persistence | Setup documented separately. [1](https://kener.ing/docs/v4/getting-started/introduction) |

Resources: CPU not specified; memory not specified; storage not specified; OS not specified. No hardware minimum found. [1](https://kener.ing/docs/v4/getting-started/quick-start)

## One-click and installer options

Status: **offered**. Several README deploy buttons. [1](https://github.com/rajnandan1/kener/blob/fee20513d9cda011c91b3d20521fdda646465adf/README.md)

Verified one-click/marketplace option: **yes**. Unverified options remain unknown in the status above.

One-command installers are labelled separately; manual Docker Compose instructions are not one-click deployment.

- [Deploy to Render](https://render.com/deploy?repo=https%3A%2F%2Fgithub.com%2Frajnandan1%2Fkener): **one-click**, officially-linked-third-party. Linked from the README; also Railway, Zeabur, Elestio buttons. [1](https://render.com/deploy?repo=https%3A%2F%2Fgithub.com%2Frajnandan1%2Fkener)
- [docker compose up -d](https://kener.ing/docs/v4/getting-started/quick-start): **one-command**, first-party. Compose file with Redis. [1](https://kener.ing/docs/v4/getting-started/quick-start)

[Structured profile](../../research/profiles/kener.json) · [Claim ledger](../../research/profile-claims/kener.jsonl) · [Research steps](../../research/profile-audits/kener.md)
