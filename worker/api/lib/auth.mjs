// API-key auth: extract, verify against the store, cache the verdict
// briefly, and re-check the subscription once a day without blocking.
import { looksLikeKey, sha256Hex } from './crypto.mjs';
import { lookupConsent } from './services.mjs';

export const VERDICT_TTL_MS = 60_000;

export function extractKey(request) {
  const auth = request.headers.get('authorization');
  const m = auth && /^Bearer\s+(\S+)\s*$/i.exec(auth);
  return (m && m[1]) || request.headers.get('x-api-key')?.trim() || null;
}

export function createAuth({ store, now = Date.now, ttlMs = VERDICT_TTL_MS, cache = new Map(), inflight = new Set(), env, fetch: fetchFn }) {

  async function recheck(email, hash) {
    if (inflight.has(hash)) return;
    inflight.add(hash);
    try {
      const consent = await lookupConsent(email, env, fetchFn);
      if (consent === 'confirmed') await store.markChecked(hash, now());
      else if (consent === 'unconfirmed') {
        await store.revokeEmail(email, now());
        cache.delete(hash);
      }
      // 'error': leave the key as it is, try again at the next stale verdict.
    } catch (err) {
      console.error(`osshunt-keys: recheck failed: ${err?.name ?? 'error'}`);
    } finally {
      inflight.delete(hash);
    }
  }

  // -> { ok: true, hash, email } | { ok: false, reason: 'missing' | 'invalid' | 'unavailable' }
  async function authenticate(request, ctx) {
    const key = extractKey(request);
    if (!key) return { ok: false, reason: 'missing' };
    if (!looksLikeKey(key)) return { ok: false, reason: 'invalid' };
    const hash = await sha256Hex(key);
    const t = now();
    const hit = cache.get(hash);
    if (hit && hit.exp > t) return { ok: true, hash, email: hit.email };
    cache.delete(hash);
    let v;
    try {
      v = await store.verify(hash, t);
    } catch (err) {
      console.error(`osshunt-keys: store unavailable: ${err?.name ?? 'error'}`);
      return { ok: false, reason: 'unavailable' };
    }
    if (!v.valid) return { ok: false, reason: 'invalid' };
    cache.set(hash, { email: v.email, exp: t + ttlMs });
    if (v.needsCheck) ctx.waitUntil(recheck(v.email, hash));
    return { ok: true, hash, email: v.email };
  }

  return { authenticate, recheck };
}
