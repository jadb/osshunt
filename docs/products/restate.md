# Restate

[Product](https://restate.dev) · Checked 2026-12-02. Unknown means unverified; not-offered means no matching offering established in the reviewed scope. Moats and selection reasons are editorial assessments based on the linked product facts, not proven competitive outcomes.

## Organization

Restate Software, Inc. / Restate GmbH (business); ownership: **private**; funding: **unknown**.

Started 2023 (project-started); years active: 3; years in business: not established/applicable. Ages are approximate calendar-year differences as of 2026-12-02.

Repository created 2023-01-04; license header reads (c) 2023-2026 Restate Software, Inc., Restate GmbH. Funding not established in this run. [1](https://github.com/restatedev/restate/blob/main/LICENSE) [2](https://www.restate.dev/pricing)

Known equity investors: none listed in the reviewed evidence; this alone does not establish bootstrapping.

## Starting prices

Monthly is the monthly-billed amount; annual is the full annual amount. Annual totals derived from annual-billed monthly rates are identified in notes. Minimum quantities, scope and usage denominators matter. A dash is unavailable or unresolved, not zero.

| Role | Plan | Status | Monthly | Annual total | One-time | Usage rate | Minimum | Scope and evidence |
|---|---|---|---|---|---|---|---|---|
| entry | Free (Restate Cloud) | free | USD 0/organization | — | — | — | unspecified | vendor cloud. 100,000 durable actions a month, community support, no credit card. A durable action is one started 64 KiB of payload for steps, RPC or state. [1](https://www.restate.dev/pricing) |
| popular | unknown | not-offered | — | — | — | — | unspecified | n/a. No plan marked most popular; named tiers and prices not shown. [1](https://www.restate.dev/pricing) |
| business | Higher usage tiers | quote | — | — | — | — | unspecified | vendor cloud. Each plan includes a monthly allotment of actions, overage billed per million with volume discounts; amounts not published on the page. [1](https://www.restate.dev/pricing) |
| enterprise | Enterprise and BYOC | quote | — | — | — | — | unspecified | vendor cloud. Custom pricing; BYOC runs Restate's managed service in your cloud account. [1](https://www.restate.dev/pricing) |

## Defensibility assessments

- Durable execution engine with single-writer Virtual Objects, workflows and durable promises across several SDK languages, run as one server binary. [1](https://docs.restate.dev/foundations/services)

## Three product reasons to consider it

1. Virtual Objects: keyed entities with durable K/V state and one writer at a time. [1](https://docs.restate.dev/foundations/services)
2. Durable execution: handlers survive crashes and resume without custom retry code. [1](https://docs.restate.dev/foundations/services)
3. SDKs in several languages register services with the server over HTTP or gRPC. [1](https://docs.restate.dev/foundations/services)

## Corporate sponsorship

Status: **business-fallback**. Maintained by the company that sells Restate Cloud. [1](https://github.com/restatedev/restate/blob/main/LICENSE)

- [Restate](https://restate.dev): business-steward. [Evidence](https://github.com/restatedev/restate).

## Self-operation requirements

Mode: **server**. Operational detail (clustering, snapshots) not read in this run. [1](https://restate.dev)

| Component | Requirement | Alternative group | Applies when | Detail and evidence |
|---|---|---|---|---|
| Restate server (single binary or container) | required | — | Runtime | Embedded storage; service deployments register over HTTP or gRPC. [1](https://restate.dev) |

Resources: CPU not specified; memory not specified; storage not specified; OS not specified. No hardware minimum recorded. [1](https://restate.dev)

## One-click and installer options

Status: **none-found**. No verified one-click option recorded. [1](https://github.com/restatedev/restate/blob/main/LICENSE)

Verified one-click/marketplace option: **no**. Unverified options remain unknown in the status above.

One-command installers are labelled separately; manual Docker Compose instructions are not one-click deployment.


[Structured profile](../../research/profiles/restate.json) · [Claim ledger](../../research/profile-claims/restate.jsonl) · [Research steps](../../research/profile-audits/restate.md)
