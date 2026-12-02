# Cloudflare Durable Objects

[Product](https://developers.cloudflare.com/durable-objects/) · Checked 2026-12-02. Unknown means unverified; not-offered means no matching offering established in the reviewed scope. Moats and selection reasons are editorial assessments based on the linked product facts, not proven competitive outcomes.

## Organization

Cloudflare, Inc. (business); ownership: **public**; funding: **funded**.

Started 2009 (company-founded); years active: 17; years in business: 17. Ages are approximate calendar-year differences as of 2026-12-02.

Listed symbols: NYSE: NET.

Cloudflare, Inc. was incorporated in Delaware in July 2009 (Form 10-K for 2024, Corporate Information); public on NYSE as NET since 2019-09-13 (company overview page). Durable Objects is a feature of the Workers developer platform with its own pricing page; the original beta had a 10 GB account cap and no SLA, SQLite-backed objects reached general availability on 2025-04-07 (the 2025-10-25 release note is an unrelated WebSocket message size increase) and SQLite storage billing began 2026-01-07. Investor names are historical 2015 financing participants, not a current cap table. [1](https://www.sec.gov/Archives/edgar/data/1477333/000147733325000043/cloud-20241231.htm) [2](https://www.cloudflare.com/about-overview/) [3](https://blog.cloudflare.com/why-we-raised-110m-from-fidelity-google-microsoft-baidu-and-qualcomm/) [4](https://developers.cloudflare.com/changelog/post/2025-04-07-sqlite-in-durable-objects-ga/) [5](https://developers.cloudflare.com/durable-objects/release-notes/)

Known investors: [Fidelity](https://blog.cloudflare.com/why-we-raised-110m-from-fidelity-google-microsoft-baidu-and-qualcomm/), [Google](https://blog.cloudflare.com/why-we-raised-110m-from-fidelity-google-microsoft-baidu-and-qualcomm/), [Microsoft](https://blog.cloudflare.com/why-we-raised-110m-from-fidelity-google-microsoft-baidu-and-qualcomm/), [Baidu](https://blog.cloudflare.com/why-we-raised-110m-from-fidelity-google-microsoft-baidu-and-qualcomm/), [Qualcomm](https://blog.cloudflare.com/why-we-raised-110m-from-fidelity-google-microsoft-baidu-and-qualcomm/).

## Starting prices

Monthly is the monthly-billed amount; annual is the full annual amount. Annual totals derived from annual-billed monthly rates are identified in notes. Minimum quantities, scope and usage denominators matter. A dash is unavailable or unresolved, not zero.

| Role | Plan | Status | Monthly | Annual total | One-time | Usage rate | Minimum | Scope and evidence |
|---|---|---|---|---|---|---|---|---|
| entry | Workers Free | free | USD 0/organization | — | — | — | unspecified | vendor commercial cloud. SQLite-backed Durable Objects only: 100,000 requests a day, 13,000 GB-s a day, 5,000,000 rows read a day, 100,000 rows written a day, 5 GB stored. [1](https://developers.cloudflare.com/durable-objects/platform/pricing/) |
| popular | unknown | not-offered | — | — | — | — | unspecified | n/a. The pricing page marks no plan as most popular. [1](https://developers.cloudflare.com/durable-objects/platform/pricing/) |
| business | Workers Paid | published | USD 5/usage | — | — | USD 0.15/million requests beyond the included 1,000,000 a month | unspecified | vendor commercial cloud. USD 5 a month minimum usage. Included monthly: 1,000,000 requests, 400,000 GB-s, 25 billion rows read, 50 million rows written, 5 GB-month. Overage USD 0.15 per million requests, USD 12.50 per million GB-s, USD 0.001 per million rows read, USD 1.00 per million rows written, USD 0.20 per GB-month. Usage unit shown is requests; GB-s and rows are separate meters. [1](https://developers.cloudflare.com/durable-objects/platform/pricing/) |
| enterprise | Enterprise | unknown | — | — | — | — | unspecified | vendor commercial cloud. The Durable Objects pricing page does not mention an enterprise plan; not verified in scope. [1](https://developers.cloudflare.com/durable-objects/platform/pricing/) |

## Defensibility assessments

- The reference implementation of the model: globally unique names, single-threaded execution, co-located transactional SQLite, WebSocket hibernation and alarms inside the Workers network, billed per request and duration with no idle cost for hibernating objects. [1](https://developers.cloudflare.com/durable-objects/platform/pricing/)

## Three product reasons to consider it

1. Unique-name addressing with one object instance serialising all requests for that name. [1](https://developers.cloudflare.com/durable-objects/platform/pricing/)
2. Embedded SQLite per object with point-in-time recovery, so state lives next to the code. [1](https://developers.cloudflare.com/durable-objects/platform/pricing/)
3. WebSocket hibernation and alarms let idle objects cost nothing while connections stay open. [1](https://developers.cloudflare.com/durable-objects/platform/pricing/)

[Structured profile](../../research/profiles/cloudflare-durable-objects.json) · [Claim ledger](../../research/profile-claims/cloudflare-durable-objects.jsonl) · [Research steps](../../research/profile-audits/cloudflare-durable-objects.md)
