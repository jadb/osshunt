# Flagr

[Product](https://openflagr.github.io/flagr) · Checked 2026-12-02. Unknown means unverified; not-offered means no matching offering established in the reviewed scope. Moats and selection reasons are editorial assessments based on the linked product facts, not proven competitive outcomes.

## Organization

openflagr community (continuing checkr/flagr) (community); ownership: **community**; funding: **not-applicable**.

Started 2017 (project-started); years active: 9; years in business: not established/applicable. Ages are approximate calendar-year differences as of 2026-12-02.

Repository created 2017-10-03; the README says openflagr/flagr continues development from the original checkr/flagr. No company or sponsor named. [1](https://github.com/openflagr/flagr)

Known equity investors: none listed in the reviewed evidence; this alone does not establish bootstrapping.

## Starting prices

Monthly is the monthly-billed amount; annual is the full annual amount. Annual totals derived from annual-billed monthly rates are identified in notes. Minimum quantities, scope and usage denominators matter. A dash is unavailable or unresolved, not zero.

| Role | Plan | Status | Monthly | Annual total | One-time | Usage rate | Minimum | Scope and evidence |
|---|---|---|---|---|---|---|---|---|
| entry | Self-hosted (Apache-2.0) | free | USD 0/organization | — | — | — | unspecified | free self-hosted. Zero license cost; operator pays for own infrastructure. [1](https://github.com/openflagr/flagr/blob/5d4ff8bfce5f28fdbbea72fe35f86441a0706791/LICENSE) |
| popular | unknown | not-offered | — | — | — | — | unspecified | n/a. No paid or hosted plan; a demo instance only. [1](https://github.com/openflagr/flagr) |
| business | unknown | not-offered | — | — | — | — | unspecified | n/a. No paid or hosted plan. [1](https://github.com/openflagr/flagr) |
| enterprise | unknown | not-offered | — | — | — | — | unspecified | n/a. No enterprise edition. [1](https://github.com/openflagr/flagr) |

## Defensibility assessments

- Small self-contained Go service with its own UI and evaluation API, easy to run beside existing databases. [1](https://github.com/openflagr/flagr)

## Three product reasons to consider it

1. Evaluation API returns a variant and optional JSON attachment for an entity and context. [1](https://github.com/openflagr/flagr)
2. Audience targeting, sticky experiment assignment and dynamic config without redeploying. [1](https://github.com/openflagr/flagr)
3. Official Docker image and SQLite, MySQL or PostgreSQL storage. [1](https://github.com/openflagr/flagr)

## Corporate sponsorship

Status: **none-found**. Community project; no corporate sponsor identified. [1](https://github.com/openflagr/flagr)


## Self-operation requirements

Mode: **server**. Single container; not executed. [1](https://github.com/openflagr/flagr)

| Component | Requirement | Alternative group | Applies when | Detail and evidence |
|---|---|---|---|---|
| Flagr server (Docker image or binary) | required | — | Runtime | Official image on ghcr.io. [1](https://github.com/openflagr/flagr) |
| SQLite, MySQL or PostgreSQL | one-of | database | Storage | JSON file (GitOps) mode also documented. [1](https://github.com/openflagr/flagr) |

Resources: CPU not specified; memory not specified; storage not specified; OS not specified. No hardware minimum found. [1](https://github.com/openflagr/flagr)

## One-click and installer options

Status: **offered**. No browser one-click found. [1](https://github.com/openflagr/flagr)

Verified one-click/marketplace option: **no**. Unverified options remain unknown in the status above.

One-command installers are labelled separately; manual Docker Compose instructions are not one-click deployment.

- [docker run ghcr.io/openflagr/flagr](https://github.com/openflagr/flagr): **one-command**, first-party. README quick start serves the UI on port 18000. [1](https://github.com/openflagr/flagr)

[Structured profile](../../research/profiles/flagr.json) · [Claim ledger](../../research/profile-claims/flagr.jsonl) · [Research steps](../../research/profile-audits/flagr.md)
