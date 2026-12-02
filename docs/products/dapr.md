# Dapr

[Product](https://dapr.io) · Checked 2026-12-02. Unknown means unverified; not-offered means no matching offering established in the reviewed scope. Moats and selection reasons are editorial assessments based on the linked product facts, not proven competitive outcomes.

## Organization

Dapr project (CNCF) (foundation); ownership: **community**; funding: **not-applicable**.

Started 2019 (project-started); years active: 7; years in business: not established/applicable. Ages are approximate calendar-year differences as of 2026-12-02.

Repository created 2019-06-19. CNCF maturity level not verified in this run. [1](https://github.com/dapr/dapr)

Known equity investors: none listed in the reviewed evidence; this alone does not establish bootstrapping.

## Starting prices

Monthly is the monthly-billed amount; annual is the full annual amount. Annual totals derived from annual-billed monthly rates are identified in notes. Minimum quantities, scope and usage denominators matter. A dash is unavailable or unresolved, not zero.

| Role | Plan | Status | Monthly | Annual total | One-time | Usage rate | Minimum | Scope and evidence |
|---|---|---|---|---|---|---|---|---|
| entry | Open source | free | USD 0/organization | — | — | — | unspecified | free self-hosted. Apache-2.0 runtime, free to self-host. [1](https://github.com/dapr/dapr) |
| popular | unknown | not-offered | — | — | — | — | unspecified | n/a. No paid plans for the project. [1](https://github.com/dapr/dapr) |
| business | unknown | not-offered | — | — | — | — | unspecified | n/a. No paid plans for the project. [1](https://github.com/dapr/dapr) |
| enterprise | unknown | not-offered | — | — | — | — | unspecified | n/a. No paid plans for the project. [1](https://github.com/dapr/dapr) |

## Defensibility assessments

- Language-neutral sidecar with pluggable state stores, pub/sub and workflows plus a virtual actor model, backed by a large contributor base. [1](https://docs.dapr.io/developing-applications/building-blocks/actors/actors-overview/)

## Three product reasons to consider it

1. Virtual actors with turn-based access, timers and persisted reminders. [1](https://docs.dapr.io/developing-applications/building-blocks/actors/actors-overview/)
2. Pluggable transactional state stores instead of embedded storage. [1](https://docs.dapr.io/developing-applications/building-blocks/actors/actors-overview/)
3. Also provides pub/sub, workflow and other building blocks next to actors, with SDKs in several languages. [1](https://docs.dapr.io/developing-applications/building-blocks/actors/actors-overview/)

## Corporate sponsorship

Status: **none-found**. No corporate sponsor identified from the repository pages read; the project is community-governed. [1](https://github.com/dapr/dapr)


## Self-operation requirements

Mode: **hybrid**. Hosting details beyond the actor page not read. [1](https://docs.dapr.io/)

| Component | Requirement | Alternative group | Applies when | Detail and evidence |
|---|---|---|---|---|
| Dapr sidecar and placement service | required | — | Runtime | Actors use the placement service. [1](https://docs.dapr.io/) |
| Transactional state store with actorStateStore=true | required | — | State store | One store for all actors. [1](https://docs.dapr.io/developing-applications/building-blocks/actors/actors-overview/) |

Resources: CPU not specified; memory not specified; storage not specified; OS not specified. No hardware minimum recorded. [1](https://docs.dapr.io/)

## One-click and installer options

Status: **none-found**. No verified one-click option recorded. [1](https://github.com/dapr/dapr)

Verified one-click/marketplace option: **no**. Unverified options remain unknown in the status above.

One-command installers are labelled separately; manual Docker Compose instructions are not one-click deployment.


[Structured profile](../../research/profiles/dapr.json) · [Claim ledger](../../research/profile-claims/dapr.jsonl) · [Research steps](../../research/profile-audits/dapr.md)
