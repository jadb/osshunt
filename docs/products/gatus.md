# Gatus

[Product](https://gatus.io) · Checked 2026-12-02. Unknown means unverified; not-offered means no matching offering established in the reviewed scope. Moats and selection reasons are editorial assessments based on the linked product facts, not proven competitive outcomes.

## Organization

TwiN (Gatus) (individual); ownership: **individual**; funding: **not-applicable**.

Started 2019 (project-started); years active: 7; years in business: not established/applicable. Ages are approximate calendar-year differences as of 2026-12-02.

Created 2019-09-04 under the TwiN GitHub user; README asks for GitHub sponsorship of the maintainer and points to a managed gatus.io. Operator of gatus.io not established. [1](https://github.com/TwiN/gatus/blob/b701b88ba6736584d78221e7e851daf1a1db78b0/LICENSE) [2](https://github.com/TwiN/gatus)

Known equity investors: none listed in the reviewed evidence; this alone does not establish bootstrapping.

## Starting prices

Monthly is the monthly-billed amount; annual is the full annual amount. Annual totals derived from annual-billed monthly rates are identified in notes. Minimum quantities, scope and usage denominators matter. A dash is unavailable or unresolved, not zero.

| Role | Plan | Status | Monthly | Annual total | One-time | Usage rate | Minimum | Scope and evidence |
|---|---|---|---|---|---|---|---|---|
| entry | Self-hosted (Apache-2.0) | free | USD 0/site | — | — | — | unspecified | free self-hosted. Zero license cost; operator pays for hosting. [1](https://github.com/TwiN/gatus/blob/b701b88ba6736584d78221e7e851daf1a1db78b0/LICENSE) |
| popular | Managed gatus.io | unknown | — | — | — | — | unspecified | vendor commercial cloud. README points to a managed solution at gatus.io; its pricing page is JavaScript-rendered and was not read (a 7-day trial is mentioned in the page markup). [1](https://gatus.io/pricing) |
| business | unknown | not-offered | — | — | — | — | unspecified | none identified. No paid edition identified. [1](https://gatus.io) |
| enterprise | unknown | not-offered | — | — | — | — | unspecified | none identified. No enterprise edition identified. [1](https://gatus.io) |

## Defensibility assessments

- Large user base (13,000 stars) and Kubernetes-friendly configuration-as-code with many alert providers. [1](https://github.com/TwiN/gatus)

## Three product reasons to consider it

1. Condition-based health checks (status, latency, certificate expiry, body) over HTTP, TCP, ICMP and DNS. [1](https://github.com/TwiN/gatus/blob/b701b88ba6736584d78221e7e851daf1a1db78b0/README.md)
2. Alert providers for dozens of services including incident.io, PagerDuty and Slack. [1](https://github.com/TwiN/gatus/blob/b701b88ba6736584d78221e7e851daf1a1db78b0/README.md)
3. Announcements section for system-wide incident messages on the status page. [1](https://github.com/TwiN/gatus/blob/b701b88ba6736584d78221e7e851daf1a1db78b0/README.md)

## Corporate sponsorship

Status: **none-found**. Maintainer solicits GitHub sponsors; no corporate sponsor identified. [1](https://github.com/TwiN/gatus/blob/b701b88ba6736584d78221e7e851daf1a1db78b0/README.md)


## Self-operation requirements

Mode: **server**. Configuration is YAML. Not executed. [1](https://github.com/TwiN/gatus/blob/b701b88ba6736584d78221e7e851daf1a1db78b0/README.md)

| Component | Requirement | Alternative group | Applies when | Detail and evidence |
|---|---|---|---|---|
| Docker image ghcr.io/twin/gatus or Go binary | one-of | runtime | Runtime | Single static binary or container. [1](https://github.com/TwiN/gatus/blob/b701b88ba6736584d78221e7e851daf1a1db78b0/README.md) |
| Storage backend (memory, SQLite or PostgreSQL) | optional | — | Persistence | Memory storage loses history on restart; SQLite and PostgreSQL available. [1](https://github.com/TwiN/gatus/blob/b701b88ba6736584d78221e7e851daf1a1db78b0/README.md) |

Resources: CPU not specified; memory not specified; storage not specified; OS not specified. No hardware minimum found. [1](https://github.com/TwiN/gatus/blob/b701b88ba6736584d78221e7e851daf1a1db78b0/README.md)

## One-click and installer options

Status: **offered**. No browser one-click found. [1](https://github.com/TwiN/gatus/blob/b701b88ba6736584d78221e7e851daf1a1db78b0/README.md)

Verified one-click/marketplace option: **no**. Unverified options remain unknown in the status above.

One-command installers are labelled separately; manual Docker Compose instructions are not one-click deployment.

- [docker run ghcr.io/twin/gatus:stable](https://github.com/TwiN/gatus#usage): **one-command**, first-party. Quick-start command in the README. [1](https://github.com/TwiN/gatus#usage)

[Structured profile](../../research/profiles/gatus.json) · [Claim ledger](../../research/profile-claims/gatus.jsonl) · [Research steps](../../research/profile-audits/gatus.md)
