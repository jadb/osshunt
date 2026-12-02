> Temporary paths normalized; local setup omitted.

# azure-durable-functions research audit
Checked 2026-12-02. Public primary sources only; facts separated from assessments.

## Chronological research actions
1. Read the durable entities overview (dated 2026-11-23); the page lists no WebSocket feature.
2. Read the Durable Task Scheduler billing page: SKUs and units but no amounts (regional).
3. Static fetch of azure.microsoft.com Functions pricing returned placeholders; re-read with ibr (first prompt returned amounts, second prompt returned verbatim rows). The Dedicated price renders as '$500.001' (footnote marker) and Consumption as '$0.003 per action'; both flagged. A guessed azure.microsoft.com/pricing/details/durable-task/ URL returned 404.
4. Organization facts reused from the existing Microsoft profile sources.
5. Persisted the profile and claim ledger; checked four distinct pricing roles, exactly three product reasons and numeric price rules.
6. Re-read azure.microsoft.com Functions pricing with ibr run outside the repository and a narrow prompt on the Durable task scheduler section: Dedicated '1 Capacity Unit(CU)' '$500.001/month', Consumption '$0.003 per action'. Page source (curl): price cells are JavaScript-filled from per-region data with data-month-decimals=3; us-east hourly 0.684932 per CU (times 730 hours is 500.0004) and 0.003 per action. Conclusion: the trailing 1 is a third decimal, not a footnote; CU is about USD 500 a month and action is USD 0.003 in US East. Regional prices differ.
7. Read aka.ms/dts-billing (Learn billing page): confirms Dedicated is a fixed monthly cost per CU and Consumption bills per action dispatched, with regional prices and no figures; max 3 CUs per scheduler.

Public sources read: https://azure.microsoft.com/en-us/pricing/details/functions/, https://learn.microsoft.com/en-us/azure/durable-task/common/durable-task-entities, https://learn.microsoft.com/en-us/azure/durable-task/scheduler/durable-task-scheduler-billing, https://news.microsoft.com/facts-about-microsoft/, https://www.augustcap.com/team/david-marquardt/, https://www.microsoft.com/en-us/investor/FAQ, https://aka.ms/dts-billing
