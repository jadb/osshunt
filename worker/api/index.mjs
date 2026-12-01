// api.osshunt.com: a Worker in front of one container running the server
// build (REST + OpenAPI on :8080, MCP on :8081; two listeners, one image).
// Callers hold an API key, mailed to confirmed newsletter subscribers. The
// Worker checks it, adds CORS, a per-key rate limit and an edge cache keyed
// on the deploy version, because the data only changes when we deploy.
// Request handling lives in lib/app.mjs, key storage in the KeyStore class.
import { DurableObject } from 'cloudflare:workers';
import { createApp, isMcp } from './lib/app.mjs';
import { KeyStoreCore } from './lib/store.mjs';

const REST_PORT = 8080;
const MCP_PORT = 8081;
const INACTIVITY_MS = 10 * 60 * 1000;
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export class ApiContainer extends DurableObject {
  async #ensureRunning() {
    const c = this.ctx.container;
    if (!c.running) {
      c.start({ image: c.images.base, instance: 'lite', enableInternet: false });
      await c.setInactivityTimeout(INACTIVITY_MS);
    }
    let last;
    for (let i = 0; i < 60; i++) {
      try {
        const r = await c.getTcpPort(REST_PORT).fetch('http://container/healthz');
        if (r.ok) return;
        last = new Error(`healthz ${r.status}`);
      } catch (err) { last = err; }
      await wait(500);
    }
    throw last;
  }

  async fetch(request) {
    await this.#ensureRunning();
    const url = new URL(request.url);
    const port = isMcp(url.pathname) ? MCP_PORT : REST_PORT;
    const target = new Request(`http://container${url.pathname}${url.search}`, request);
    return this.ctx.container.getTcpPort(port).fetch(target);
  }
}

// Key hashes, rate counters. One instance; every method is synchronous
// SQL, so each call is atomic.
export class KeyStore extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.core = new KeyStoreCore(ctx.storage.sql);
  }
  rateLimit(subjects, now) { return this.core.rateLimit(subjects, now); }
  mint(email, keyHash, now) { return this.core.mint(email, keyHash, now); }
  touchAddress(keyHash, addrHash, now) { return this.core.touchAddress(keyHash, addrHash, now); }
  verify(keyHash, now) { return this.core.verify(keyHash, now); }
  markChecked(keyHash, now) { return this.core.markChecked(keyHash, now); }
  revokeEmail(email, now) { return this.core.revokeEmail(email, now); }
}

const handle = createApp({
  store: (env) => env.KEYS?.getByName('keys'),
  // One container per deploy: a running container keeps its image, so a
  // fixed name would serve the previous build until it went idle. The old
  // one stops after INACTIVITY_MS without traffic.
  backend: (env, request) => env.API.getByName(`api-${env.CF_VERSION?.id ?? 'dev'}`).fetch(request),
  cache: { match: (k) => caches.default.match(k), put: (k, v) => caches.default.put(k, v) },
});

export default { fetch: handle };
