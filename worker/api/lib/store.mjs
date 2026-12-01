// The key store logic, over a SQLite handle shaped like a Durable Object's
// `ctx.storage.sql` (`exec(query, ...bindings)` with `.toArray()`). Every
// method is synchronous, so inside a Durable Object each one is atomic.
// Only key hashes are stored.
export const HOUR_MS = 60 * 60 * 1000;
export const DAY_MS = 24 * HOUR_MS;
export const LIMITS = { hour: 3, day: 15 };
export const RECHECK_MS = DAY_MS;
// Distinct client addresses one key may use inside the window.
export const ADDRESS_WINDOW_MS = 10 * 60 * 1000;
export const ADDRESS_LIMIT = 3;

export class KeyStoreCore {
  #sql;

  constructor(sql) {
    this.#sql = sql;
    sql.exec(`CREATE TABLE IF NOT EXISTS keys (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT NOT NULL,
      key_hash TEXT NOT NULL UNIQUE,
      created_at INTEGER NOT NULL,
      last_checked_at INTEGER NOT NULL,
      revoked_at INTEGER
    )`);
    sql.exec('CREATE INDEX IF NOT EXISTS keys_email ON keys (email)');
    sql.exec(`CREATE TABLE IF NOT EXISTS rate_hits (
      subject TEXT NOT NULL,
      at INTEGER NOT NULL
    )`);
    sql.exec('CREATE INDEX IF NOT EXISTS rate_hits_subject ON rate_hits (subject, at)');
    sql.exec(`CREATE TABLE IF NOT EXISTS key_addresses (
      key_hash TEXT NOT NULL,
      addr_hash TEXT NOT NULL,
      last_at INTEGER NOT NULL,
      PRIMARY KEY (key_hash, addr_hash)
    )`);
  }

  #rows(query, ...bindings) {
    return this.#sql.exec(query, ...bindings).toArray();
  }

  // Admit one request counted against every subject, or refuse it without
  // counting. A subject is over when it already holds `hour` hits in the last
  // hour or `day` in the last day (sliding window: a hit frees its slot
  // exactly one window after it was made).
  rateLimit(subjects, now) {
    let retryMs = 0;
    for (const subject of subjects) {
      for (const [windowMs, max] of [[HOUR_MS, LIMITS.hour], [DAY_MS, LIMITS.day]]) {
        const hits = this.#rows(
          'SELECT at FROM rate_hits WHERE subject = ? AND at > ? ORDER BY at ASC', subject, now - windowMs,
        );
        if (hits.length >= max) {
          // The request fits again once enough old hits expire to leave `max - 1`.
          const frees = hits[hits.length - max].at + windowMs - now;
          retryMs = Math.max(retryMs, frees);
        }
      }
    }
    if (retryMs > 0) return { ok: false, retryAfterS: Math.max(1, Math.ceil(retryMs / 1000)) };
    for (const subject of subjects) this.#sql.exec('INSERT INTO rate_hits (subject, at) VALUES (?, ?)', subject, now);
    this.#sql.exec('DELETE FROM rate_hits WHERE at <= ?', now - DAY_MS);
    return { ok: true };
  }

  // One request of a key from an address (hash). A key may use ADDRESS_LIMIT
  // distinct addresses inside the sliding ADDRESS_WINDOW_MS; an address seen
  // in the window always passes, a new one is refused while the window is
  // full, until the least recently seen address ages out. Never revokes.
  touchAddress(keyHash, addrHash, now) {
    const since = now - ADDRESS_WINDOW_MS;
    this.#sql.exec('DELETE FROM key_addresses WHERE key_hash = ? AND last_at <= ?', keyHash, since);
    const rows = this.#rows('SELECT addr_hash, last_at FROM key_addresses WHERE key_hash = ? ORDER BY last_at ASC', keyHash);
    const known = rows.some((r) => r.addr_hash === addrHash);
    if (!known && rows.length >= ADDRESS_LIMIT) {
      const retryMs = rows[0].last_at + ADDRESS_WINDOW_MS - now;
      return { ok: false, retryAfterS: Math.max(1, Math.ceil(retryMs / 1000)) };
    }
    this.#sql.exec(
      'INSERT INTO key_addresses (key_hash, addr_hash, last_at) VALUES (?, ?, ?) ON CONFLICT (key_hash, addr_hash) DO UPDATE SET last_at = excluded.last_at',
      keyHash, addrHash, now,
    );
    return { ok: true };
  }

  // New key for an address; any earlier key of the address stops working.
  mint(email, keyHash, now) {
    this.#sql.exec('UPDATE keys SET revoked_at = ? WHERE email = ? AND revoked_at IS NULL', now, email);
    this.#sql.exec(
      'INSERT INTO keys (email, key_hash, created_at, last_checked_at) VALUES (?, ?, ?, ?)',
      email, keyHash, now, now,
    );
  }

  verify(keyHash, now) {
    const [row] = this.#rows('SELECT email, last_checked_at, revoked_at FROM keys WHERE key_hash = ?', keyHash);
    if (!row || row.revoked_at != null) return { valid: false };
    return { valid: true, email: row.email, needsCheck: now - row.last_checked_at > RECHECK_MS };
  }

  markChecked(keyHash, now) {
    this.#sql.exec('UPDATE keys SET last_checked_at = ? WHERE key_hash = ?', now, keyHash);
  }

  revokeEmail(email, now) {
    this.#sql.exec('UPDATE keys SET revoked_at = ? WHERE email = ? AND revoked_at IS NULL', now, email);
  }
}
