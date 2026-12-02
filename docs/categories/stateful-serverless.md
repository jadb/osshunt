# Stateful serverless and actors

Run code next to its own state: addressable stateful objects (actors) with one instance per key, serialised execution, co-located durable storage, WebSocket connections that hibernate and timers or alarms, as pioneered by Cloudflare Durable Objects; also durable-execution runtimes and actor frameworks that give keyed single-writer state. Used for collaboration, multiplayer, agent coordination, rate limiting and per-tenant state.

Audience: Backend and platform engineers building collaboration, real-time, agent-coordination and per-tenant stateful services. Bought and operated by backend and platform engineers; narrower than application hosting, which serves every web team, and without a business-user buyer. Buying intent differs from hosting-backend (running stateless code and managed backends), automation (business workflows) and search-infrastructure (query indexes): the purchase is per-key state with serialised execution next to the code. Placed last, with the other developer specialist categories.

Use-case sources: [1](https://developers.cloudflare.com/durable-objects/platform/pricing/), [2](https://www.restate.dev/pricing), [3](https://www.rivet.dev/pricing), [4](https://learn.microsoft.com/en-us/azure/durable-task/scheduler/durable-task-scheduler-billing).

- [Akka](https://akka.io): entry amount unverified/quote, quote billing. akka.io/pricing now shows no plan prices, only an AI-spend comparison and a calculator; the guide on idle agent cost says Akka bills on platform tier and service cores, with platform cores disclosed separately for in-VPC tiers. Search snippets mention a USD 10 a month Hobby plan, hourly Akka Hour tiers and annual per-region Automated Operations; these are not on the current page and are not recorded as prices. [Pricing](https://akka.io/guides/what-idle-agents-cost).
  [Pricing tiers, organization and product reasons](../products/akka.md).
- [Azure Durable Functions (durable entities)](https://learn.microsoft.com/azure/azure-functions/durable/durable-functions-overview): USD 500/usage/month, monthly billing. No Durable Functions fee of its own: cost is Azure Functions compute plus a state backend. Durable Task Scheduler, US prices read with a browser (JS-rendered page): Dedicated USD 500 a month per capacity unit (page shows '$500.001', digit 1 read as a footnote marker; unverified), 2,000 actions a second and 50 GB per CU, 90-day retention, high availability needs 3 CUs; Consumption USD 0.003 per action (read as shown; unit looks high against Dedicated, unverified), 500 actions a second, 30-day retention. Functions Consumption: USD 0.20 per million executions and USD 0.000016 per GB-s, with 1 million executions and 400,000 GB-s free each month. Entity operations count as actions. Other backends (Azure Storage, MSSQL) are priced as those services. [Pricing](https://learn.microsoft.com/en-us/azure/durable-task/scheduler/durable-task-scheduler-billing).
  [Pricing tiers, organization and product reasons](../products/azure-durable-functions.md).
- [Cloudflare Durable Objects](https://developers.cloudflare.com/durable-objects/): USD 5/usage/month, monthly billing. Workers Free: SQLite-backed Durable Objects only, 100,000 requests a day, 13,000 GB-s a day, 5,000,000 rows read a day, 100,000 rows written a day, 5 GB stored. Workers Paid: USD 5 a month minimum; 1,000,000 requests a month included then USD 0.15 per million; 400,000 GB-s a month included then USD 12.50 per million GB-s (wall-clock, 128 MB allocated); SQLite storage 25 billion rows read and 50 million rows written a month included then USD 0.001 per million rows read and USD 1.00 per million rows written; 5 GB-month stored included then USD 0.20 per GB-month (SQLite storage billing from 2026-01-07). Requests include HTTP, RPC, WebSocket messages and alarm invocations; incoming WebSocket messages count 20:1; outgoing free; setAlarm bills one row written. Key-value backend (paid plan only): USD 0.20 per million read units, USD 1.00 per million write and delete units, USD 0.20 per GB-month. [Pricing](https://developers.cloudflare.com/durable-objects/platform/pricing/).
  [Pricing tiers, organization and product reasons](../products/cloudflare-durable-objects.md).

### Apache Pekko — A

Apache-2.0 LICENSE pinned at the observed commit (GitHub reports NOASSERTION because the file appends third-party notices after the Apache text); an Apache Software Foundation project with no enterprise edition. Pekko is a JVM toolkit for actors, clustering, cluster sharding and persistence; a sharded entity is addressed by an entity id, runs at one place at a time, can persist its state and is passivated when idle, with remember-entities as a separate option. It is a library, so a deployed service, storage backend, WebSocket gateway and scheduling must be built on it. Releases are tags (v2.0.0, 2026-11-02) rather than GitHub releases.

License: Apache-2.0; identified core OSI: yes; self-hostable: yes; first-party hosted offer: no. [License](https://github.com/apache/pekko/blob/7bef04384dfbb2f19d0d234ddbbb82d81f1f060e/LICENSE), [edition evidence](https://pekko.apache.org/docs/pekko/current/typed/cluster-sharding.html), [hosting](https://pekko.apache.org), [repository](https://github.com/apache/pekko).

[Sponsors, requirements, installation options, pricing and product profile](../products/pekko.md).

Service costs/limits: JVM library; no hosting, no WebSocket or storage layer included beyond persistence plugins

Repository: pushed 2026-12-01T19:45:06Z; latest commit 2026-12-01T19:45:05Z; latest published release v2.0.0 (2026-11-02). Quick analysis: 6.6/10; balanced policy passed. Automated repository signals; not a version-specific security audit.

- Akka → Apache Pekko: **partial**. Pekko is the Apache fork of Akka 2.6 with actors, cluster sharding and persistence as libraries, and its documentation links a migration guide from Akka to Pekko (package and dependency renames). It is a library only: Akka's managed platform, Akka SDK components and newer Akka 3 features are not included, and you build deployment, storage and operations yourself. Code on Akka versions after the license change needs porting by hand. [1](https://pekko.apache.org/docs/pekko/current/typed/cluster-sharding.html) [2](https://github.com/akka/akka-core/blob/main/LICENSE)

### celld — A

Apache-2.0 root LICENSE pinned at the observed commit; no enterprise directory and no paid edition or hosted offer found (celld.dev describes only self-hosting). celld is a self-hosted daemon that runs Cloudflare Workers and Durable Objects bundles on V8 with one SQLite database per object, replicated to a bucket you own; each cell has one writer at a time with epoch fencing, and the docs cover alarms, hibernatable WebSockets (the socket survives hibernation on the same node and closes when a cell moves), KV, Queues, D1, R2, Workflows and Cron. Release v0.6.3 is a beta line. Known gaps include no jurisdiction or placement guarantees, class rename or delete migrations unsupported, and a 30-second transaction limit. Ownership: Deno Land maintains it, and on 2026-10-09 Cloudflare announced the Deno team is joining Cloudflare and celld is merging into workerd; closing and the future of the repository are not stated. Treat as a runtime to operate, not a UI product.

License: Apache-2.0; identified core OSI: yes; self-hostable: yes; first-party hosted offer: no. [License](https://github.com/denoland/celld/blob/8702f6d186c77698dbfb30cf29e3b1922a88f008/LICENSE), [edition evidence](https://celld.dev/docs/services/durable-objects), [hosting](https://celld.dev/docs), [repository](https://github.com/denoland/celld).

[Sponsors, requirements, installation options, pricing and product profile](../products/celld.md).

Service costs/limits: Needs an S3-compatible, Google Cloud Storage or Azure Blob bucket you operate; no managed celld service is offered; Cloudflare network, GPU and browser-rendering services are out of scope

Repository: pushed 2026-10-21T21:12:49Z; latest commit 2026-10-21T20:40:37Z; latest published release v0.6.3 (2026-10-21T21:12:44Z). Quick analysis: 5.6/10; balanced policy passed. Automated repository signals; not a version-specific security audit.

- Cloudflare Durable Objects → celld: **partial**. celld runs Wrangler projects and Durable Object classes with one SQLite database per object in your own bucket, so code and the SQLite storage API, alarms and hibernatable WebSockets carry over within its documented compatibility boundary; the vendor says apps run unchanged, which is a claim, not a demonstrated migration. No data importer: existing objects' state on Cloudflare does not transfer, so plan an export through your own code. Gaps: no jurisdiction or placement guarantees, class rename and delete migrations unsupported, 30-second transaction limit, WebSocket sockets close when a cell moves, beta v0.6. You operate the nodes and the bucket; celld is merging into workerd per a 2026-10-09 announcement. [1](https://celld.dev/docs/services/durable-objects) [2](https://celld.dev) [3](https://blog.cloudflare.com/deno-joins-cloudflare/)

### Dapr — A

Apache-2.0 root LICENSE pinned at the observed commit; no ee or enterprise directory and no first-party managed service (managed Dapr is sold by a separate company and was not evaluated). Dapr is a sidecar runtime; its actor building block implements the virtual actor pattern: actors need not be created or destroyed, access is turn-based and single-threaded, state outlives the object in the configured transactional state store, and timers (stateless) and reminders (persisted) schedule work. It has no WebSocket layer and no co-located storage: state lives in the external store you configure. It is a building block, so UI, routing, hibernating sockets and per-actor storage must come from elsewhere.

License: Apache-2.0; identified core OSI: yes; self-hostable: yes; first-party hosted offer: no. [License](https://github.com/dapr/dapr/blob/37cea6c7ed15fa901754cffb3fbf8c74bee02855/LICENSE), [edition evidence](https://docs.dapr.io/developing-applications/building-blocks/actors/actors-overview/), [hosting](https://docs.dapr.io/), [repository](https://github.com/dapr/dapr).

[Sponsors, requirements, installation options, pricing and product profile](../products/dapr.md).

Service costs/limits: Actors need a transactional state store component with actorStateStore enabled (one store for all actors) and a placement service

Repository: pushed 2026-12-02T14:02:07Z; latest commit 2026-12-02T10:54:08Z; latest published release v1.19.2 (2026-11-19T10:10:35Z). Quick analysis: 6.8/10; balanced policy passed. Automated repository signals; not a version-specific security audit.

- Azure Durable Functions (durable entities) → Dapr: **different-approach**. Dapr actors cover the keyed, single-threaded entity pattern across languages with timers and reminders; Dapr has no orchestration equivalent bundled in this mapping, so orchestrations that signal or lock entities need Dapr workflows or a rewrite. You run the sidecar, placement service and state store. No importer. [1](https://docs.dapr.io/developing-applications/building-blocks/actors/actors-overview/) [2](https://learn.microsoft.com/en-us/azure/durable-task/common/durable-task-entities)
- Cloudflare Durable Objects → Dapr: **different-approach**. Dapr virtual actors give a keyed actor with turn-based single-threaded access, persisted state and timers or reminders, but state sits in an external transactional state store you configure and there is no WebSocket or hibernation layer. A sidecar and placement service are required. Code is rewritten against the Dapr actor SDK; no importer. [1](https://docs.dapr.io/developing-applications/building-blocks/actors/actors-overview/)

### Durable Actors — A

MIT license in the root and in every package directory checked (sdk, sdk-python, observer-ui, pi-durable), pinned at the observed commit; no ee, enterprise or coss directory. Each actor is a class with persisted fields and serialised execution, pairing a SQLite store with a WebSocket server and going dormant to object storage when idle (launch coverage says about 10 seconds); TypeScript and Python SDKs generate typed clients. A hosted version exists at Terse Cloud (price not published). The project is young: the repository was created 2026-08-30 and releases are v0.x. Alarms and scheduled wakeups were not confirmed in the pages read.

License: MIT; identified core OSI: yes; self-hostable: yes; first-party hosted offer: yes. [License](https://github.com/TerseAI/durable-actors/blob/3d1ffef1d853a83f3d7f4eb96fe0768bf7ddf355/LICENSE.md), [edition evidence](https://github.com/TerseAI/durable-actors#readme), [hosting](https://github.com/TerseAI/durable-actors/blob/main/docs/self-hosting.md), [repository](https://github.com/TerseAI/durable-actors).

[Sponsors, requirements, installation options, pricing and product profile](../products/durable-actors.md).

Service costs/limits: Documented self-hosting targets Google Cloud (GKE Sandbox with gVisor, PostgreSQL, one Standard GCS bucket, Redis for several controller replicas); other platforms are not documented; Terse Cloud is the vendor-operated hosted version

Repository: pushed 2026-12-02T06:11:14Z; latest commit 2026-12-02T02:13:45Z; latest published release v0.22.1 (2026-12-01T22:11:16Z). Quick analysis: 6.9/10; balanced policy passed. Automated repository signals; not a version-specific security audit.

- Cloudflare Durable Objects → Durable Actors: **partial**. Durable Actors is explicitly built as an open alternative: an actor class with persisted fields, one request at a time, SQLite and a WebSocket server per actor. The API is its own TypeScript or Python class model, so Durable Object classes must be rewritten; no importer, no state transfer. Alarms were not confirmed. Documented self-hosting is Google Cloud only (GKE Sandbox, PostgreSQL, GCS, Redis for several replicas); the project is young (v0.x). [1](https://github.com/TerseAI/durable-actors) [2](https://github.com/TerseAI/durable-actors/blob/main/docs/self-hosting.md)

### Orleans — A

MIT root LICENSE pinned at the observed commit; the sample directories carry their own LICENSE.md and no enterprise code was found. Orleans is a .NET framework: grains are virtual actors with user-defined keys, activated on demand and deactivated when idle, with persistent state, timers and durable reminders, streams and transactions. It runs on Kubernetes, Azure App Service or Azure Container Apps. It ships no WebSocket layer and no per-grain embedded database; state goes to a storage provider you choose. It is a framework (building block) and requires a C# application.

License: MIT; identified core OSI: yes; self-hostable: yes; first-party hosted offer: no. [License](https://github.com/dotnet/orleans/blob/8ff8c035fd4fedf6cdff3f0e2e14f5769a4ddf6c/LICENSE), [edition evidence](https://learn.microsoft.com/en-us/dotnet/orleans/overview), [hosting](https://learn.microsoft.com/en-us/dotnet/orleans/overview), [repository](https://github.com/dotnet/orleans).

[Sponsors, requirements, installation options, pricing and product profile](../products/orleans.md).

Service costs/limits: Persistence and clustering need a provider you run (for example Redis, SQL or cosmos); the framework is .NET only

Repository: pushed 2026-12-02T16:03:39Z; latest commit 2026-11-30T20:31:09Z; latest published release v10.4.2 (2026-10-30T01:53:05Z). Quick analysis: 7.5/10; balanced policy passed. Automated repository signals; not a version-specific security audit.

- Azure Durable Functions (durable entities) → Orleans: **different-approach**. Both address stateful single-threaded objects by key from .NET: entities by (name, key) with serial operations versus grains with user-defined keys. Orleans adds placement, streams and transactions and is hosted by you instead of on the Functions plans and Durable Task Scheduler. Code is rewritten around grains; entity state does not import. Neither provides WebSocket hibernation. [1](https://learn.microsoft.com/en-us/azure/durable-task/common/durable-task-entities) [2](https://learn.microsoft.com/en-us/dotnet/orleans/overview)
- Cloudflare Durable Objects → Orleans: **different-approach**. Orleans grains are virtual actors with stable keys, on-demand activation, persistent state and durable reminders, in a .NET application you host and scale. State goes to a provider you choose, with no embedded per-object SQLite and no WebSocket layer. C# rewrite required; no importer. [1](https://learn.microsoft.com/en-us/dotnet/orleans/overview)

### Rivet — B

Apache-2.0 root LICENSE pinned at the observed commit; the tree has no ee, enterprise or coss directory (vendor/ holds third-party licenses only). Rivet Actors are long-lived processes with in-memory state, an embedded SQLite database, WebSockets and scheduling, one per agent, user, session or tenant, hibernating when idle; the README claims 4.99 ms p99 cold starts and 72 KB per Actor (vendor figures, not verified here). Self-hosting runs 3 or more control plane instances from the rivetdev/engine image with local disk each and one object store (S3, S3-compatible, GCS or Azure Blob); the docs state no database and no message bus. Rivet Cloud is a first-party managed service (Free, Hobby USD 18, Team USD 156, Enterprise USD 740 a month control plane plus per-node pricing). The pricing page advertises an Enterprise Edition for self-hosted and BYOC (multi-tenancy, access controls, backups) with no separate license terms, so tier B pending confirmation of whether any of it is withheld from the open code. The repository now describes itself as an orchestrator for agentic workloads; actors remain the core primitive. TypeScript, Rust, Python and Swift client packages in the tree.

License: Apache-2.0; identified core OSI: yes; self-hostable: yes; first-party hosted offer: yes. [License](https://github.com/rivet-dev/rivet/blob/a3970853120b1f7ef6df5fe03b64b3ec5b9032cb/LICENSE), [edition evidence](https://www.rivet.dev/docs), [hosting](https://www.rivet.dev/docs/self-hosting), [repository](https://github.com/rivet-dev/rivet).

[Sponsors, requirements, installation options, pricing and product profile](../products/rivet.md).

Paid restrictions: Enterprise Edition adds multi-tenancy, access controls, backups and deployment guidance for BYOC or self-hosted deployments, per the pricing page; the Enterprise Edition license terms are not stated there

Repository: pushed 2026-12-02T19:47:56Z; latest commit 2026-12-02T18:59:19Z; latest published release v3.1.2 (2026-12-02T19:48:01Z). Quick analysis: 6.6/10; balanced policy passed. Automated repository signals; not a version-specific security audit.

- Cloudflare Durable Objects → Rivet: **partial**. Rivet Actors cover the same primitives (long-lived actor with in-memory state, SQLite, WebSockets, scheduling, hibernation) in a different API: classes are rewritten with RivetKit, not ported from Cloudflare's. No importer; existing object state does not transfer. You operate 3+ control plane instances with local disks and an object store, or pay for Rivet Cloud. Enterprise Edition items (multi-tenancy, access controls, backups) may need a paid edition. [1](https://www.rivet.dev/docs) [2](https://www.rivet.dev/docs/self-hosting) [3](https://www.rivet.dev/pricing)

### Restate — S

The root LICENSE pinned at the observed commit is Business Source License 1.1; the Additional Use Grant allows any production use except a Public Restate Platform Service (a managed service letting third parties register and invoke their own deployments), explicitly permitting internal and own-service production deployments. GitHub reports NOASSERTION. That is source-available, not OSI, so tier S; the pricing page describes it as open source under a permissive license, which disagrees with the license file (the file governs). Restate is a durable execution server; Virtual Objects give a unique key, K/V state retained indefinitely and at most one write handler at a time per key, with concurrent read-only shared handlers. It has no co-located WebSocket layer: clients call handlers over HTTP/gRPC. Restate Cloud is a managed service: Free plan with 100,000 durable actions a month, usage billed per million durable actions above plan allotments, enterprise custom, BYOC offered.

License: Business Source License 1.1 (Restate Software, Inc., Restate GmbH); identified core OSI: no/unresolved; self-hostable: yes; first-party hosted offer: yes. [License](https://github.com/restatedev/restate/blob/e41860e573681e244380a0cb73b9df9ff1ea7b42/LICENSE), [edition evidence](https://docs.restate.dev/foundations/services), [hosting](https://restate.dev/pricing), [repository](https://github.com/restatedev/restate).

[Sponsors, requirements, installation options, pricing and product profile](../products/restate.md).

Paid restrictions: Additional Use Grant bars offering a Public Restate Platform Service: a managed service where third parties register their own service deployments and invoke them through Restate's APIs

Repository: pushed 2026-12-02T19:28:03Z; latest commit 2026-12-02T19:09:29Z; latest published release v1.8.1 (2026-10-21T12:31:17Z). Quick analysis: 6.1/10; balanced policy passed. Automated repository signals; not a version-specific security audit.

- Azure Durable Functions (durable entities) → Restate: **partial**. Restate combines durable execution (the orchestration side of Durable Functions) with keyed Virtual Objects (the entity side), with one writer per key. Handlers are rewritten against a Restate SDK; no importer; orchestration history and entity state do not transfer. Restate server is BUSL 1.1 (tier S); Restate Cloud has a free 100,000-action monthly plan. [1](https://docs.restate.dev/foundations/services) [2](https://www.restate.dev/pricing) [3](https://learn.microsoft.com/en-us/azure/durable-task/common/durable-task-entities)
- Cloudflare Durable Objects → Restate: **different-approach**. Restate replaces the single-writer entity: a Virtual Object has a unique key, durable K/V state and one write handler at a time per key, with durable execution and delayed calls on top. It has no co-located SQL database, no WebSocket or hibernation layer (clients call over HTTP) and no Cloudflare API compatibility, so real-time fan-out must be built separately. Code is rewritten against a Restate SDK; no importer. Server is BUSL 1.1 (source-available). [1](https://docs.restate.dev/foundations/services) [2](https://github.com/restatedev/restate/blob/main/LICENSE)

[Category research and unresolved questions](../../research/categories/stateful-serverless.json) · [Research audit](../../research/audits/stateful-serverless.md) · [Sourced claims](../../research/claims/stateful-serverless.jsonl)
