# Rivet

[Product](https://www.rivet.dev) · Checked 2026-12-02. Unknown means unverified; not-offered means no matching offering established in the reviewed scope. Moats and selection reasons are editorial assessments based on the linked product facts, not proven competitive outcomes.

## Organization

Rivet (rivet-dev) (business); ownership: **private**; funding: **unknown**.

Started 2023 (project-started); years active: 3; years in business: not established/applicable. Ages are approximate calendar-year differences as of 2026-12-02.

Repository created 2023-06-16 (renamed from rivet-gg; rivet.gg redirects to rivet.dev). Company founding and funding not established from a primary source in this run. [1](https://github.com/rivet-dev/rivet) [2](https://www.rivet.dev/pricing)

Known equity investors: none listed in the reviewed evidence; this alone does not establish bootstrapping.

## Starting prices

Monthly is the monthly-billed amount; annual is the full annual amount. Annual totals derived from annual-billed monthly rates are identified in notes. Minimum quantities, scope and usage denominators matter. A dash is unavailable or unresolved, not zero.

| Role | Plan | Status | Monthly | Annual total | One-time | Usage rate | Minimum | Scope and evidence |
|---|---|---|---|---|---|---|---|---|
| entry | Free | free | USD 0/organization | — | — | — | unspecified | vendor cloud. Free Rivet Cloud: 1 control plane node in 1 availability zone, up to 1 Actor Node (R-5 or R-10), community support. [1](https://www.rivet.dev/pricing) |
| popular | unknown | not-offered | — | — | — | — | unspecified | n/a. The pricing page marks no plan as most popular. [1](https://www.rivet.dev/pricing) |
| business | Team | published | USD 156/organization | — | — | — | unspecified | vendor cloud. USD 156 a month control plane: 3 nodes across 3 availability zones, up to 10 Actor Nodes, Slack and email support. Actor Nodes are billed per node per month: R-5 USD 18, R-10 USD 29, R-20 USD 52, R-40 USD 148, R-160 USD 327. Hobby (USD 18, up to 3 Actor Nodes) sits below it. [1](https://www.rivet.dev/pricing) |
| enterprise | Enterprise | published | USD 740/organization | — | — | — | unspecified | vendor cloud. USD 740 a month control plane: 5 nodes across 3 availability zones, up to 50 Actor Nodes, dedicated support. Enterprise Edition (multi-tenancy, access controls, backups) also offered for BYOC and self-hosted; terms not stated. [1](https://www.rivet.dev/pricing) |

## Defensibility assessments

- Rust engine that stores every actor's data in an object store with local NVMe, pairing actor primitives (state, SQLite, WebSockets, scheduling, hibernation) with agent-oriented workflows and sandboxes. [1](https://www.rivet.dev/docs)

## Three product reasons to consider it

1. Actor per agent, user, session or tenant with in-memory state, SQLite, WebSockets and scheduling. [1](https://www.rivet.dev/docs)
2. Hibernates idle actors and wakes them on request; all data lives in an object store. [1](https://www.rivet.dev/docs)
3. Client packages for TypeScript, Rust, Python and Swift in the same repository. [1](https://www.rivet.dev/docs)

## Corporate sponsorship

Status: **business-fallback**. Maintained by the company that sells Rivet Cloud; no separate corporate sponsor identified. [1](https://github.com/rivet-dev/rivet)

- [Rivet](https://www.rivet.dev): business-steward. [Evidence](https://github.com/rivet-dev/rivet).

## Self-operation requirements

Mode: **server**. Docker Compose single instance for trial; Kubernetes, VM and bare metal, Hetzner and AWS ECS guides for production; no database or message bus. [1](https://www.rivet.dev/docs/self-hosting)

| Component | Requirement | Alternative group | Applies when | Detail and evidence |
|---|---|---|---|---|
| rivetdev/engine control plane (3 or more instances for production) | required | — | Runtime | Each instance has its own persistent disk; NVMe recommended. [1](https://www.rivet.dev/docs/self-hosting) |
| Object store: S3, S3-compatible, Google Cloud Storage or Azure Blob Storage | one-of | object-store | Durable storage | One per cluster; holds the durable copy of every actor's data. [1](https://www.rivet.dev/docs/self-hosting) |

Resources: CPU not specified; memory not specified; storage not specified; OS not specified. Hardware minimum not stated beyond local disk per instance. [1](https://www.rivet.dev/docs/self-hosting)

## One-click and installer options

Status: **none-found**. The self-hosting page describes no one-click deployment; Railway and Render run a single instance. [1](https://github.com/rivet-dev/rivet)

Verified one-click/marketplace option: **no**. Unverified options remain unknown in the status above.

One-command installers are labelled separately; manual Docker Compose instructions are not one-click deployment.


[Structured profile](../../research/profiles/rivet.json) · [Claim ledger](../../research/profile-claims/rivet.jsonl) · [Research steps](../../research/profile-audits/rivet.md)
