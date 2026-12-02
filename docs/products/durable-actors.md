# Durable Actors

[Product](https://www.useterse.ai) · Checked 2026-12-02. Unknown means unverified; not-offered means no matching offering established in the reviewed scope. Moats and selection reasons are editorial assessments based on the linked product facts, not proven competitive outcomes.

## Organization

Terse Inc. (dba Terse) (business); ownership: **private**; funding: **unknown**.

Started 2026 (project-started); years active: 0; years in business: not established/applicable. Ages are approximate calendar-year differences as of 2026-12-02.

Terms of Service (last updated 2026-05-14) name the operator Terse Inc. (doing business as Terse). Fondo's launch write-up describes Terse as a YC Fall 2026 startup (co-founders Thomas Elias Karatzas, CEO, and Olivier Simard-Morissette) and names no funding; a second Fondo interview lists the YC F26 batch and no funding either. The GitHub organization TerseAI was created 2025-09-03 and the durable-actors repository 2026-08-30; no incorporation date found, so the year stays the project start. Accelerator participation is not recorded as an investor. [1](https://fondo.com/blog/terse-gives-ai-agents-persistent-state-without-a-shared-database-scramble) [2](https://github.com/TerseAI/durable-actors) [3](https://www.useterse.ai/terms) [4](https://fondo.com/blog/start-thomas-karatzas)

Known equity investors: none listed in the reviewed evidence; this alone does not establish bootstrapping.

## Starting prices

Monthly is the monthly-billed amount; annual is the full annual amount. Annual totals derived from annual-billed monthly rates are identified in notes. Minimum quantities, scope and usage denominators matter. A dash is unavailable or unresolved, not zero.

| Role | Plan | Status | Monthly | Annual total | One-time | Usage rate | Minimum | Scope and evidence |
|---|---|---|---|---|---|---|---|---|
| entry | Open source (self-hosted) | free | USD 0/organization | — | — | — | unspecified | free self-hosted. MIT runtime with a Helm chart; self-hosted use is free. [1](https://github.com/TerseAI/durable-actors) |
| popular | unknown | not-offered | — | — | — | — | unspecified | n/a. No published plans found. [1](https://github.com/TerseAI/durable-actors) |
| business | Terse Cloud | unknown | — | — | — | — | unspecified | vendor cloud. Hosted version exists; Product Hunt shows a Free Options label and no price. [1](https://producthunt.com/products/terse-durable-actors) |
| enterprise | unknown | not-offered | — | — | — | — | unspecified | n/a. No enterprise plan found. [1](https://github.com/TerseAI/durable-actors) |

## Defensibility assessments

- Purpose-built clone of the Durable Objects model for agent coordination: serialised actors with SQLite and WebSockets, typed clients, an observer UI and an open runtime. [1](https://github.com/TerseAI/durable-actors#readme)

## Three product reasons to consider it

1. Actor classes with @Persisted fields and one request at a time per actor. [1](https://github.com/TerseAI/durable-actors#readme)
2. SQLite and a WebSocket server per actor, with idle actors backed up to object storage. [1](https://github.com/TerseAI/durable-actors#readme)
3. Typed client generation for TypeScript and Python, a local dev server and an observer UI package. [1](https://github.com/TerseAI/durable-actors#readme)

## Corporate sponsorship

Status: **business-fallback**. Maintained by Terse, which also operates the hosted version. [1](https://fondo.com/blog/terse-gives-ai-agents-persistent-state-without-a-shared-database-scramble)

- [Terse](https://www.useterse.ai): business-steward. [Evidence](https://github.com/TerseAI/durable-actors).

## Self-operation requirements

Mode: **server**. Local development runs with one command (bunx durable-actors dev). [1](https://github.com/TerseAI/durable-actors/blob/main/docs/self-hosting.md)

| Component | Requirement | Alternative group | Applies when | Detail and evidence |
|---|---|---|---|---|
| Durable Actors controller (Helm chart) on GKE Standard with a gVisor sandbox node pool | required | — | Runtime | Documented platform is Google Cloud. [1](https://github.com/TerseAI/durable-actors/blob/main/docs/self-hosting.md) |
| PostgreSQL | required | — | Database | Controller metadata and migrations. [1](https://github.com/TerseAI/durable-actors/blob/main/docs/self-hosting.md) |
| Standard Google Cloud Storage bucket | required | — | State store | Code, state snapshots and, by default, actor ownership. [1](https://github.com/TerseAI/durable-actors/blob/main/docs/self-hosting.md) |
| Redis | conditional | — | More than one controller replica | TLS and a replicated tier in production. [1](https://github.com/TerseAI/durable-actors/blob/main/docs/self-hosting.md) |

Resources: CPU not specified; memory not specified; storage not specified; OS not specified. Sizing not stated. [1](https://github.com/TerseAI/durable-actors/blob/main/docs/self-hosting.md)

## One-click and installer options

Status: **none-found**. README offers a local dev command and a hosted install CLI; no one-click self-host option. [1](https://fondo.com/blog/terse-gives-ai-agents-persistent-state-without-a-shared-database-scramble)

Verified one-click/marketplace option: **no**. Unverified options remain unknown in the status above.

One-command installers are labelled separately; manual Docker Compose instructions are not one-click deployment.


[Structured profile](../../research/profiles/durable-actors.json) · [Claim ledger](../../research/profile-claims/durable-actors.jsonl) · [Research steps](../../research/profile-audits/durable-actors.md)
