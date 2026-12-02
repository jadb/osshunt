# flagd

[Product](https://flagd.dev) · Checked 2026-12-02. Unknown means unverified; not-offered means no matching offering established in the reviewed scope. Moats and selection reasons are editorial assessments based on the linked product facts, not proven competitive outcomes.

## Organization

OpenFeature project (CNCF) (foundation); ownership: **community**; funding: **not-applicable**.

Started 2022 (project-started); years active: 4; years in business: not established/applicable. Ages are approximate calendar-year differences as of 2026-12-02.

flagd is part of the OpenFeature project, accepted into the CNCF sandbox in June 2022 and moved to incubating in December 2023 (announced 2023-12-19). The flagd repository was created 2022-05-26. Backers of the OpenFeature spec include commercial flag vendors. [1](https://www.cncf.io/blog/2023/12/19/openfeature-becomes-a-cncf-incubating-project/) [2](https://github.com/open-feature/flagd)

Known equity investors: none listed in the reviewed evidence; this alone does not establish bootstrapping.

## Starting prices

Monthly is the monthly-billed amount; annual is the full annual amount. Annual totals derived from annual-billed monthly rates are identified in notes. Minimum quantities, scope and usage denominators matter. A dash is unavailable or unresolved, not zero.

| Role | Plan | Status | Monthly | Annual total | One-time | Usage rate | Minimum | Scope and evidence |
|---|---|---|---|---|---|---|---|---|
| entry | Self-hosted (Apache-2.0) | free | USD 0/organization | — | — | — | unspecified | free self-hosted. Zero license cost; operator pays for own infrastructure. [1](https://github.com/open-feature/flagd/blob/8d3680093e2a0184f5f47ceeed7ee88c2392c951/LICENSE) |
| popular | unknown | not-offered | — | — | — | — | unspecified | n/a. No paid or hosted plan found. [1](https://flagd.dev/) |
| business | unknown | not-offered | — | — | — | — | unspecified | n/a. No paid or hosted plan found. [1](https://flagd.dev/) |
| enterprise | unknown | not-offered | — | — | — | — | unspecified | n/a. No enterprise edition found. [1](https://flagd.dev/) |

## Defensibility assessments

- Vendor-neutral backend for the OpenFeature API: applications written to OpenFeature can switch between flagd and commercial providers without code change. [1](https://flagd.dev/) [2](https://www.cncf.io/blog/2023/12/19/openfeature-becomes-a-cncf-incubating-project/)

## Three product reasons to consider it

1. Evaluation engine with targeting on context and a fractional rollout operator. [1](https://flagd.dev/concepts/feature-flagging/)
2. Reads flags from files, HTTP, Kubernetes custom resources or gRPC and watches for changes. [1](https://flagd.dev/concepts/feature-flagging/)
3. No UI, management console or persistence layer. [1](https://flagd.dev/)

## Corporate sponsorship

Status: **none-found**. CNCF-hosted OpenFeature project; foundation hosting is not recorded as a corporate sponsor and no flagd-specific sponsor was found. [1](https://www.cncf.io/blog/2023/12/19/openfeature-becomes-a-cncf-incubating-project/)


## Self-operation requirements

Mode: **hybrid**. Single binary or container; not executed. [1](https://flagd.dev/)

| Component | Requirement | Alternative group | Applies when | Detail and evidence |
|---|---|---|---|---|
| flagd binary or container | required | — | Evaluation daemon | Runs as sidecar, central service or in process. [1](https://flagd.dev/) |
| Flag source (file, HTTP, Kubernetes resource or gRPC) | required | — | Flag definitions | Operator supplies and edits definitions. [1](https://flagd.dev/concepts/feature-flagging/) |

Resources: CPU not specified; memory not specified; storage not specified; OS not specified. No hardware minimum found. [1](https://flagd.dev/)

## One-click and installer options

Status: **none-found**. No one-click install found. [1](https://flagd.dev/)

Verified one-click/marketplace option: **no**. Unverified options remain unknown in the status above.

One-command installers are labelled separately; manual Docker Compose instructions are not one-click deployment.


[Structured profile](../../research/profiles/flagd.json) · [Claim ledger](../../research/profile-claims/flagd.jsonl) · [Research steps](../../research/profile-audits/flagd.md)
