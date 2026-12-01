// Shared HTTP bits: CORS and JSON answers.
export const CORS = {
  'access-control-allow-origin': '*',
  'access-control-allow-methods': 'GET, HEAD, POST, DELETE, OPTIONS',
  'access-control-allow-headers': 'content-type, accept, authorization, x-api-key, mcp-session-id, mcp-protocol-version, last-event-id, if-none-match',
  'access-control-expose-headers': 'mcp-session-id, etag, cache-control, retry-after',
  'access-control-max-age': '86400',
};

export function withCors(response) {
  const r = new Response(response.body, response);
  for (const [k, v] of Object.entries(CORS)) r.headers.set(k, v);
  return r;
}

export function json(status, body, headers = {}) {
  return withCors(Response.json(body, { status, headers: { 'cache-control': 'no-store', ...headers } }));
}
