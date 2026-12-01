// Key and address helpers. Pure: no storage, no network.
const enc = new TextEncoder();

export const KEY_PREFIX = 'osh_';
// 32 random bytes as base64url (43 chars).
const KEY_RE = /^osh_[A-Za-z0-9_-]{43}$/;
const EMAIL_RE = /^[^\s@<>()[\],;:"\\]+@[^\s@<>()[\],;:"\\]+\.[^\s@<>()[\],;:"\\]+$/;

export function normalizeEmail(email) {
  return String(email).trim().toLowerCase();
}

export function isEmail(email) {
  return typeof email === 'string' && email.length <= 254 && EMAIL_RE.test(email);
}

export function looksLikeKey(key) {
  return typeof key === 'string' && KEY_RE.test(key);
}

export async function sha256Hex(text) {
  const d = await crypto.subtle.digest('SHA-256', enc.encode(text));
  return [...new Uint8Array(d)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

export function newKey(random = (n) => crypto.getRandomValues(new Uint8Array(n))) {
  const bytes = random(32);
  let bin = '';
  for (const b of bytes) bin += String.fromCharCode(b);
  const b64 = btoa(bin).replaceAll('+', '-').replaceAll('/', '_').replaceAll('=', '');
  return KEY_PREFIX + b64;
}
