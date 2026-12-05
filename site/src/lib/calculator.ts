import { getCollection } from './content';
import { CHECKED } from './home';
import { shortName } from './names';
import {
  bestAlternative,
  DEFAULT_TOOLS,
  TEASER_TOOLS,
  type CalcAlt,
  type CalcTool,
  type Fit,
} from './calculator-core';

export { CHECKED };

/**
 * Build-time data for the calculator islands: every paid tool with its entry per-seat monthly USD
 * price (null unless the catalog has one) and the alternative that stands in for it in the swap list.
 * Held-back tiers are already filtered out by getCollection.
 */
export async function calculatorData() {
  const [cats, prods, maps] = await Promise.all([
    getCollection('categories'),
    getCollection('products'),
    getCollection('alternatives'),
  ]);
  const P = new Map(prods.map((p) => [p.data.id, p.data]));
  const rank = new Map(cats.map((c) => [c.data.id, c.data.audienceRank]));
  const reach = (categories: string[]) => Math.min(...categories.map((c) => rank.get(c) ?? 999));

  const rows = prods
    .map((p) => p.data)
    .filter((p) => p.kind === 'paid')
    .map((p) => {
      const pr = p.pricing;
      const price =
        pr.unit === 'seat' && pr.period === 'month' && pr.currency === 'USD' && pr.entryAmount != null
          ? (pr.entryAmount as number)
          : null;
      const cands = maps
        .filter((m) => m.data.from === p.id)
        .flatMap((m) => {
          const a = P.get(m.data.to);
          return a && a.kind === 'oss'
            ? [{ id: a.id as string, name: shortName(a.name), tier: a.tier as string, fit: m.data.fit as Fit, pair: m.data.id as string }]
            : [];
        });
      const alt: CalcAlt | null = bestAlternative(cands);
      return { id: p.id as string, name: p.name as string, price, alt, r: reach(p.categories) };
    })
    .sort((a, b) => {
      // Default picks first, then highest-reach categories, then name.
      const da = DEFAULT_TOOLS.indexOf(a.id);
      const db = DEFAULT_TOOLS.indexOf(b.id);
      if ((da >= 0) !== (db >= 0)) return da >= 0 ? -1 : 1;
      return da - db || a.r - b.r || a.name.localeCompare(b.name, 'en');
    });

  const tools: CalcTool[] = rows.map(({ r: _r, ...t }) => t);
  const known = new Set(tools.map((t) => t.id));
  for (const id of [...DEFAULT_TOOLS, ...TEASER_TOOLS]) {
    if (!known.has(id)) throw new Error(`calculator pick ${id} is not a paid tool`);
  }
  return { tools, checked: CHECKED };
}
