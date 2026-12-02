# Featurevisor

[Product](https://featurevisor.com) · Checked 2026-12-02. Unknown means unverified; not-offered means no matching offering established in the reviewed scope. Moats and selection reasons are editorial assessments based on the linked product facts, not proven competitive outcomes.

## Organization

Fahad Heylaal and Featurevisor contributors (individual); ownership: **individual**; funding: **not-applicable**.

Started 2023 (project-started); years active: 3; years in business: not established/applicable. Ages are approximate calendar-year differences as of 2026-12-02.

README: "Built by @fahad19 and contributors"; MIT copyright Fahad Heylaal. Repository created 2023-03-05 under the featurevisor organization; 24 contributors counted. No sponsors, funding or company found. [1](https://github.com/featurevisor/featurevisor) [2](https://featurevisor.com)

Known equity investors: none listed in the reviewed evidence; this alone does not establish bootstrapping.

## Starting prices

Monthly is the monthly-billed amount; annual is the full annual amount. Annual totals derived from annual-billed monthly rates are identified in notes. Minimum quantities, scope and usage denominators matter. A dash is unavailable or unresolved, not zero.

| Role | Plan | Status | Monthly | Annual total | One-time | Usage rate | Minimum | Scope and evidence |
|---|---|---|---|---|---|---|---|---|
| entry | Self-hosted (MIT) | free | USD 0/organization | — | — | — | unspecified | free self-hosted. Zero license cost; operator pays for CI minutes and CDN or object storage. [1](https://github.com/featurevisor/featurevisor/blob/86930a8f2f24eb3ad45f4ad5201b6537427ac6bf/LICENSE) |
| popular | unknown | not-offered | — | — | — | — | unspecified | n/a. No paid or hosted plan. [1](https://featurevisor.com/docs/) |
| business | unknown | not-offered | — | — | — | — | unspecified | n/a. No paid or hosted plan. [1](https://featurevisor.com/docs/) |
| enterprise | unknown | not-offered | — | — | — | — | unspecified | n/a. No paid or hosted plan; no vendor in the middle. [1](https://featurevisor.com/docs/) |

## Defensibility assessments

- Feature definitions live in the application Git workflow, so review, history and rollback reuse existing pull-request controls and no evaluation service exists to run or secure. [1](https://featurevisor.com/docs/) [2](https://github.com/featurevisor/featurevisor)

## Three product reasons to consider it

1. Declarative YAML for attributes, segments, features, variations, variables and environments, with linting and tests in CI. [1](https://featurevisor.com/docs/)
2. Static datafiles evaluated in memory by SDKs for JavaScript, Go, Python, PHP, Ruby, Java, Kotlin, Swift, Rust, Elixir and OpenFeature. [1](https://featurevisor.com/docs/)
3. No per-seat or per-request cost; there is also no dashboard or hosted service. [1](https://featurevisor.com/docs/)

## Corporate sponsorship

Status: **none-found**. No sponsors, backers or company named on the website or README. [1](https://featurevisor.com) [2](https://github.com/featurevisor/featurevisor)


## Self-operation requirements

Mode: **hybrid**. No server to host: publish static JSON datafiles to a CDN or object store. Not executed. [1](https://featurevisor.com/docs/)

| Component | Requirement | Alternative group | Applies when | Detail and evidence |
|---|---|---|---|---|
| Node.js and the Featurevisor CLI | required | — | Build | CLI lints, tests and builds datafiles; applications need only an SDK. [1](https://featurevisor.com/docs/) |
| Git repository and CI pipeline | required | — | Change workflow | CI builds and uploads datafiles; GitHub Actions is the documented example. [1](https://github.com/featurevisor/featurevisor) |
| CDN or storage to host datafiles | required | — | Delivery | Operator-controlled; applications fetch datafiles from it. [1](https://featurevisor.com/docs/) |

Resources: CPU not specified; memory not specified; storage not specified; OS not specified. No hardware figures; the CLI runs in CI and clients evaluate locally. [1](https://featurevisor.com/docs/)

## One-click and installer options

Status: **offered**. No browser one-click found. [1](https://featurevisor.com/docs/)

Verified one-click/marketplace option: **no**. Unverified options remain unknown in the status above.

One-command installers are labelled separately; manual Docker Compose instructions are not one-click deployment.

- [npx @featurevisor/cli@latest init](https://featurevisor.com/docs/): **one-command**, first-party. Scaffolds a project. [1](https://featurevisor.com/docs/)

[Structured profile](../../research/profiles/featurevisor.json) · [Claim ledger](../../research/profile-claims/featurevisor.jsonl) · [Research steps](../../research/profile-audits/featurevisor.md)
