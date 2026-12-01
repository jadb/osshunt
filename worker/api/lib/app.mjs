// The Worker's request handler, with its edges injected (cache, container,
// key store, fetch, clock) so it runs under `node --test`.
import { createAuth } from './auth.mjs';
import { json, withCors, CORS } from './http.mjs';
import { handleKeyRequest } from './keys-endpoint.mjs';

const EDGE_TTL_S = 24 * 60 * 60;
const PUBLIC_PATHS = new Set(['/openapi.json', '/healthz']);

export const isMcp = (path) => path === '/mcp' || path.startsWith('/mcp/');

const DOCS = 'https://github.com/jadb/osshunt/blob/main/docs/api.md';
const unauthorized = (reason) => json(
  401,
  {
    error: 'unauthorized',
    message: reason === 'missing'
      ? 'An API key is required. Send it as "Authorization: Bearer osh_..." (or X-API-Key).'
      : 'This API key is not valid (unknown, replaced or revoked).',
    get_a_key: 'POST https://api.osshunt.com/v1/keys with {"email": "<newsletter address>"}; the key is mailed to confirmed subscribers.',
    docs: DOCS,
  },
  { 'www-authenticate': 'Bearer realm="osshunt"' },
);

// deps: { store(env), backend(env, request), cache, fetch, now, newKey, authCache }
export function createApp(deps) {
  const now = deps.now ?? Date.now;
  const fetchFn = deps.fetch ?? ((...a) => fetch(...a));
  const authCache = deps.authCache ?? new Map();
  const inflight = new Set();

  return async function handle(request, env, ctx) {
    const url = new URL(request.url);
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: CORS });

    const store = deps.store(env);
    if (url.pathname === '/v1/keys') {
      if (request.method !== 'POST') return json(405, { error: 'method_not_allowed' }, { allow: 'POST, OPTIONS' });
      if (!store) {
        console.error('osshunt-keys: KEYS binding is missing');
        return json(503, { error: 'unavailable' });
      }
      return handleKeyRequest(request, ctx, { env, store, fetch: fetchFn, now, newKey: deps.newKey });
    }

    const mcp = isMcp(url.pathname);
    const readOnly = request.method === 'GET' || request.method === 'HEAD';
    if (!readOnly && !(mcp && (request.method === 'POST' || request.method === 'DELETE'))) {
      return json(405, { error: 'method_not_allowed' });
    }

    // Auth comes before anything that can answer from a cache.
    let limiterKey = request.headers.get('cf-connecting-ip') ?? 'unknown';
    if (!PUBLIC_PATHS.has(url.pathname)) {
      if (!store) {
        console.error('osshunt-keys: KEYS binding is missing');
        return json(503, { error: 'unavailable' });
      }
      const auth = await createAuth({ store, now, cache: authCache, inflight, env, fetch: fetchFn }).authenticate(request, ctx);
      if (!auth.ok) {
        return auth.reason === 'unavailable'
          ? json(503, { error: 'unavailable', message: 'Key check unavailable; retry shortly.' })
          : unauthorized(auth.reason);
      }
      limiterKey = `key:${auth.hash}`;
    }

    if (env.LIMITER) {
      const { success } = await env.LIMITER.limit({ key: limiterKey });
      if (!success) return json(429, { error: 'rate_limited', retry: 'after a minute' });
    }

    const cacheable = readOnly && !mcp;
    const cache = deps.cache;
    const key = new Request(`${url.origin}/__v/${env.CF_VERSION?.id ?? 'dev'}${url.pathname}${url.search}`);
    if (cacheable) {
      const hit = await cache.match(key);
      if (hit) return withCors(hit);
    }

    let response;
    try {
      response = await deps.backend(env, request);
    } catch (err) {
      return json(503, { error: 'unavailable', detail: 'the API container is starting; retry shortly' });
    }
    if (cacheable && response.status === 200) {
      const stored = new Response(response.clone().body, response);
      stored.headers.set('cache-control', `public, max-age=${EDGE_TTL_S}`);
      ctx.waitUntil(cache.put(key, stored));
    }
    return withCors(response);
  };
}
