// api.osshunt.com: a Worker in front of one container running the server
// build (REST + OpenAPI on :8080, MCP on :8081; two listeners, one image).
// The catalog is public and read-only, so there is no auth; the Worker
// adds CORS, a per-client rate limit and an edge cache keyed on the
// deploy version, because the data only changes when we deploy.
import { DurableObject } from 'cloudflare:workers';

const REST_PORT = 8080;
const MCP_PORT = 8081;
const INACTIVITY_MS = 10 * 60 * 1000;
const EDGE_TTL_S = 24 * 60 * 60;
const CORS = {
  'access-control-allow-origin': '*',
  'access-control-allow-methods': 'GET, HEAD, POST, DELETE, OPTIONS',
  'access-control-allow-headers': 'content-type, accept, mcp-session-id, mcp-protocol-version, last-event-id, if-none-match',
  'access-control-expose-headers': 'mcp-session-id, etag, cache-control',
  'access-control-max-age': '86400',
};

const isMcp = (path) => path === '/mcp' || path.startsWith('/mcp/');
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

function withCors(response) {
  const r = new Response(response.body, response);
  for (const [k, v] of Object.entries(CORS)) r.headers.set(k, v);
  return r;
}

function json(status, body) {
  return withCors(Response.json(body, { status, headers: { 'cache-control': 'no-store' } }));
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: CORS });
    const mcp = isMcp(url.pathname);
    const readOnly = request.method === 'GET' || request.method === 'HEAD';
    if (!readOnly && !(mcp && (request.method === 'POST' || request.method === 'DELETE'))) {
      return json(405, { error: 'method_not_allowed' });
    }

    if (env.LIMITER) {
      const key = request.headers.get('cf-connecting-ip') ?? 'unknown';
      const { success } = await env.LIMITER.limit({ key });
      if (!success) return json(429, { error: 'rate_limited', retry: 'after a minute' });
    }

    const cacheable = readOnly && !mcp;
    const cache = caches.default;
    const key = new Request(`${url.origin}/__v/${env.CF_VERSION?.id ?? 'dev'}${url.pathname}${url.search}`);
    if (cacheable) {
      const hit = await cache.match(key);
      if (hit) return withCors(hit);
    }

    let response;
    try {
      // One container per deploy: a running container keeps its image, so a
      // fixed name would serve the previous build until it went idle. The old
      // one stops after INACTIVITY_MS without traffic.
      response = await env.API.getByName(`api-${env.CF_VERSION?.id ?? 'dev'}`).fetch(request);
    } catch (err) {
      return json(503, { error: 'unavailable', detail: 'the API container is starting; retry shortly' });
    }
    if (cacheable && response.status === 200) {
      const stored = new Response(response.clone().body, response);
      stored.headers.set('cache-control', `public, max-age=${EDGE_TTL_S}`);
      ctx.waitUntil(cache.put(key, stored));
    }
    return withCors(response);
  },
};
