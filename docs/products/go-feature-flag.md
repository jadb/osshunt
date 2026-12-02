# GO Feature Flag

[Product](https://gofeatureflag.org) · Checked 2026-12-02. Unknown means unverified; not-offered means no matching offering established in the reviewed scope. Moats and selection reasons are editorial assessments based on the linked product facts, not proven competitive outcomes.

## Organization

Thomas Poignant (GO Feature Flag) (individual); ownership: **individual**; funding: **not-applicable**.

Started 2020 (project-started); years active: 6; years in business: not established/applicable. Ages are approximate calendar-year differences as of 2026-12-02.

Repository created 2020-12-11 under the thomaspoignant user account; copyright Thomas Poignant. The README lists GitHub sponsors including Swisscom and Cybozu; no funding or company. [1](https://github.com/thomaspoignant/go-feature-flag) [2](https://gofeatureflag.org/)

Known equity investors: none listed in the reviewed evidence; this alone does not establish bootstrapping.

## Starting prices

Monthly is the monthly-billed amount; annual is the full annual amount. Annual totals derived from annual-billed monthly rates are identified in notes. Minimum quantities, scope and usage denominators matter. A dash is unavailable or unresolved, not zero.

| Role | Plan | Status | Monthly | Annual total | One-time | Usage rate | Minimum | Scope and evidence |
|---|---|---|---|---|---|---|---|---|
| entry | Self-hosted (MIT) | free | USD 0/organization | — | — | — | unspecified | free self-hosted. Zero license cost; operator pays for own infrastructure. [1](https://github.com/thomaspoignant/go-feature-flag/blob/a5573ce4468075a362505fd21df0c56ec41042ee/LICENSE) |
| popular | unknown | not-offered | — | — | — | — | unspecified | n/a. No paid or hosted plan found. [1](https://github.com/thomaspoignant/go-feature-flag) |
| business | unknown | not-offered | — | — | — | — | unspecified | n/a. No paid or hosted plan found. [1](https://github.com/thomaspoignant/go-feature-flag) |
| enterprise | unknown | not-offered | — | — | — | — | unspecified | n/a. No enterprise edition or paid support tier in the README. [1](https://github.com/thomaspoignant/go-feature-flag) |

## Defensibility assessments

- OpenFeature-native design with no database: flag files in familiar stores plus one relay proxy. [1](https://gofeatureflag.org/)

## Three product reasons to consider it

1. Flags in a file retrieved from S3, Google Cloud, GitHub or Kubernetes. [1](https://gofeatureflag.org/)
2. Relay proxy exposes an HTTP evaluation API and OpenFeature providers cover many languages. [1](https://github.com/thomaspoignant/go-feature-flag)
3. A web editor builds the flag file. [1](https://github.com/thomaspoignant/go-feature-flag)

## Corporate sponsorship

Status: **identified**. README sponsor list names Swisscom and Cybozu; the logos of production users on the site are not recorded as sponsorship. [1](https://github.com/thomaspoignant/go-feature-flag) [2](https://gofeatureflag.org/)

- [Swisscom](https://www.swisscom.com): corporate-sponsor. [Evidence](https://github.com/thomaspoignant/go-feature-flag).
- [Cybozu](https://www.cybozu.com): corporate-sponsor. [Evidence](https://github.com/thomaspoignant/go-feature-flag).

## Self-operation requirements

Mode: **server**. Relay proxy plus a flag file source; not executed. [1](https://github.com/thomaspoignant/go-feature-flag)

| Component | Requirement | Alternative group | Applies when | Detail and evidence |
|---|---|---|---|---|
| GO Feature Flag relay proxy | required | — | Central evaluation API | Self-hosted service; libraries can also evaluate in process. [1](https://github.com/thomaspoignant/go-feature-flag) |
| Flag file source (S3, GCS, GitHub, Kubernetes, HTTP or file) | required | — | Flag definitions | The site says no database is operated. [1](https://gofeatureflag.org/) |

Resources: CPU not specified; memory not specified; storage not specified; OS not specified. No hardware minimum found. [1](https://gofeatureflag.org/)

## One-click and installer options

Status: **none-found**. No one-click or marketplace install verified. [1](https://github.com/thomaspoignant/go-feature-flag)

Verified one-click/marketplace option: **no**. Unverified options remain unknown in the status above.

One-command installers are labelled separately; manual Docker Compose instructions are not one-click deployment.


[Structured profile](../../research/profiles/go-feature-flag.json) · [Claim ledger](../../research/profile-claims/go-feature-flag.jsonl) · [Research steps](../../research/profile-audits/go-feature-flag.md)
