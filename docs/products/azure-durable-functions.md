# Azure Durable Functions (durable entities)

[Product](https://learn.microsoft.com/azure/azure-functions/durable/durable-functions-overview) · Checked 2026-12-02. Unknown means unverified; not-offered means no matching offering established in the reviewed scope. Moats and selection reasons are editorial assessments based on the linked product facts, not proven competitive outcomes.

## Organization

Microsoft Corporation (business); ownership: **public**; funding: **funded**.

Started 1975 (company-founded); years active: 51; years in business: 51. Ages are approximate calendar-year differences as of 2026-12-02.

Listed symbols: NASDAQ:MSFT.

1975 company founding, not product launch; public since 1986, NASDAQ:MSFT. Durable entities ship in the Durable Functions extension of Azure Functions and the Durable Task SDKs; the entities page is dated 2026-11-23. Investor listing is historical, not a cap table. [1](https://news.microsoft.com/facts-about-microsoft/) [2](https://www.microsoft.com/en-us/investor/FAQ) [3](https://www.augustcap.com/team/david-marquardt/)

Known investors: [Technology Venture Investors (historical)](https://www.augustcap.com/team/david-marquardt/).

## Starting prices

Monthly is the monthly-billed amount; annual is the full annual amount. Annual totals derived from annual-billed monthly rates are identified in notes. Minimum quantities, scope and usage denominators matter. A dash is unavailable or unresolved, not zero.

| Role | Plan | Status | Monthly | Annual total | One-time | Usage rate | Minimum | Scope and evidence |
|---|---|---|---|---|---|---|---|---|
| entry | Durable Task Scheduler Consumption | published | — | — | — | USD 0.003/action | unspecified | vendor commercial cloud. USD 0.003 per action in US East, no minimum, up to 500 actions a second, 30-day retention; regional prices differ (the page carries a per-region table). Compute billed separately (Functions Consumption: USD 0.20 per million executions, 1 million free a month). [1](https://azure.microsoft.com/en-us/pricing/details/functions/) [2](https://learn.microsoft.com/en-us/azure/durable-task/scheduler/durable-task-scheduler-billing) |
| popular | unknown | not-offered | — | — | — | — | unspecified | n/a. No plan is marked most popular. [1](https://azure.microsoft.com/en-us/pricing/details/functions/) |
| business | Durable Task Scheduler Dedicated | published | USD 500/capacity unit | — | — | — | 1 | vendor commercial cloud. About USD 500 a month per capacity unit in US East (page shows '$500.001' to three decimals; the stored hourly rate 0.684932 times 730 hours is 500.0004, so the final digit is rounding, not a footnote); one CU required, three for high availability; 2,000 actions a second and 50 GB per CU; 90-day retention. Regional prices differ. Compute billed separately by the Functions hosting plan. [1](https://azure.microsoft.com/en-us/pricing/details/functions/) [2](https://learn.microsoft.com/en-us/azure/durable-task/scheduler/durable-task-scheduler-billing) |
| enterprise | unknown | not-offered | — | — | — | — | unspecified | n/a. No enterprise tier on the Durable Task Scheduler pricing; Azure enterprise agreements are outside the page. [1](https://azure.microsoft.com/en-us/pricing/details/functions/) |

## Defensibility assessments

- Entities integrate with Durable Functions orchestrations, the Azure identity and networking stack and several languages, with the state backend managed by Azure. [1](https://learn.microsoft.com/en-us/azure/durable-task/scheduler/durable-task-scheduler-billing)

## Three product reasons to consider it

1. Entity ID pair (name, key) gives each instance a unique identity and one operation at a time. [1](https://learn.microsoft.com/en-us/azure/durable-task/scheduler/durable-task-scheduler-billing)
2. Orchestrations can signal, call and lock entities, mixing workflow and actor patterns. [1](https://learn.microsoft.com/en-us/azure/durable-task/scheduler/durable-task-scheduler-billing)
3. Runs inside the Azure Functions hosting plans, so scaling and billing follow Functions. [1](https://learn.microsoft.com/en-us/azure/durable-task/scheduler/durable-task-scheduler-billing)

[Structured profile](../../research/profiles/azure-durable-functions.json) · [Claim ledger](../../research/profile-claims/azure-durable-functions.jsonl) · [Research steps](../../research/profile-audits/azure-durable-functions.md)
