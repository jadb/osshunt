import { getCollection } from './content';
import { LOGOS } from './logos';
import { shortName } from './names';

export const CHECKED = '2026-10-21';

export type Fit = 'drop-in' | 'partial' | 'different-approach';
export const FIT_LABEL: Record<Fit, string> = {
  'drop-in': 'Drop-in',
  partial: 'Partial',
  'different-approach': 'Different approach',
};

const FIT_ORDER: Record<string, number> = { 'drop-in': 0, partial: 1, 'different-approach': 2 };
const TIER_ORDER: Record<string, number> = { A: 0, B: 1, C: 2, S: 3 };
const OPEN_TIERS = new Set(['A', 'B', 'C']);

export function byFit(
  x: { fit: string; tier: string; name: string },
  y: { fit: string; tier: string; name: string },
) {
  return (
    (FIT_ORDER[x.fit] ?? 9) - (FIT_ORDER[y.fit] ?? 9) ||
    (TIER_ORDER[x.tier] ?? 9) - (TIER_ORDER[y.tier] ?? 9) ||
    x.name.localeCompare(y.name, 'en')
  );
}

export function categoryAltList(
  categoryId: string,
  paidIds: Set<string>,
  maps: { data: { from: string; to: string; fit: string } }[],
  P: Map<string, any>,
) {
  const best = new Map<string, { id: string; name: string; tier: string; fit: Fit }>();
  for (const m of maps) {
    if (!paidIds.has(m.data.from)) continue;
    const a = P.get(m.data.to);
    if (!a || a.kind !== 'oss' || !a.categories?.includes(categoryId)) continue;
    if (!OPEN_TIERS.has(a.tier) || a.osi !== true) continue;
    const fit = m.data.fit as Fit;
    const prev = best.get(a.id);
    if (!prev || (FIT_ORDER[fit] ?? 9) < (FIT_ORDER[prev.fit] ?? 9)) {
      best.set(a.id, { id: a.id, name: a.name, tier: a.tier, fit });
    }
  }
  return [...best.values()].sort(byFit);
}

// Samples shown in the hero; chip is the short label. Every mapped alternative becomes a sheet, two per page.
const SCENES = [
  { id: 'slack', chip: 'Slack' },
  { id: 'microsoft-teams', chip: 'Teams' },
  { id: 'notion', chip: 'Notion' },
  { id: 'firebase', chip: 'Firebase' },
  { id: '1password', chip: '1Password' },
  { id: 'figma', chip: 'Figma' },
  { id: 'postman', chip: 'Postman' },
  { id: 'datadog', chip: 'Datadog' },
  { id: 'zoom', chip: 'Zoom' },
  { id: 'dropbox', chip: 'Dropbox' },
  { id: 'hubspot', chip: 'HubSpot' },
  { id: 'shopify', chip: 'Shopify' },
] as const;
const PAGE = 2;

const PERIOD_SHORT: Record<string, string> = {
  month: 'mo',
  year: 'yr',
};

const money = (p: { entryAmount: number | null; currency: string; unit: string; period: string; model: string }) => {
  if (p.entryAmount == null) {
    return p.model === 'usage' ? 'Usage-based' : p.period === 'quote' ? 'Quote only' : 'Not established';
  }
  const unit = p.unit === 'seat' ? 'seat' : p.unit;
  return `${p.currency} ${p.entryAmount.toLocaleString('en-US', { minimumFractionDigits: p.entryAmount % 1 ? 2 : 0 })} / ${unit} / ${p.period === 'year' ? 'yr' : p.period}`;
};

function matchingPricingTier(inc: any) {
  const tiers: any[] = inc.profile?.pricingTiers ?? [];
  const amt = inc.pricing?.entryAmount;
  if (amt != null) {
    const match = tiers.find(
      (t) =>
        t?.name &&
        ((t.annualPrice != null && Math.abs(t.annualPrice / 12 - amt) < 0.02) ||
          (t.monthlyPrice != null && Math.abs(t.monthlyPrice - amt) < 0.02)),
    );
    if (match) return match;
  }
  return tiers.find((t) => Boolean(t?.name)) ?? null;
}

export function formatPriceLabel(inc: any): string {
  const p = inc.pricing;
  if (!p || p.entryAmount == null) return money(p);
  const tier = matchingPricingTier(inc);
  const tierName = tier?.name as string | undefined;
  const amt = p.entryAmount.toLocaleString('en-US', {
    minimumFractionDigits: p.entryAmount % 1 ? 2 : 0,
  });
  const unit = tier?.unit && tier.unit.length <= 14 ? tier.unit : p.unit;
  const period = PERIOD_SHORT[p.period] ?? p.period;
  const billing = p.billing && p.billing !== 'quote' ? ` · ${p.billing}` : '';
  const core = `${p.currency} ${amt} / ${unit} / ${period}${billing}`;
  return tierName ? `${tierName} · ${core}` : core;
}

export function summarizeLimits(a: any): string | null {
  const rawList: string[] = Array.isArray(a)
    ? a
    : Array.isArray(a?.locked) && a.locked.length > 0
      ? a.locked
      : Array.isArray(a?.profile?.alternativeDetails?.paidTierLimits)
        ? a.profile.alternativeDetails.paidTierLimits
        : [];
  if (rawList.length === 0) return null;

  const parts: string[] = [];
  for (const raw of rawList) {
    let s = String(raw).split(';')[0].trim().replace(/\.$/, '');
    s = s
      .replace(/\s+(?:excluded|removed) from [^,;]+$/i, '')
      .replace(/\s+requires? (?:an? )?(?:Pro|Professional|Premium|Enterprise|paid|commercial)[^,;]*$/i, '')
      .replace(
        /^(?:Premium Enterprise self-hosted edition|Business license gates|Enterprise self-host adds|ESS Pro adds|Current commercial self-hosted server free tier is limited to|Community documented for up to|Commercial hosted Enhanced offering advertises|Official enterprise page says|Community on-premises edition has)\s*:?\s*/i,
        '',
      );
    s = s.replace(/\s+and\s+/i, ', ').replace(/\bGroup calling\b/i, 'Group calls');
    for (const seg of s.split(',')) {
      const clean = seg.trim();
      if (clean) parts.push(clean);
    }
  }

  const out: string[] = [];
  let len = 0;
  for (let p of parts) {
    if (out.length === 0) {
      p = p.charAt(0).toUpperCase() + p.slice(1);
    } else if (!/^[A-Z0-9]{2,}/.test(p)) {
      p = p.charAt(0).toLowerCase() + p.slice(1);
    }
    const nextLen = len + (out.length ? 2 : 0) + p.length;
    if (out.length >= 1 && (nextLen > 60 || out.length >= 3)) break;
    out.push(p);
    len = nextLen;
  }

  let res = out.join(', ');
  if (res.length > 62) res = `${res.slice(0, 59).replace(/[,\s]+$/, '')}…`;
  return res || null;
}

export function outsideSponsorOf(a: any, maxNames = 2): string | null {
  const direct = a?.outsideSponsor ?? a?.profile?.alternativeDetails?.outsideSponsors?.[0]?.name ?? null;
  if (direct) return direct;
  const s = a?.profile?.alternativeDetails?.sponsorship;
  if (!s || s.status !== 'identified') return null;
  const names: string[] = (s.organizations ?? [])
    .filter((o: any) => o.relationship !== 'business-steward')
    .map((o: any) => o.name)
    .filter(Boolean);
  if (names.length === 0) return null;
  if (maxNames > 0 && names.length > maxNames) {
    return `${names.slice(0, maxNames).join(', ')} +${names.length - maxNames}`;
  }
  return names.join(', ');
}

export async function homeData() {
  const [cats, prods, maps] = await Promise.all([
    getCollection('categories'), getCollection('products'), getCollection('alternatives'),
  ]);
  const P = new Map(prods.map((p) => [p.data.id, p.data]));
  const rank = new Map(cats.map((c) => [c.data.id, c.data.audienceRank]));
  const catName = new Map(cats.map((c) => [c.data.id, c.data.name as string]));
  const paid = prods.map((p) => p.data).filter((p) => p.kind === 'paid');
  const oss = prods.map((p) => p.data).filter((p) => p.kind === 'oss');
  const altCount = new Map<string, number>();
  for (const m of maps) altCount.set(m.data.from, (altCount.get(m.data.from) ?? 0) + 1);

  const scenes = SCENES.map((s) => {
    const inc = P.get(s.id)!;
    if (inc.kind !== 'paid') throw new Error(`${s.id} is not a paid incumbent`);
    const alts = maps
      .filter((m) => m.data.from === s.id)
      .map((m) => {
        const a = P.get(m.data.to)!;
        if (a.kind !== 'oss') throw new Error(`${m.data.to} is not an alternative`);
        return {
          id: a.id,
          logo: LOGOS[a.id],
          name: a.name,
          short: shortName(a.name),
          fit: m.data.fit as Fit,
          license: a.license,
          osi: a.osi,
          tier: a.tier,
          selfHost: a.selfHostable,
          selfHostMode: (a.profile?.alternativeDetails?.selfHosting?.mode ?? null) as string | null,
          hostedOffer: (a.hostedOffer ?? null) as boolean | null,
          url: a.url,
          repo: a.repo,
          limits: a.locked.length,
          limitsSummary: summarizeLimits(a),
          outsideSponsor: outsideSponsorOf(a, 2),
          sourceUrl: a.sources?.features || a.sources?.hosting || a.sources?.license || a.url || null,
        };
      })
      .sort(byFit);
    const pages = Array.from({ length: Math.ceil(alts.length / PAGE) }, (_, i) => alts.slice(i * PAGE, (i + 1) * PAGE));
    return {
      id: s.id,
      chip: s.chip,
      name: inc.name,
      logo: LOGOS[s.id],
      price: money(inc.pricing),
      priceLabel: formatPriceLabel(inc),
      total: alts.length,
      pages,
    };
  });

  const rankOf = (p: (typeof paid)[number]) => Math.min(...p.categories.map((c: string) => rank.get(c) ?? 999));
  const prices = paid
    .filter((p) => p.kind === 'paid' && p.pricing.entryAmount != null && p.pricing.unit === 'seat')
    .sort((a, b) => rankOf(a) - rankOf(b) || a.name.localeCompare(b.name, 'en'))
    .slice(0, 10)
    .map((p) => ({
      id: p.id, name: p.name, price: money((p as any).pricing), yearly: (p as any).pricing.period === 'year',
      source: (p as any).pricing.source, alts: altCount.get(p.id) ?? 0,
      altList: maps
        .filter((m) => m.data.from === p.id)
        .map((m) => {
          const a = P.get(m.data.to)!;
          return { id: a.id as string, name: a.name as string, fit: m.data.fit as Fit, tier: a.tier as string };
        })
        .sort(byFit)
        .map(({ id, name }) => ({ id, name })),
    }));

  const reachOrder = ['universal', 'broad', 'functional', 'specialist'] as const;
  const groups = reachOrder.map((reach) => ({
    reach,
    items: cats.map((c) => c.data).filter((c) => c.audienceReach === reach).sort((a, b) => a.audienceRank - b.audienceRank)
      .map((c) => {
        const tools = paid.filter((p) => p.categories.includes(c.id));
        const ids = new Set<string>(tools.map((t) => t.id));
        return {
          id: c.id, name: c.name, paid: tools.length,
          toolList: tools.map((t) => ({ id: t.id, name: t.name })),
          altList: categoryAltList(c.id, ids, maps, P),
        };
      }),
  }));

  const search: { id: string; name: string; k: string; cat: string; ossCount?: number }[] = [
    ...paid.map((p) => ({ id: p.id as string, name: p.name as string, k: 'software', cat: catName.get(p.categories[0]) ?? '', ossCount: altCount.get(p.id) ?? 0 })),
    ...oss.map((p) => ({ id: p.id as string, name: p.name as string, k: 'alternatives', cat: catName.get(p.categories[0]) ?? '' })),
  ].sort((a, b) => a.name.localeCompare(b.name, 'en'));

  return {
    counts: {
      paid: paid.length,
      oss: oss.length,
      maps: maps.length,
      cats: cats.length,
      osi: oss.filter((p) => OPEN_TIERS.has(p.tier)).length,
    },
    scenes, prices, groups, search,
  };
}
