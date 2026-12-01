# Shlink

[Product](https://getshlink.org) · Checked 2026-11-30. Unknown means unverified; not-offered means no matching offering established in the reviewed scope. Moats and selection reasons are editorial assessments based on the linked product facts, not proven competitive outcomes.

## Organization

Alejandro Celaya (Shlink) (individual); ownership: **individual**; funding: **not-applicable**.

Started 2016 (project-started); years active: 10; years in business: not established/applicable. Ages are approximate calendar-year differences as of 2026-11-30.

LICENSE copyright 2016-2026 Alejandro Celaya; repository created 2016-04-08 under the shlinkio organization. Website footer credits the same maintainer and links a donation page. No company, investors or funding found. [1](https://github.com/shlinkio/shlink/blob/80599b89ff9b4ae0f9d19e849e6b747a94dde99c/LICENSE) [2](https://getshlink.org/)

Known equity investors: none listed in the reviewed evidence; this alone does not establish bootstrapping.

## Starting prices

Monthly is the monthly-billed amount; annual is the full annual amount. Annual totals derived from annual-billed monthly rates are identified in notes. Minimum quantities, scope and usage denominators matter. A dash is unavailable or unresolved, not zero.

| Role | Plan | Status | Monthly | Annual total | One-time | Usage rate | Minimum | Scope and evidence |
|---|---|---|---|---|---|---|---|---|
| entry | Self-hosted (MIT) | free | USD 0/site | — | — | — | unspecified | free self-hosted. Software license cost is zero; operator pays for hosting, database and optional GeoLite2 account. [1](https://github.com/shlinkio/shlink/blob/80599b89ff9b4ae0f9d19e849e6b747a94dde99c/LICENSE) |
| popular | unknown | not-offered | — | — | — | — | unspecified | none identified. No hosted or paid edition identified. [1](https://getshlink.org/) |
| business | unknown | not-offered | — | — | — | — | unspecified | none identified. No paid edition identified. [1](https://getshlink.org/) |
| enterprise | unknown | not-offered | — | — | — | — | unspecified | none identified. No paid support or enterprise edition identified. [1](https://getshlink.org/) |

## Defensibility assessments

- Mature project (since 2016) with a full ecosystem of MIT clients and SDKs (web client, dashboard, PHP, Python and JS SDKs, importers) under one organization. [1](https://github.com/shlinkio) [2](https://github.com/shlinkio/shlink/blob/80599b89ff9b4ae0f9d19e849e6b747a94dde99c/CHANGELOG.md)

## Three product reasons to consider it

1. API-first design with API keys and role-limited access, plus separate web client and dashboard UIs and official SDKs. [1](https://getshlink.org/documentation/api-docs/) [2](https://github.com/shlinkio/shlink-dashboard/blob/main/README.md)
2. Importers for Bitly, YOURLS, Kutt and CSV reduce migration work, including visits where the source exposes them. [1](https://github.com/shlinkio/shlink-importer/blob/main/README.md)
3. Release cadence of roughly monthly patch versions in 2026 (5.1.x) and wide database support, including SQLite, MySQL, MariaDB, PostgreSQL and SQL Server. [1](https://github.com/shlinkio/shlink/blob/80599b89ff9b4ae0f9d19e849e6b747a94dde99c/CHANGELOG.md) [2](https://getshlink.org/documentation/install-docker-image/)

## Corporate sponsorship

Status: **none-found**. Website offers a donation link and names the maintainer; no corporate sponsor identified in reviewed pages. [1](https://getshlink.org/) [2](https://github.com/shlinkio/shlink/blob/80599b89ff9b4ae0f9d19e849e6b747a94dde99c/README.md)


## Self-operation requirements

Mode: **server**. Docker is the documented simplest route; dist zip with the shlink-installer is the alternative. Not executed. [1](https://getshlink.org/documentation/install-docker-image/) [2](https://github.com/shlinkio/shlink/blob/80599b89ff9b4ae0f9d19e849e6b747a94dde99c/README.md)

| Component | Requirement | Alternative group | Applies when | Detail and evidence |
|---|---|---|---|---|
| Official Docker image shlinkio/shlink or PHP 8.4/8.5 with required extensions | one-of | runtime | Runtime | Docker image includes all dependencies; the dist-file route needs PHP extensions json, curl, pdo, intl, gd and gmp or bcmath. [1](https://getshlink.org/documentation/install-docker-image/) [2](https://github.com/shlinkio/shlink/blob/80599b89ff9b4ae0f9d19e849e6b747a94dde99c/README.md) |
| SQLite | one-of | database | Database | Built in to the image; docs strongly recommend a distributed database in production. [1](https://getshlink.org/documentation/install-docker-image/) |
| MySQL, MariaDB, PostgreSQL or Microsoft SQL Server | one-of | database | Database | Selected with DB_DRIVER; PostgreSQL needs Shlink 1.16.1 or newer and SQL Server 2.1.0 or newer. [1](https://getshlink.org/documentation/install-docker-image/) |
| MaxMind GeoLite2 licence key | required | — | Visit geolocation | Docker docs list GEOLITE_LICENSE_KEY as mandatory. [1](https://getshlink.org/documentation/install-docker-image/) |
| Redis or Valkey | conditional | — | Multiple instances | Optional for a single instance; share locks with REDIS_SERVERS across instances. [1](https://getshlink.org/documentation/install-docker-image/) |
| shlink-web-client or shlink-dashboard | optional | — | Browser UI | The server exposes a REST API and CLI; web UIs are separate MIT projects. [1](https://github.com/shlinkio/shlink/blob/80599b89ff9b4ae0f9d19e849e6b747a94dde99c/README.md) [2](https://github.com/shlinkio/shlink-web-client/blob/main/README.md) |

Resources: CPU not specified; memory not specified; storage not specified; OS not specified. No hardware minimum found in README or Docker documentation. [1](https://getshlink.org/documentation/install-docker-image/)

## One-click and installer options

Status: **offered**. No browser one-click or marketplace listing found. [1](https://getshlink.org/documentation/install-docker-image/)

Verified one-click/marketplace option: **no**. Unverified options remain unknown in the status above.

One-command installers are labelled separately; manual Docker Compose instructions are not one-click deployment.

- [Official Docker image shlinkio/shlink:stable](https://getshlink.org/documentation/install-docker-image/): **one-command**, first-party. docker run with DEFAULT_DOMAIN, IS_HTTPS_ENABLED and GEOLITE_LICENSE_KEY. [1](https://getshlink.org/documentation/install-docker-image/)

[Structured profile](../../research/profiles/shlink.json) · [Claim ledger](../../research/profile-claims/shlink.jsonl) · [Research steps](../../research/profile-audits/shlink.md)
