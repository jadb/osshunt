# Flipt

[Product](https://www.flipt.io) · Checked 2026-12-02. Unknown means unverified; not-offered means no matching offering established in the reviewed scope. Moats and selection reasons are editorial assessments based on the linked product facts, not proven competitive outcomes.

## Organization

Flipt Software, Inc. (business); ownership: **private**; funding: **unknown**.

Started 2016 (project-started); years active: 10; years in business: not established/applicable. Ages are approximate calendar-year differences as of 2026-12-02.

The LICENSE notice reads Copyright 2025 Flipt Software, Inc.; the repository was created 2016-11-05. Funding and investors were not found in public sources read. [1](https://github.com/flipt-io/flipt)

Known equity investors: none listed in the reviewed evidence; this alone does not establish bootstrapping.

## Starting prices

Monthly is the monthly-billed amount; annual is the full annual amount. Annual totals derived from annual-billed monthly rates are identified in notes. Minimum quantities, scope and usage denominators matter. A dash is unavailable or unresolved, not zero.

| Role | Plan | Status | Monthly | Annual total | One-time | Usage rate | Minimum | Scope and evidence |
|---|---|---|---|---|---|---|---|---|
| entry | Open Source (FCL) | free | USD 0/organization | — | — | — | unspecified | free self-hosted. Forever free for internal use; competing use is excluded by the license. [1](https://www.flipt.io/pricing) |
| popular | Pro | published | USD 200/organization | — | — | — | unspecified | vendor commercial license. USD 200 a month, up to 10 instances, no per-seat fees, 14-day trial, annual toggle saves 20 percent (price not shown), email support within 24 hours. [1](https://www.flipt.io/pricing) |
| business | unknown | not-offered | — | — | — | — | unspecified | n/a. No tier between Pro and Enterprise. [1](https://www.flipt.io/pricing) |
| enterprise | Enterprise | quote | — | — | — | — | unspecified | vendor commercial license. Custom: unlimited instances, distribution rights for customer and air-gapped installs, annual contracts and invoicing. [1](https://www.flipt.io/pricing) |

## Defensibility assessments

- Git-native flag storage with the flags living in a repository you control, and a source-available license that protects the vendor from resale. [1](https://github.com/flipt-io/flipt) [2](https://www.flipt.io/pricing)

## Three product reasons to consider it

1. Boolean and variant flags with segments, ordered rules and rollouts. [1](https://docs.flipt.io/v2/concepts)
2. Environments and namespaces configured through files. [1](https://docs.flipt.io/v2/concepts)
3. Flat monthly Pro price with no per-seat fee. [1](https://www.flipt.io/pricing)

## Corporate sponsorship

Status: **business-fallback**. Maintained by the company that sells Flipt Pro and Enterprise; the README sponsor section is empty. [1](https://github.com/flipt-io/flipt)

- [Flipt](https://www.flipt.io): business-steward. [Evidence](https://github.com/flipt-io/flipt).

## Self-operation requirements

Mode: **server**. Single binary or container; not executed. [1](https://github.com/flipt-io/flipt)

| Component | Requirement | Alternative group | Applies when | Detail and evidence |
|---|---|---|---|---|
| Flipt server (binary or Docker image) | required | — | Runtime | Single server; v2 keeps state in Git or the filesystem. [1](https://github.com/flipt-io/flipt) |
| Git repository or local filesystem | required | — | Flag storage | Flag configuration is files in a Git-backed store. [1](https://docs.flipt.io/v2/concepts) |

Resources: CPU not specified; memory not specified; storage not specified; OS not specified. No hardware minimum found. [1](https://github.com/flipt-io/flipt)

## One-click and installer options

Status: **offered**. No browser one-click found. [1](https://github.com/flipt-io/flipt)

Verified one-click/marketplace option: **no**. Unverified options remain unknown in the status above.

One-command installers are labelled separately; manual Docker Compose instructions are not one-click deployment.

- [curl -fsSL https://get.flipt.io/v2 | sh](https://github.com/flipt-io/flipt): **one-command**, first-party. Install script; a docker run command is also given. [1](https://github.com/flipt-io/flipt)

[Structured profile](../../research/profiles/flipt.json) · [Claim ledger](../../research/profile-claims/flipt.jsonl) · [Research steps](../../research/profile-audits/flipt.md)
