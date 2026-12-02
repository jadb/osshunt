> Temporary paths normalized; local setup omitted.

# durable-actors research audit
Checked 2026-12-02. Public primary sources only; facts separated from assessments.

## Chronological research actions
1. gh repo search for 'durable actors terse' returned nothing; the product was found through web search (Product Hunt, Fondo) and confirmed as TerseAI/durable-actors (durableactors.com is a parked domain, HTTP 302).
2. Captured the repository and ran rsx quick (6.9, passed).
3. Read MIT licenses of the root and each package; no enterprise directory.
4. Read the self-hosting doc: Google Cloud only; hosted Terse Cloud has no published price.
5. Persisted the profile and claim ledger; checked four distinct pricing roles, exactly three product reasons and numeric price rules.
6. Read useterse.ai/terms: operator Terse Inc. (doing business as Terse), updated 2026-05-14. GitHub organization TerseAI created 2025-09-03.
7. Read the Fondo interview with Thomas Karatzas (YC F26, Terse, Inc. on LinkedIn per the page): no founding date, funding or investors. ycombinator.com/companies/terse returned another company (Leaping); no YC page for Terse found. Funding stays unknown.
8. Source scan of the durable-actors tree: sdk/src/actor/alarm.ts, src/control_plane/alarms.rs, migrations/V18__actor_alarms.sql; TypeScript guide section 'Scheduling an alarm': one alarm per actor, the runtime wakes the actor and runs onAlarm. Alarms confirmed.
9. Read docs/self-hosting.md: 'Deploy Durable Actors on GKE Sandbox with PostgreSQL and one Standard GCS bucket' and 'Google Cloud is the supported hosting platform'; no AWS, Azure or bare-metal path documented.

Public sources read: https://fondo.com/blog/terse-gives-ai-agents-persistent-state-without-a-shared-database-scramble, https://github.com/TerseAI/durable-actors, https://github.com/TerseAI/durable-actors#how-it-works, https://github.com/TerseAI/durable-actors/blob/main/docs/self-hosting.md, https://producthunt.com/products/terse-durable-actors, https://github.com/TerseAI/durable-actors/blob/main/docs/reference/typescript-guide.md, https://github.com/TerseAI/durable-actors/blob/main/sdk/src/actor/alarm.ts, https://www.useterse.ai/terms, https://fondo.com/blog/start-thomas-karatzas
