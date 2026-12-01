import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { KeyStoreCore, HOUR_MS, DAY_MS } from '../worker/api/lib/store.mjs';
import { createApp } from '../worker/api/lib/app.mjs';
import { sha256Hex, newKey, looksLikeKey, normalizeAddress } from '../worker/api/lib/crypto.mjs';

const T0 = Date.UTC(2026, 0, 1);
const SECRETS = {
  AAARRR_LEADS_KEY: 'sk_test', LISTMONK_USER: 'u', LISTMONK_TOKEN: 't', LISTMONK_TX_TEMPLATE_ID: '7',
  CF_ACCESS_CLIENT_ID: 'cid', CF_ACCESS_CLIENT_SECRET: 'csec',
};

function sqlite() {
  const db = new DatabaseSync(':memory:');
  return {
    db,
    exec(q, ...b) {
      const st = db.prepare(q);
      if (/^\s*select/i.test(q)) return { toArray: () => st.all(...b) };
      st.run(...b);
      return { toArray: () => [] };
    },
  };
}

// consent: map email -> 'confirmed' | 'withdrawn' | 'unknown' | 'error500' | 'throw'
function harness(consent = {}) {
  const sql = sqlite();
  const core = new KeyStoreCore(sql);
  const clock = { t: T0 };
  const sent = [];
  const lookups = [];
  const gate = { p: null };
  const fetchFn = async (url, init) => {
    const body = JSON.parse(init.body);
    if (url.includes('/leads/lookup')) {
      lookups.push(body);
      if (gate.p) await gate.p;
      assert.equal(init.headers.authorization, 'Bearer sk_test');
      assert.equal(body.tenant, 'osshunt');
      const c = consent[body.email] ?? 'unknown';
      if (c === 'throw') throw new Error('down');
      if (c === 'error500') return new Response('x', { status: 500 });
      if (c === 'unknown') return Response.json({ error: { code: 'LEAD_NOT_FOUND' } }, { status: 404 });
      return Response.json({ id: 1, consent: { status: c } });
    }
    sent.push({ url, init, body });
    return Response.json({ data: true });
  };
  const cacheMap = new Map();
  const cache = {
    match: async (k) => cacheMap.get(k.url)?.clone(),
    put: async (k, v) => { cacheMap.set(k.url, v); },
  };
  let backendCalls = 0;
  const pending = [];
  const ctx = { waitUntil: (p) => pending.push(p) };
  const app = createApp({
    store: () => core, cache, fetch: fetchFn, now: () => clock.t,
    backend: async () => { backendCalls++; return Response.json({ exit_code: 0, data: { ok: 1 } }); },
  });
  const env = { ...SECRETS };
  const call = (path, init = {}) => app(new Request(`https://api.osshunt.com${path}`, init), env, ctx);
  const settle = async () => { await Promise.all(pending.splice(0)); };
  const requestKey = (email, ip = '1.1.1.1') => call('/v1/keys', {
    method: 'POST', headers: { 'cf-connecting-ip': ip, 'content-type': 'application/json' }, body: JSON.stringify({ email }),
  });
  const keyFromMail = (i = sent.length - 1) => sent[i].body.data.text.match(/osh_[A-Za-z0-9_-]{43}/)[0];
  return { sql, gate, core, clock, sent, lookups, call, settle, requestKey, keyFromMail, env, cacheMap, get backendCalls() { return backendCalls; }, consent };
}
const bearer = (k) => ({ headers: { authorization: `Bearer ${k}` } });

test('202 body identical for confirmed, unconfirmed, unknown', async () => {
  const h = harness({ 'a@x.io': 'confirmed', 'b@x.io': 'withdrawn' });
  const bodies = [];
  for (const e of ['a@x.io', 'b@x.io', 'c@x.io']) {
    const r = await h.requestKey(e);
    assert.equal(r.status, 202);
    bodies.push(await r.text());
  }
  await h.settle();
  assert.equal(new Set(bodies).size, 1);
  assert.equal(h.sent.length, 1);
});

test('malformed body is 400', async () => {
  const h = harness();
  for (const body of ['not json', '{}', '{"email":"nope"}', '{"email":5}']) {
    const r = await h.call('/v1/keys', { method: 'POST', body });
    assert.equal(r.status, 400);
  }
});

test('response does not wait for lookup (work runs in waitUntil)', async () => {
  const h = harness({ 'a@x.io': 'confirmed' });
  let open;
  h.gate.p = new Promise((r) => { open = r; });
  const r = await h.requestKey('a@x.io'); // resolves while the lookup is still blocked
  assert.equal(r.status, 202);
  assert.equal(h.sent.length, 0);
  open();
  await h.settle();
  assert.equal(h.sent.length, 1);
});

test('key mailed only inside tx data; stored hash only', async () => {
  const h = harness({ 'a@x.io': 'confirmed' });
  await h.requestKey('A@X.io ');
  await h.settle();
  const { url, init, body } = h.sent[0];
  const key = h.keyFromMail();
  assert.ok(looksLikeKey(key));
  assert.equal(url, 'https://lists.aaarrr.tools/api/tx');
  assert.equal(init.headers.authorization, 'token u:t');
  assert.equal(init.headers['cf-access-client-id'], 'cid');
  assert.equal(init.headers['cf-access-client-secret'], 'csec');
  assert.equal(body.subscriber_email, 'a@x.io');
  assert.equal(body.subscriber_mode, 'external');
  assert.equal(body.template_id, 7);
  assert.equal(body.from_email, 'OSSHunt <no-reply@osshunt.com>');
  const { data, ...rest } = body;
  assert.ok(!JSON.stringify(rest).includes(key), 'key outside data');
  assert.ok(data.html.includes(key) && data.text.includes(key));
  assert.ok(!data.subject.includes(key));
  const rows = JSON.stringify(h.sql.exec('SELECT * FROM keys').toArray());
  assert.ok(!rows.includes(key), 'raw key not stored');
  assert.ok(rows.includes(await sha256Hex(key)));
});

test('rotation revokes the old key', async () => {
  const h = harness({ 'a@x.io': 'confirmed' });
  await h.requestKey('a@x.io');
  await h.settle();
  const k1 = h.keyFromMail();
  assert.equal((await h.call('/v1/commands/catalog/info', bearer(k1))).status, 200);
  h.clock.t += 2 * 60_000; // past the verdict cache
  await h.requestKey('a@x.io', '2.2.2.2');
  await h.settle();
  const k2 = h.keyFromMail();
  assert.notEqual(k1, k2);
  h.clock.t += 2 * 60_000;
  assert.equal((await h.call('/v1/commands/catalog/info', bearer(k1))).status, 401);
  assert.equal((await h.call('/v1/commands/catalog/info', bearer(k2))).status, 200);
});

test('failed mail leaves the old key working', async () => {
  const h = harness({ 'a@x.io': 'confirmed' });
  await h.requestKey('a@x.io');
  await h.settle();
  const k1 = h.keyFromMail();
  delete h.env.LISTMONK_TOKEN;
  h.clock.t += 2 * 60_000;
  await h.requestKey('a@x.io', '3.3.3.3');
  await h.settle();
  assert.equal(h.sent.length, 1);
  assert.equal((await h.call('/v1/commands/catalog/info', bearer(k1))).status, 200);
});

test('missing secrets: still 202, nothing sent, auth still enforced', async () => {
  const h = harness({ 'a@x.io': 'confirmed' });
  h.env.AAARRR_LEADS_KEY = undefined;
  const r = await h.requestKey('a@x.io');
  await h.settle();
  assert.equal(r.status, 202);
  assert.equal(h.sent.length, 0);
  assert.equal((await h.call('/v1/commands/catalog/info')).status, 401);
});

for (const [name, mk] of [['ip', (i) => [`u${i}@x.io`, '9.9.9.9']], ['email', () => ['same@x.io', null]]]) {
  test(`rate limit per ${name}: 3/hour, boundary, then 15/day`, async () => {
    const h = harness();
    const req = (i) => { const [e, ip] = mk(i); return h.requestKey(e, ip ?? `10.0.0.${i}`); };
    for (let i = 0; i < 3; i++) assert.equal((await req(i)).status, 202, `request ${i}`);
    const blocked = await req(3);
    assert.equal(blocked.status, 429);
    const b = await blocked.json();
    assert.equal(b.retry_after_s, 3600);
    assert.equal(blocked.headers.get('retry-after'), '3600');
    h.clock.t += HOUR_MS - 1;
    assert.equal((await req(4)).status, 429, 'one ms before the window ends');
    h.clock.t += 1;
    assert.equal((await req(5)).status, 202, 'exactly one hour later');
    // fill the day: 3 per hour for further hours up to 15 total
    let total = 4; // 3 + 1 so far
    let hours = 0;
    while (total < 15) {
      h.clock.t += HOUR_MS;
      hours++;
      for (let i = 0; i < 3 && total < 15; i++, total++) assert.equal((await req(100 + total)).status, 202);
    }
    assert.ok(hours < 24);
    h.clock.t += HOUR_MS;
    assert.equal((await req(200)).status, 429, '16th within a day');
    h.clock.t += DAY_MS;
    assert.equal((await req(201)).status, 202, 'day later');
  });
}

test('auth required; public paths open; 401 explains', async () => {
  const h = harness();
  const r = await h.call('/v1/commands/catalog/info');
  assert.equal(r.status, 401);
  const b = await r.json();
  assert.match(b.get_a_key, /\/v1\/keys/);
  assert.equal((await h.call('/mcp', { method: 'POST', body: '{}' })).status, 401);
  assert.equal((await h.call('/v1/commands')).status, 401);
  assert.equal((await h.call('/openapi.json')).status, 200);
  assert.equal((await h.call('/healthz')).status, 200);
  assert.equal((await h.call('/v1/commands/catalog/info', { method: 'OPTIONS' })).status, 204);
  assert.equal((await h.call('/v1/commands/catalog/info', bearer('osh_bad'))).status, 401);
});

test('X-API-Key accepted', async () => {
  const h = harness({ 'a@x.io': 'confirmed' });
  await h.requestKey('a@x.io'); await h.settle();
  const r = await h.call('/mcp', { method: 'POST', body: '{}', headers: { 'x-api-key': h.keyFromMail() } });
  assert.equal(r.status, 200);
});

test('auth runs before the edge cache (cached response is not served keyless)', async () => {
  const h = harness({ 'a@x.io': 'confirmed' });
  await h.requestKey('a@x.io'); await h.settle();
  const k = h.keyFromMail();
  assert.equal((await h.call('/v1/commands/catalog/info?x=1', bearer(k))).status, 200);
  await h.settle();
  assert.ok(h.cacheMap.size > 0, 'response cached');
  assert.equal((await h.call('/v1/commands/catalog/info?x=1')).status, 401);
  assert.equal((await h.call('/v1/commands/catalog/info?x=1', bearer('osh_' + 'A'.repeat(43)))).status, 401);
});

test('keys never expire', async () => {
  const h = harness({ 'a@x.io': 'confirmed' });
  await h.requestKey('a@x.io'); await h.settle();
  const k = h.keyFromMail();
  for (let y = 1; y <= 5; y++) {
    h.clock.t += 365 * DAY_MS;
    assert.equal((await h.call('/v1/commands/catalog/info', bearer(k))).status, 200, `year ${y}`);
    await h.settle();
  }
});

test('daily re-check: withdrawal revokes, lookup error does not', async () => {
  const h = harness({ 'a@x.io': 'confirmed' });
  await h.requestKey('a@x.io'); await h.settle();
  const k = h.keyFromMail();
  const lookups = h.lookups.length;
  // within a day: no lookup
  h.clock.t += 2 * 60_000;
  await h.call('/v1/commands/catalog/info', bearer(k)); await h.settle();
  assert.equal(h.lookups.length, lookups);
  // a day later, lookup fails: key survives and the request is not blocked
  h.clock.t += DAY_MS;
  h.consent['a@x.io'] = 'error500';
  assert.equal((await h.call('/v1/commands/catalog/info', bearer(k))).status, 200);
  await h.settle();
  assert.equal(h.lookups.length, lookups + 1);
  h.clock.t += 2 * 60_000;
  h.consent['a@x.io'] = 'throw';
  assert.equal((await h.call('/v1/commands/catalog/info', bearer(k))).status, 200);
  await h.settle();
  h.clock.t += 2 * 60_000;
  assert.equal((await h.call('/v1/commands/catalog/info', bearer(k))).status, 200, 'still valid after errors');
  // consent withdrawn: this request still passes (not blocked), the next one is refused
  h.clock.t += 2 * 60_000;
  h.consent['a@x.io'] = 'withdrawn';
  assert.equal((await h.call('/v1/commands/catalog/info', bearer(k))).status, 200);
  await h.settle();
  h.clock.t += 2 * 60_000;
  assert.equal((await h.call('/v1/commands/catalog/info', bearer(k))).status, 401);
});

test('re-check that confirms resets the clock', async () => {
  const h = harness({ 'a@x.io': 'confirmed' });
  await h.requestKey('a@x.io'); await h.settle();
  const k = h.keyFromMail();
  const n = h.lookups.length;
  h.clock.t += DAY_MS + 1;
  await h.call('/v1/commands/catalog/info', bearer(k)); await h.settle();
  h.clock.t += 2 * 60_000;
  await h.call('/v1/commands/catalog/info', bearer(k)); await h.settle();
  assert.equal(h.lookups.length, n + 1);
});

test('newKey: 32 random bytes, osh_ prefix', () => {
  const k = newKey();
  assert.match(k, /^osh_[A-Za-z0-9_-]{43}$/);
  assert.notEqual(k, newKey());
});

test('request budget is counted per key, public paths per ip', async () => {
  const h = harness({ 'a@x.io': 'confirmed' });
  await h.requestKey('a@x.io'); await h.settle();
  const k = h.keyFromMail();
  const seen = [];
  h.env.LIMITER = { limit: async ({ key }) => { seen.push(key); return { success: true }; } };
  await h.call('/v1/commands/catalog/info', { headers: { authorization: `Bearer ${k}`, 'cf-connecting-ip': '9.9.9.9' } });
  await h.call('/healthz', { headers: { 'cf-connecting-ip': '9.9.9.9' } });
  assert.deepEqual(seen, [`key:${await sha256Hex(k)}`, '9.9.9.9']);
  h.env.LIMITER = { limit: async () => ({ success: false }) };
  assert.equal((await h.call('/v1/commands/catalog/info', bearer(k))).status, 429);
});

// ---- per-key address limit (global, in the store) ----

async function keyHarness() {
  const h = harness({ 'a@x.io': 'confirmed' });
  await h.requestKey('a@x.io', '7.7.7.7'); await h.settle();
  const key = h.keyFromMail();
  const touches = [];
  const real = h.core.touchAddress.bind(h.core);
  h.core.touchAddress = (...a) => { touches.push(a); return real(...a); };
  const from = (ip) => h.call('/v1/commands/catalog/info', { headers: { authorization: `Bearer ${key}`, 'cf-connecting-ip': ip } });
  return { h, key, from, touches };
}
const TEN_MIN = 10 * 60 * 1000;

test('address limit: 3 addresses ok, 4th refused with 429 key_ip_limit', async () => {
  const { h, from } = await keyHarness();
  for (const ip of ['1.1.1.1', '2.2.2.2', '3.3.3.3']) assert.equal((await from(ip)).status, 200, ip);
  const r = await from('4.4.4.4');
  assert.equal(r.status, 429);
  assert.equal((await r.json()).error, 'key_ip_limit');
  assert.equal(r.headers.get('retry-after'), '600');
  // already-seen addresses keep working
  assert.equal((await from('2.2.2.2')).status, 200);
  h.clock.t += 61_000; // pair cache expired, window still full
  assert.equal((await from('2.2.2.2')).status, 200, 'seen address reaches the store and passes');
  assert.equal((await from('4.4.4.4')).status, 429);
});

test('address limit: refused address passes once the oldest ages out; retry-after counts down', async () => {
  const { h, from } = await keyHarness();
  await from('1.1.1.1');
  h.clock.t += 60_000; await from('2.2.2.2');
  h.clock.t += 60_000; await from('3.3.3.3');
  h.clock.t += 60_000;
  const r = await from('4.4.4.4');
  assert.equal(r.status, 429);
  assert.equal(r.headers.get('retry-after'), String(7 * 60), 'oldest (1.1.1.1) frees in 10min - 3min');
  h.clock.t += 7 * 60_000 - 1;
  assert.equal((await from('4.4.4.4')).status, 429, 'one ms before the oldest ages out');
  h.clock.t += 1;
  assert.equal((await from('4.4.4.4')).status, 200, 'oldest aged out');
});

test('address limit: refusal does not revoke the key', async () => {
  const { h, from, key } = await keyHarness();
  for (const ip of ['1.1.1.1', '2.2.2.2', '3.3.3.3', '4.4.4.4', '5.5.5.5']) await from(ip);
  assert.equal(h.sql.db.prepare('SELECT COUNT(*) AS n FROM keys WHERE revoked_at IS NOT NULL').get().n, 0);
  assert.equal((await from('1.1.1.1')).status, 200);
  h.clock.t += TEN_MIN + 1;
  assert.equal((await from('9.9.9.9')).status, 200);
  assert.ok(key);
});

test('address limit: IPv6 in one /64 counts once, different /64s count separately', async () => {
  const { from } = await keyHarness();
  assert.equal((await from('2001:db8:1:1::1')).status, 200);
  assert.equal((await from('2001:db8:1:1:aaaa:bbbb:cccc:dddd')).status, 200);
  assert.equal((await from('2001:0db8:0001:0001:0:0:0:2')).status, 200);
  assert.equal((await from('2001:db8:1:2::1')).status, 200);
  assert.equal((await from('2001:db8:1:3::1')).status, 200);
  assert.equal((await from('2001:db8:1:4::1')).status, 429, 'fourth distinct /64');
  assert.equal((await from('2001:db8:1:1::99')).status, 200, 'first /64 still fine');
  assert.equal(normalizeAddress('2001:DB8:1:1::1'), normalizeAddress('2001:db8:1:1:ffff::1'));
  assert.equal(normalizeAddress('1.2.3.4'), '1.2.3.4');
  assert.notEqual(normalizeAddress('2001:db8:1:1::1'), normalizeAddress('2001:db8:1:2::1'));
});

test('address limit: a cached pair skips the store for 60s, then asks again', async () => {
  const { h, from, touches } = await keyHarness();
  await from('1.1.1.1'); await from('1.1.1.1'); await from('1.1.1.1');
  assert.equal(touches.length, 1);
  h.clock.t += 59_000; await from('1.1.1.1');
  assert.equal(touches.length, 1, 'still cached');
  h.clock.t += 1_000; await from('1.1.1.1');
  assert.equal(touches.length, 2, 'cache expired');
  await from('2.2.2.2');
  assert.equal(touches.length, 3, 'new pair costs a call');
});

test('address limit: only hashes are stored, never the address', async () => {
  const { h, from } = await keyHarness();
  await from('203.0.113.9');
  const rows = h.sql.db.prepare('SELECT * FROM key_addresses').all();
  assert.equal(rows.length, 1);
  assert.ok(!JSON.stringify(rows).includes('203.0.113.9'));
  assert.match(rows[0].addr_hash, /^[0-9a-f]{64}$/);
});

test('address limit: public paths and 401s do not count addresses', async () => {
  const { h, touches } = await keyHarness();
  await h.call('/healthz', { headers: { 'cf-connecting-ip': '1.1.1.1' } });
  await h.call('/v1/commands/catalog/info', { headers: { 'cf-connecting-ip': '1.1.1.1' } });
  assert.equal(touches.length, 0);
});

test('key email: CLI line reads the key from stdin, never as an argument', async () => {
  const { keyMessage } = await import('../worker/api/lib/services.mjs');
  const key = newKey();
  const { text, html } = keyMessage(key);
  for (const body of [text, html]) {
    assert.ok(!body.includes(`config set api-key ${key}`), 'key passed as an argument');
    assert.ok(body.includes('config set api-key &lt; keyfile') || body.includes('config set api-key < keyfile'));
  }
});
