// Pure calculator logic shared by the build-time loader and the browser islands. No Astro imports here.

export type Fit = 'drop-in' | 'partial' | 'different-approach';

export interface CalcAlt {
  id: string;
  name: string;
  tier: string;
  fit: Fit;
  /** Mapping id, the /compare/<pair>/ route. */
  pair: string;
}

export interface CalcTool {
  id: string;
  name: string;
  /** Entry price per seat per month in USD; null when the catalog has no verified per-seat USD price. */
  price: number | null;
  alt: CalcAlt | null;
}

export const FIT_LABEL: Record<Fit, string> = {
  'drop-in': 'Drop-in',
  partial: 'Partial fit',
  'different-approach': 'Different approach',
};

// Selection shown when /calculator/ opens without a query string.
export const DEFAULT_TOOLS = ['slack', 'zoom', 'salesforce', '1password', 'docusign', 'zendesk'];
export const DEFAULT_SEATS = 50;
// Mobile home teaser: five popular tools, the first three preselected, priced at 10 seats.
export const TEASER_TOOLS = ['slack', 'zoom', 'salesforce', 'docusign', 'zendesk'];
export const TEASER_PICKED = ['slack', 'zoom', 'salesforce'];
export const TEASER_SEATS = 10;
export const MAX_SEATS = 99999;

const FIT_RANK: Record<Fit, number> = { 'drop-in': 0, partial: 1, 'different-approach': 2 };
const TIER_RANK: Record<string, number> = { A: 0, B: 1, C: 2, S: 3, U: 4 };
const isOpen = (tier: string) => tier === 'A' || tier === 'B' || tier === 'C';

/**
 * Which open-source alternative stands in for a paid tool in the swap list. Deterministic:
 * 1. only OSI-open candidates (tier A, B or C) compete; source-available ones (S) are used only
 *    when a tool has no open candidate at all;
 * 2. best fit first: drop-in, then partial, then different approach;
 * 3. then best paid-feature tier: A, then B, then C;
 * 4. then name, A to Z.
 */
export function bestAlternative<T extends { tier: string; fit: Fit; name: string }>(cands: T[]): T | null {
  const pool = cands.some((c) => isOpen(c.tier)) ? cands.filter((c) => isOpen(c.tier)) : cands;
  return (
    [...pool].sort(
      (a, b) =>
        FIT_RANK[a.fit] - FIT_RANK[b.fit] ||
        (TIER_RANK[a.tier] ?? 9) - (TIER_RANK[b.tier] ?? 9) ||
        a.name.localeCompare(b.name, 'en'),
    )[0] ?? null
  );
}

export const dollars = (n: number) => `$${Math.round(n).toLocaleString('en-US')}`;
export const unitPrice = (n: number) => `$${n.toFixed(2)}`;
export const yearlyCost = (price: number | null, seats: number) => (price == null ? 0 : price * seats * 12);

const WORDS = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];
export const countWord = (n: number) => WORDS[n] ?? String(n);
export const plural = (n: number, one: string, many: string) => (n === 1 ? one : many);

export interface Summary {
  count: number;
  /** Selected tools that have a verified price and an alternative, i.e. the ones in the total. */
  total: number;
  partial: number;
  unpriced: CalcTool[];
}

export function summarize(selected: CalcTool[], seats: number): Summary {
  let total = 0;
  let partial = 0;
  const unpriced: CalcTool[] = [];
  for (const t of selected) {
    if (t.price == null) unpriced.push(t);
    else total += yearlyCost(t.price, seats);
    if (t.alt?.fit === 'partial') partial += 1;
  }
  return { count: selected.length, total, partial, unpriced };
}

export function caveat(partial: number): string {
  const base = "Hosting, admin time and each project's paid-feature limits are not counted.";
  if (partial === 0) return `${base} Fit is not feature parity.`;
  const w = countWord(partial);
  return `${base} ${w[0].toUpperCase()}${w.slice(1)} partial ${plural(partial, 'fit', 'fits')}, not feature parity.`;
}

export function parseSeats(raw: string | null | undefined, fallback: number): number {
  const n = Number.parseInt(raw ?? '', 10);
  return Number.isFinite(n) && n >= 1 ? Math.min(n, MAX_SEATS) : fallback;
}

/** `?tools=slack,zoom&seats=50`. Unknown ids are dropped; a missing `tools` key means the defaults. */
export function parseCalcUrl(search: string, valid: Set<string>, defaults: { tools: string[]; seats: number }) {
  const p = new URLSearchParams(search);
  const raw = p.get('tools');
  const tools =
    raw == null
      ? defaults.tools.filter((id) => valid.has(id))
      : [...new Set(raw.split(',').map((s) => s.trim()).filter((s) => valid.has(s)))];
  return { tools, seats: parseSeats(p.get('seats'), defaults.seats) };
}

export const calcHref = (ids: string[], seats: number) =>
  `/calculator/?tools=${ids.map(encodeURIComponent).join(',')}&seats=${seats}`;

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
/** Search haystack: display name plus catalog id (the id carries the slug spelling, e.g. ms-teams). */
export function haystack(t: { id: string; name: string }): string {
  const n = norm(t.name);
  const i = norm(t.id);
  return n === i ? n : `${n} ${i}`;
}
export function matchesQuery(t: { id: string; name: string }, query: string): boolean {
  const q = norm(query);
  return q === '' || haystack(t).includes(q);
}
