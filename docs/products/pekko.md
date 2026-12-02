# Apache Pekko

[Product](https://pekko.apache.org) · Checked 2026-12-02. Unknown means unverified; not-offered means no matching offering established in the reviewed scope. Moats and selection reasons are editorial assessments based on the linked product facts, not proven competitive outcomes.

## Organization

Apache Software Foundation (Apache Pekko) (foundation); ownership: **nonprofit**; funding: **not-applicable**.

Started 2022 (project-started); years active: 4; years in business: not established/applicable. Ages are approximate calendar-year differences as of 2026-12-02.

Repository created 2022-10-31 as a fork of Akka 2.6 (before Akka's move to the Business Source License). [1](https://github.com/apache/pekko) [2](https://pekko.apache.org)

Known equity investors: none listed in the reviewed evidence; this alone does not establish bootstrapping.

## Starting prices

Monthly is the monthly-billed amount; annual is the full annual amount. Annual totals derived from annual-billed monthly rates are identified in notes. Minimum quantities, scope and usage denominators matter. A dash is unavailable or unresolved, not zero.

| Role | Plan | Status | Monthly | Annual total | One-time | Usage rate | Minimum | Scope and evidence |
|---|---|---|---|---|---|---|---|---|
| entry | Open source | free | USD 0/organization | — | — | — | unspecified | free self-hosted. Apache-2.0 library, free to use. [1](https://pekko.apache.org) |
| popular | unknown | not-offered | — | — | — | — | unspecified | n/a. No paid plans. [1](https://pekko.apache.org) |
| business | unknown | not-offered | — | — | — | — | unspecified | n/a. No paid plans. [1](https://pekko.apache.org) |
| enterprise | unknown | not-offered | — | — | — | — | unspecified | n/a. No paid plans. [1](https://pekko.apache.org) |

## Defensibility assessments

- Apache-governed continuation of the Akka 2.6 actor toolkit, with typed actors, cluster sharding and event sourcing and a documented migration path from Akka. [1](https://pekko.apache.org/docs/pekko/current/typed/cluster-sharding.html)

## Three product reasons to consider it

1. Cluster sharding with one entity per id and passivation of idle entities. [1](https://pekko.apache.org/docs/pekko/current/typed/cluster-sharding.html)
2. Persistence plugins for event-sourced state. [1](https://pekko.apache.org/docs/pekko/current/typed/cluster-sharding.html)
3. Documented migration from Akka to Pekko. [1](https://pekko.apache.org/docs/pekko/current/typed/cluster-sharding.html)

## Corporate sponsorship

Status: **none-found**. Foundation-governed; no corporate sponsor identified from the pages read. [1](https://github.com/apache/pekko)


## Self-operation requirements

Mode: **library**. Library; no standalone server. [1](https://pekko.apache.org)

| Component | Requirement | Alternative group | Applies when | Detail and evidence |
|---|---|---|---|---|
| JVM application using Pekko cluster sharding | required | — | Runtime | Library added as dependencies. [1](https://pekko.apache.org) |
| Persistence journal and snapshot store (plugin) | optional | — | State store | Needed only for persistent entities. [1](https://pekko.apache.org) |

Resources: CPU not specified; memory not specified; storage not specified; OS not specified. No hardware minimum recorded. [1](https://pekko.apache.org)

## One-click and installer options

Status: **not-applicable**. Library, not a server product. [1](https://github.com/apache/pekko)

Verified one-click/marketplace option: **no**. Unverified options remain unknown in the status above.

One-command installers are labelled separately; manual Docker Compose instructions are not one-click deployment.


[Structured profile](../../research/profiles/pekko.json) · [Claim ledger](../../research/profile-claims/pekko.jsonl) · [Research steps](../../research/profile-audits/pekko.md)
