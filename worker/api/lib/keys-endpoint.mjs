// POST /v1/keys {"email": "..."}: request a key (first one or a lost one).
// The answer never depends on who the address is: a malformed body is 400,
// a rate-limited caller 429, everything else the same 202. The lookup, mint
// and mail happen after the response, in ctx.waitUntil.
import { isEmail, newKey, normalizeEmail, sha256Hex } from './crypto.mjs';
import { json } from './http.mjs';
import { lookupConsent, sendKeyEmail } from './services.mjs';

const MAX_BODY = 2048;

export const ACCEPTED = {
  status: 'accepted',
  message: 'If this address is a confirmed OSSHunt newsletter subscriber, an API key is on its way by email.',
};

export async function issueKey(email, deps) {
  const { env, store, fetch: fetchFn, now } = deps;
  const consent = await lookupConsent(email, env, fetchFn);
  if (consent !== 'confirmed') return 'skipped';
  const key = (deps.newKey ?? newKey)();
  // Mail first: when it fails nothing changes and the old key keeps working.
  if (!(await sendKeyEmail(email, key, env, fetchFn))) return 'unsent';
  await store.mint(email, await sha256Hex(key), now());
  return 'sent';
}

export async function handleKeyRequest(request, ctx, deps) {
  const { store, now } = deps;
  let email;
  try {
    const text = await request.text();
    if (text.length > MAX_BODY) throw new Error('too large');
    const body = JSON.parse(text);
    email = typeof body?.email === 'string' ? normalizeEmail(body.email) : '';
  } catch {
    email = '';
  }
  if (!isEmail(email)) {
    return json(400, { error: 'bad_request', message: 'Send JSON: {"email": "you@example.com"}.' });
  }
  const ip = request.headers.get('cf-connecting-ip') ?? 'unknown';
  const verdict = await store.rateLimit([`ip:${await sha256Hex(ip)}`, `email:${await sha256Hex(email)}`], now());
  if (!verdict.ok) {
    return json(
      429,
      { error: 'rate_limited', message: 'Too many key requests; try again later.', retry_after_s: verdict.retryAfterS },
      { 'retry-after': String(verdict.retryAfterS) },
    );
  }
  ctx.waitUntil(
    issueKey(email, deps).catch((err) => console.error(`osshunt-keys: issue failed: ${err?.name ?? 'error'}`)),
  );
  return json(202, ACCEPTED);
}
