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

// Client address as counted per key: IPv4 as is, IPv6 reduced to its /64
// (privacy addresses rotate inside a /64), lower-case. Anything that does
// not parse is kept as given, so it still counts as one address.
export function normalizeAddress(ip) {
  const raw = String(ip ?? '').trim().toLowerCase().split('%')[0];
  if (!raw.includes(':')) return raw || 'unknown';
  let text = raw;
  const v4 = /^(.*:)(\d{1,3}(?:\.\d{1,3}){3})$/.exec(text);
  if (v4) {
    const o = v4[2].split('.').map(Number);
    if (o.some((n) => n > 255)) return raw;
    const hex = (a, b) => ((a << 8) | b).toString(16);
    text = `${v4[1]}${hex(o[0], o[1])}:${hex(o[2], o[3])}`;
  }
  const halves = text.split('::');
  if (halves.length > 2) return raw;
  const head = halves[0] ? halves[0].split(':') : [];
  const tail = halves.length === 2 && halves[1] ? halves[1].split(':') : [];
  const fill = halves.length === 2 ? 8 - head.length - tail.length : 0;
  const groups = [...head, ...Array(Math.max(fill, 0)).fill('0'), ...tail];
  if (groups.length !== 8 || groups.some((g) => !/^[0-9a-f]{1,4}$/.test(g))) return raw;
  return groups.slice(0, 4).map((g) => g.replace(/^0+(?=.)/, '')).join(':') + '::/64';
}

// Stored in place of the address. The salt is fixed in code so a hash is
// the same across deploys.
const ADDRESS_SALT = 'osshunt-key-address-v1:';
export const hashAddress = (normalized) => sha256Hex(ADDRESS_SALT + normalized);
