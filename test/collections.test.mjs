import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { mkdtemp, writeFile, rm } from 'node:fs/promises';
import { registerHooks } from 'node:module';
import { tmpdir } from 'node:os';
import { dirname, join, resolve as pathResolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { applyOverrides, mergePatch, snapshotLoader } from '../lib/loaders.mjs';
import { validateCollections } from '../lib/validate.mjs';
import { runLoader } from '../lib/run-loader.mjs';

const ROOT_URL = new URL('../', import.meta.url).href;
registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier === 'astro:content') return { shortCircuit: true, url: 'virtual:astro-content' };
    if (specifier.startsWith('.') && context.parentURL?.endsWith('.ts') && !/\.\w+$/.test(specifier)) {
      const tsPath = pathResolve(dirname(fileURLToPath(context.parentURL)), `${specifier}.ts`);
      if (existsSync(tsPath)) return { shortCircuit: true, url: pathToFileURL(tsPath).href };
    }
    return nextResolve(specifier, context);
  },
  load(url, _context, nextLoad) {
    if (url === 'virtual:astro-content') {
      return {
        shortCircuit: true,
        format: 'module',
        source: `
          import { readFileSync } from 'node:fs';
          export async function getCollection(name) {
            const raw = JSON.parse(readFileSync(new URL('data/collections/' + name + '.json', ${JSON.stringify(ROOT_URL)}), 'utf8'));
            return raw.map((d) => ({ id: d.id, data: d }));
          }
        `,
      };
    }
    return nextLoad(url, _context);
  },
});

const content = await import('../site/src/lib/content.ts');
const home = await import('../site/src/lib/home.ts');
const compare = await import('../site/src/lib/compare.ts');

const fixture = () => ({
  categories: [{ id: 'chat', name: 'Chat', description: 'Team communication', parent: null, audience: 'Teams',
    audienceReach: 'broad', audienceRank: 1, audienceRationale: 'Used across functions', audienceSources: ['https://example.com/'] }],
  products: [
    { id: 'paid', name: 'Paid', url: 'https://example.com/', categories: ['chat'], kind: 'paid', pricing: {
      model: 'per-seat', entryAmount: 10, currency: 'USD', period: 'month', unit: 'seat', billing: 'annual',
      note: 'Per seat billed annually', source: 'https://example.com/pricing' } },
    { id: 'open', name: 'Open', url: 'https://example.org/', categories: ['chat'], kind: 'oss', repo: 'https://github.com/test/open',
      license: 'MIT', osi: true, selfHostable: true, tier: 'A', locked: [], hostedOffer: false, classificationReason: 'No gated features',
      sources: { license: 'https://example.org/license', features: 'https://example.org/features', hosting: 'https://example.org/' },
      health: { archived: false, disabled: false, pushedAt: '2026-10-21T00:00:00Z', lastRelease: null, lastReleaseAt: null,
        commit: 'abc', checkedAt: '2026-10-21', source: 'https://api.github.com/repos/test/open', rsx: 'checked' } },
  ],
  alternatives: [{ id: 'paid--open', from: 'paid', to: 'open', fit: 'partial', migrationNotes: 'Import needed', sources: ['https://example.org/import'] }],
});

test('normalization, deterministic sort, duplicate ids and orphan overrides', () => {
  assert.deepEqual(applyOverrides([{ id: 'B' }, { id: 'a' }]), [{ id: 'a' }, { id: 'b' }]);
  assert.throws(() => applyOverrides([{ id: 'A' }, { id: 'a' }]), /duplicate id/);
  assert.throws(() => applyOverrides([{ id: 'a' }], { missing: {} }), /orphan/);
  assert.throws(() => applyOverrides([{ id: 'a' }], { A: {}, a: {} }), /duplicate override/);
  assert.throws(() => applyOverrides([{ id: 'a' }], { a: { id: 'b' } }), /cannot change id/);
  assert.throws(() => applyOverrides([]), /non-empty/);
  assert.throws(() => applyOverrides([{ id: 42 }]), /string id/);
});

test('RFC 7386 null deletion and wholesale arrays', () => {
  assert.deepEqual(mergePatch({ x: { a: 1, b: 2 }, list: ['old'] }, { x: { a: null }, list: ['new'] }),
    { x: { b: 2 }, list: ['new'] });
});

test('YAML 1.2 override parser rejects duplicates and retains no/on/yes strings', async () => {
  const folder = await mkdtemp(join(tmpdir(), 'osshunt-test-'));
  try {
    await writeFile(join(folder, 'items.json'), JSON.stringify([{ id: 'a' }]));
    const loader = snapshotLoader({ name: 'items', sourceDir: folder, overridesDir: folder });
    const identitySchema = { parseAsync: async data => data };
    await writeFile(join(folder, 'items.overrides.yaml'), 'a:\n  name: no\n  state: on\n  label: yes\n');
    const result = await runLoader(loader, identitySchema);
    assert.deepEqual(result, [{ id: 'a', name: 'no', state: 'on', label: 'yes' }]);
    await writeFile(join(folder, 'items.overrides.yaml'), 'a: {}\na: {}\n');
    await assert.rejects(runLoader(loader, identitySchema), /unique/);
  } finally { await rm(folder, { recursive: true }); }
});

test('schema and graph accept valid many-to-many data', () => {
  const data = fixture();
  const second = structuredClone(data.products[0]);
  second.id = 'another-paid';
  data.products.push(second);
  data.alternatives.push({ ...data.alternatives[0], id: 'another-paid--open', from: 'another-paid' });
  assert.equal(validateCollections(data), data);
});

test('graph validation applies schema defaults before checking parent references', () => {
  const data = fixture();
  delete data.categories[0].parent;
  assert.equal(validateCollections(data).categories[0].parent, null);
});

test('repository evidence preserves unknown flags and calendar-date release precision', () => {
  const data = fixture();
  Object.assign(data.products[1].health, { archived: null, disabled: null, lastRelease: '4.12.2', lastReleaseAt: '2026-09-14' });
  const health = validateCollections(data).products[1].health;
  assert.equal(health.archived, null);
  assert.equal(health.disabled, null);
  assert.equal(health.lastReleaseAt, '2026-09-14');
});

test('paid one-time purchases retain their billing commitment', () => {
  const data = fixture();
  Object.assign(data.products[0].pricing, { model: 'flat', entryAmount: 299.99, period: 'one-time', billing: 'one-time' });
  assert.equal(validateCollections(data).products[0].pricing.billing, 'one-time');
});

for (const [name, mutate, expected] of [
  ['duplicate product', d => d.products.push(d.products[0]), /duplicate id/],
  ['missing endpoint', d => d.alternatives[0].to = 'missing', /endpoint/],
  ['wrong edge direction', d => { d.alternatives[0].from = 'open'; d.alternatives[0].to = 'paid'; }, /direction/],
  ['unknown category', d => d.products[0].categories.push('missing'), /unknown category/],
  ['tier A gated feature', d => d.products[1].locked.push('SSO'), /locked features/],
  ['source available labelled OSI', d => d.products[1].tier = 'S', /marked OSI/],
  ['archived repository', d => d.products[1].health.archived = true, /inactive/],
  ['malformed URL', d => d.products[1].sources.license = 'not-url', /URL/],
  ['category parent cycle', d => d.categories[0].parent = 'chat', /parent/],
]) test(`rejects ${name}`, () => {
  const data = fixture(); mutate(data); assert.throws(() => validateCollections(data), expected);
});

test('HELD_BACK filters tier U products and their mappings', async () => {
  assert.deepEqual(content.HELD_BACK, ['U']);
  const rawProds = JSON.parse(readFileSync(new URL('../data/collections/products.json', import.meta.url), 'utf8'));
  const rawMaps = JSON.parse(readFileSync(new URL('../data/collections/alternatives.json', import.meta.url), 'utf8'));
  const heldIds = new Set(rawProds.filter((p) => p.kind === 'oss' && p.tier === 'U').map((p) => p.id));
  assert.ok(heldIds.size > 0);
  const prods = await content.getCollection('products');
  const maps = await content.getCollection('alternatives');
  assert.equal(prods.some((p) => heldIds.has(p.data.id)), false);
  assert.equal(maps.some((m) => heldIds.has(m.data.to)), false);
  assert.equal(prods.length, rawProds.length - heldIds.size);
  assert.equal(maps.length, rawMaps.filter((m) => !heldIds.has(m.to)).length);
});

test('badges.astro imports filtered getCollection from ../lib/content', () => {
  const src = readFileSync(new URL('../site/src/pages/badges.astro', import.meta.url), 'utf8');
  assert.match(src, /from ['"]\.\.\/lib\/content['"]/);
  assert.equal(src.includes("from 'astro:content'"), false);
});

test('byFit sorts by fit -> tier (A, B, C, S) -> A-Z', () => {
  const items = [
    { fit: 'different-approach', tier: 'A', name: 'Alpha' },
    { fit: 'partial', tier: 'C', name: 'Bitwarden' },
    { fit: 'partial', tier: 'A', name: 'Vaultwarden' },
    { fit: 'drop-in', tier: 'S', name: 'Zeta' },
    { fit: 'drop-in', tier: 'B', name: 'Beta' },
    { fit: 'partial', tier: 'C', name: 'Aaron' },
  ];
  assert.deepEqual(
    [...items].sort(compare.byFit).map((x) => `${x.fit}:${x.tier}:${x.name}`),
    [
      'drop-in:B:Beta',
      'drop-in:S:Zeta',
      'partial:A:Vaultwarden',
      'partial:C:Aaron',
      'partial:C:Bitwarden',
      'different-approach:A:Alpha',
    ],
  );
});

test('categoryAltList filters to category-native OSI alts, deduplicates, and sorts by best fit -> tier -> A-Z', () => {
  const P = new Map([
    ['paid-1', { id: 'paid-1', kind: 'paid', categories: ['chat', 'office'] }],
    ['paid-2', { id: 'paid-2', kind: 'paid', categories: ['chat'] }],
    ['oss-non-native', { id: 'oss-non-native', name: 'OfficeOnly', kind: 'oss', categories: ['office'], tier: 'A', osi: true }],
    ['oss-tier-s', { id: 'oss-tier-s', name: 'SourceAvail', kind: 'oss', categories: ['chat'], tier: 'S', osi: false }],
    ['oss-non-osi', { id: 'oss-non-osi', name: 'NonOsi', kind: 'oss', categories: ['chat'], tier: 'A', osi: false }],
    ['oss-c-drop', { id: 'oss-c-drop', name: 'Charly', kind: 'oss', categories: ['chat'], tier: 'C', osi: true }],
    ['oss-a-part', { id: 'oss-a-part', name: 'Able', kind: 'oss', categories: ['chat'], tier: 'A', osi: true }],
  ]);
  const maps = [
    { data: { from: 'paid-1', to: 'oss-non-native', fit: 'drop-in' } },
    { data: { from: 'paid-1', to: 'oss-tier-s', fit: 'drop-in' } },
    { data: { from: 'paid-1', to: 'oss-non-osi', fit: 'drop-in' } },
    { data: { from: 'paid-1', to: 'oss-c-drop', fit: 'different-approach' } },
    { data: { from: 'paid-2', to: 'oss-c-drop', fit: 'drop-in' } },
    { data: { from: 'paid-1', to: 'oss-a-part', fit: 'partial' } },
    { data: { from: 'paid-2', to: 'oss-a-part', fit: 'partial' } },
  ];
  const alts = compare.categoryAltList('chat', new Set(['paid-1', 'paid-2']), maps, P);
  assert.deepEqual(alts.map((a) => a.id), ['oss-c-drop', 'oss-a-part']);
  assert.equal(alts[0].fit, 'drop-in');
});

test('live catalog sorting, set-deduplicated +N counts, and dynamic totals match spec', async () => {
  const [cats, prods, maps] = await Promise.all([
    content.getCollection('categories'),
    content.getCollection('products'),
    content.getCollection('alternatives'),
  ]);
  const paid = prods.filter((p) => p.data.kind === 'paid');
  const oss = prods.filter((p) => p.data.kind === 'oss');
  const osiCount = oss.filter((p) => ['A', 'B', 'C'].includes(p.data.tier)).length;

  const h = await home.homeData();
  assert.deepEqual(h.counts, {
    paid: paid.length,
    oss: oss.length,
    maps: maps.length,
    cats: cats.length,
    osi: osiCount,
  });

  // Hero scenes: 12 curated samples, unified byFit sort without lead overrides
  assert.equal(h.scenes.length, 12);
  const onePassword = h.scenes[4];
  assert.equal(onePassword.id, '1password');
  assert.equal(onePassword.pages[0][0].id, 'vaultwarden');
  assert.equal(onePassword.pages[0][1].id, 'bitwarden');
  assert.equal(h.scenes[0].id, 'slack');
  assert.equal(h.scenes[0].priceLabel, 'Pro · USD 7.25 / user / mo · annual');
  assert.deepEqual(
    h.scenes[0].pages.flat().map((a) => a.id),
    ['mattermost', 'rocket-chat', 'zulip', 'element'],
  );
  assert.equal(h.scenes[0].pages[0][0].limitsSummary, 'Group calls, guest accounts, SSO');
  assert.equal(h.scenes[0].pages[0][0].outsideSponsor, null);
  assert.equal(h.scenes[0].pages[0][0].sourceUrl, 'https://docs.mattermost.com/product-overview/plans');

  // Search entries include category name and ossCount for paid tools
  const slackSearch = h.search.find((s) => s.id === 'slack' && s.k === 'software');
  assert.equal(slackSearch?.cat, 'Team chat');
  assert.equal(slackSearch?.ossCount, 4);

  // Category-native OSI altList & set-deduplicated +N (+2 for Team chat = 4 distinct - 2)
  const ci = await compare.categoriesIndex();
  const findCat = (groups, id) => groups.flatMap((g) => g.items).find((c) => c.id === id);
  const ciChat = findCat(ci.groups, 'team-chat');
  const homeChat = findCat(h.groups, 'team-chat');
  assert.equal(ciChat.tools, 2);
  assert.equal(ciChat.maps, 8);
  assert.equal(ciChat.altList.length, 4);
  assert.equal(Math.max(0, ciChat.altList.length - 2), 2);
  assert.deepEqual(
    ciChat.altList.map((a) => a.id),
    ['mattermost', 'rocket-chat', 'zulip', 'element'],
  );
  assert.deepEqual(homeChat.altList.map((a) => a.id), ciChat.altList.map((a) => a.id));

  // Cross-category mappings & tier S exclusions
  const ciEmail = findCat(ci.groups, 'email-hosting');
  assert.deepEqual(ciEmail.altList.map((a) => a.id), ['mailcow', 'stalwart']);
  const ciAuto = findCat(ci.groups, 'automation');
  assert.equal(ciAuto.altList.some((a) => a.id === 'n8n'), false);

  // softwareData, categoryData, compareData unified sort + metadata fields
  const sw = await compare.softwareData('1password');
  assert.deepEqual(sw.open.map((a) => a.id), ['vaultwarden', 'bitwarden', 'passbolt']);
  assert.ok(Array.isArray(sw.open[0].reqs));
  assert.ok(Array.isArray(sw.open[0].sources));
  assert.ok('outsideSponsor' in sw.open[0]);
  assert.ok(sw.pricing && sw.categories.length > 0 && sw.CHECKED);

  const cd = await compare.categoryData('passwords');
  const cd1p = cd.tools.find((t) => t.id === '1password');
  assert.deepEqual(cd1p.alts.map((a) => a.id), ['vaultwarden', 'bitwarden', 'passbolt']);

  const cmp = await compare.compareData('1password--bitwarden');
  assert.deepEqual(cmp.siblings.map((s) => s.id), [
    '1password--vaultwarden',
    '1password--bitwarden',
    '1password--passbolt',
  ]);
  assert.ok(Array.isArray(cmp.reqs) && Array.isArray(cmp.sources) && cmp.pricing && cmp.categories.length > 0 && cmp.CHECKED);

  const altD = await compare.alternativeData('vaultwarden');
  assert.ok(Array.isArray(altD.reqs) && altD.sources && altD.categories.length > 0 && altD.CHECKED);
});
