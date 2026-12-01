// The two outside services: the AAARRR lead lookup (is this address a
// confirmed subscriber) and listmonk (mail the key). `fetch` is injected.
const TENANT = 'osshunt';
const TIMEOUT_MS = 8000;
const LOOKUP_URL = 'https://console.aaarrr.tools/api/v1/leads/lookup';
const DEFAULT_LISTMONK = 'https://lists.aaarrr.tools';
const FROM = 'OSSHunt <no-reply@osshunt.com>';

const signal = () => (typeof AbortSignal.timeout === 'function' ? AbortSignal.timeout(TIMEOUT_MS) : undefined);

// 'confirmed' | 'unconfirmed' | 'error'. Only a definite answer counts as
// unconfirmed: 200 with a consent that is not confirmed, or 404 LEAD_NOT_FOUND.
// A network failure or any other status is 'error', never a withdrawal.
export async function lookupConsent(email, env, fetchFn) {
  if (!env.AAARRR_LEADS_KEY) {
    console.error('osshunt-keys: AAARRR_LEADS_KEY is not set; cannot confirm subscribers');
    return 'error';
  }
  try {
    const r = await fetchFn(env.AAARRR_LOOKUP_URL || LOOKUP_URL, {
      method: 'POST',
      headers: { 'content-type': 'application/json', authorization: `Bearer ${env.AAARRR_LEADS_KEY}` },
      body: JSON.stringify({ email, tenant: TENANT }),
      signal: signal(),
    });
    if (r.status === 200) {
      const body = await r.json();
      return body?.consent?.status === 'confirmed' ? 'confirmed' : 'unconfirmed';
    }
    if (r.status === 404) {
      const body = await r.json().catch(() => null);
      const code = body?.error?.code ?? body?.code;
      if (code === 'LEAD_NOT_FOUND') return 'unconfirmed';
    }
    console.error(`osshunt-keys: lead lookup answered ${r.status}`);
    return 'error';
  } catch (err) {
    console.error(`osshunt-keys: lead lookup failed: ${err?.name ?? 'error'}`);
    return 'error';
  }
}

export function keyMessage(key) {
  const subject = 'Your OSSHunt API key';
  const text = [
    'Your OSSHunt API key:',
    '',
    key,
    '',
    'Send it as a header on every request:',
    `  Authorization: Bearer ${key}`,
    '',
    'CLI:',
    `  export OSSHUNT_API_KEY=${key}`,
    '  or save it: put the key in a file, then  osshunt config set api-key < keyfile',
    '  (the key is read from stdin, so it stays out of shell history)',
    '',
    'MCP (streamable HTTP), in your host config:',
    `  { "mcpServers": { "osshunt": { "type": "http", "url": "https://api.osshunt.com/mcp", "headers": { "Authorization": "Bearer ${key}" } } } }`,
    '',
    'Requesting a key again for this address replaces this one: the old key stops working.',
    'The key works while you stay subscribed to the OSSHunt newsletter.',
    'Docs: https://github.com/jadb/osshunt/blob/main/docs/api.md',
  ].join('\n');
  const html = [
    '<p>Your OSSHunt API key:</p>',
    `<p><code>${key}</code></p>`,
    '<p>Send it as a header on every request:</p>',
    `<pre>Authorization: Bearer ${key}</pre>`,
    '<p>CLI:</p>',
    `<pre>export OSSHUNT_API_KEY=${key}</pre>`,
    '<p>Or save it: put the key in a file, then run <code>osshunt config set api-key &lt; keyfile</code> (the key is read from stdin, so it stays out of shell history).</p>',
    '<p>MCP (streamable HTTP), in your host config:</p>',
    `<pre>{ "mcpServers": { "osshunt": { "type": "http", "url": "https://api.osshunt.com/mcp", "headers": { "Authorization": "Bearer ${key}" } } } }</pre>`,
    '<p>Requesting a key again for this address replaces this one: the old key stops working.<br>',
    'The key works while you stay subscribed to the OSSHunt newsletter.</p>',
    '<p><a href="https://github.com/jadb/osshunt/blob/main/docs/api.md">API docs</a></p>',
  ].join('\n');
  return { subject, html, text };
}

// listmonk renders `subject` and `altbody` of a request as Go templates, so
// the key (and all content) travels only in `data`, which the pass-through
// template prints as is. Returns true when listmonk accepted the message.
export async function sendKeyEmail(email, key, env, fetchFn) {
  const missing = ['LISTMONK_USER', 'LISTMONK_TOKEN', 'LISTMONK_TX_TEMPLATE_ID', 'CF_ACCESS_CLIENT_ID', 'CF_ACCESS_CLIENT_SECRET']
    .filter((n) => !env[n]);
  if (missing.length) {
    console.error(`osshunt-keys: missing ${missing.join(', ')}; cannot send keys`);
    return false;
  }
  const templateId = Number.parseInt(env.LISTMONK_TX_TEMPLATE_ID, 10);
  if (!Number.isInteger(templateId)) {
    console.error('osshunt-keys: LISTMONK_TX_TEMPLATE_ID is not a number');
    return false;
  }
  const base = String(env.LISTMONK_URL || DEFAULT_LISTMONK).replace(/\/+$/, '');
  try {
    const r = await fetchFn(`${base}/api/tx`, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        authorization: `token ${env.LISTMONK_USER}:${env.LISTMONK_TOKEN}`,
        'cf-access-client-id': env.CF_ACCESS_CLIENT_ID,
        'cf-access-client-secret': env.CF_ACCESS_CLIENT_SECRET,
      },
      body: JSON.stringify({
        subscriber_email: email,
        subscriber_mode: 'external',
        template_id: templateId,
        from_email: FROM,
        content_type: 'html',
        altbody: '{{ .Tx.Data.text }}',
        data: keyMessage(key),
      }),
      signal: signal(),
    });
    if (!r.ok) console.error(`osshunt-keys: listmonk answered ${r.status}`);
    return r.ok;
  } catch (err) {
    console.error(`osshunt-keys: listmonk failed: ${err?.name ?? 'error'}`);
    return false;
  }
}
