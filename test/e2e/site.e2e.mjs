import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import fs from 'node:fs/promises';
import net from 'node:net';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '../..');
const SITE_DIR = path.join(ROOT, 'site');
const DIST_DIR = path.join(SITE_DIR, 'dist');

const PLAYWRIGHT_CORE_PATH =
  process.env.PLAYWRIGHT_CORE_PATH ??
  '/opt/homebrew/lib/node_modules/agent-browser/node_modules/playwright-core/index.mjs';
const CHROME_PATH =
  process.env.CHROME_PATH ??
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const AXE_PATH = process.env.AXE_PATH ?? '';
const SCREENSHOTS_DIR = process.env.GATE1_SCREENSHOTS_DIR ?? '';

const ROUTES = [
  '/',
  '/software/',
  '/software/slack/',
  '/alternatives/',
  '/alternatives/mattermost/',
  '/categories/',
  '/categories/pdf-tools/',
  '/categories/team-chat/',
  '/compare/slack--mattermost/',
  '/badges/',
  '/calculator/',
  '/privacy/',
  '/methodology/',
  '/api/',
  '/terms/',
];

const VIEWPORTS = [
  { width: 1440, height: 900 },
  { width: 1280, height: 800 },
  { width: 900, height: 800 },
  { width: 899, height: 800 },
  { width: 640, height: 800 },
  { width: 639, height: 800 },
  { width: 390, height: 844 },
  { width: 320, height: 720 },
];

const results = [];
function record(name, fn) {
  return fn().then(
    (detail = 'ok') => {
      results.push({ name, ok: true, detail });
      console.log(`PASS  ${name}${detail && detail !== 'ok' ? ` — ${detail}` : ''}`);
    },
    (err) => {
      results.push({ name, ok: false, detail: err?.stack || String(err) });
      console.error(`FAIL  ${name}\n${err?.stack || err}`);
    },
  );
}

async function getFreePort() {
  return new Promise((resolve, reject) => {
    const srv = net.createServer();
    srv.unref();
    srv.on('error', reject);
    srv.listen(0, '127.0.0.1', () => {
      const addr = srv.address();
      const port = typeof addr === 'object' && addr ? addr.port : 0;
      srv.close((err) => (err ? reject(err) : resolve(port)));
    });
  });
}

async function waitForHttp(url, timeoutMs = 45000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(url);
      if (res.status >= 200 && res.status < 500) return;
    } catch {
      // Server still starting.
    }
    await new Promise((r) => setTimeout(r, 200));
  }
  throw new Error(`Timed out waiting for ${url}`);
}

async function startAstroServer(mode) {
  const port = await getFreePort();
  const astroBin = path.join(SITE_DIR, 'node_modules', '.bin', 'astro');
  const args =
    mode === 'preview'
      ? ['preview', '--ignore-lock', '--host', '127.0.0.1', '--port', String(port)]
      : ['dev', '--ignore-lock', '--host', '127.0.0.1', '--port', String(port)];

  const proc = spawn(astroBin, args, {
    cwd: SITE_DIR,
    env: {
      ...process.env,
      ASTRO_TELEMETRY_DISABLED: '1',
      ASTRO_NO_TELEMETRY: '1',
    },
    stdio: ['ignore', 'pipe', 'pipe'],
  });

  let logs = '';
  proc.stdout.on('data', (d) => {
    logs += d.toString();
  });
  proc.stderr.on('data', (d) => {
    logs += d.toString();
  });

  const baseUrl = `http://127.0.0.1:${port}`;
  try {
    await waitForHttp(`${baseUrl}/`);
  } catch (err) {
    proc.kill('SIGTERM');
    throw new Error(`Failed starting astro ${mode}: ${err.message}\n${logs}`);
  }

  return {
    baseUrl,
    stop: async () => {
      if (proc.killed || proc.exitCode !== null) return;
      proc.kill('SIGTERM');
      await new Promise((resolve) => {
        const timer = setTimeout(() => {
          try {
            proc.kill('SIGKILL');
          } catch {
            // Ignore.
          }
          resolve();
        }, 5000);
        proc.once('exit', () => {
          clearTimeout(timer);
          resolve();
        });
      });
    },
  };
}

async function installExternalMocks(context, options = {}) {
  const {
    networkLog = [],
    waitlistHandler = null,
    turnstileMode = 'auto', // 'auto' | 'fail-load' | 'no-auto-token' | 'expire'
    capturedTurnstileSizes = [],
  } = options;

  await context.route('**/*', async (route) => {
    const req = route.request();
    const url = req.url();
    const parsed = new URL(url);

    networkLog.push({
      url,
      method: req.method(),
      headers: req.headers(),
      postData: req.postData() ?? '',
      resourceType: req.resourceType(),
    });

    if (parsed.hostname === '127.0.0.1' || parsed.hostname === 'localhost') {
      return route.continue();
    }

    if (parsed.hostname === 'challenges.cloudflare.com') {
      if (turnstileMode === 'fail-load') {
        return route.abort('failed');
      }
      const script = `
        (() => {
          let seq = 0;
          window.__turnstileRenders = window.__turnstileRenders || [];
          window.turnstile = {
            render(el, opts) {
              seq += 1;
              const id = 'ts-' + seq;
              const size = opts.size || 'normal';
              window.__turnstileRenders.push({ id, size, sitekey: opts.sitekey });
              el.innerHTML = '';
              const box = document.createElement('div');
              box.dataset.mockTurnstile = id;
              box.dataset.size = size;
              box.style.width = size === 'compact' ? '150px' : '300px';
              box.style.height = size === 'compact' ? '140px' : '65px';
              box.tabIndex = 0;
              el.appendChild(box);
              window.__lastTurnstileOpts = opts;
              window.__lastTurnstileId = id;
              if (${JSON.stringify(turnstileMode)} === 'auto') {
                setTimeout(() => opts.callback && opts.callback('mock-turnstile-token-' + id), 10);
              } else if (${JSON.stringify(turnstileMode)} === 'expire') {
                setTimeout(() => opts['expired-callback'] && opts['expired-callback'](), 20);
              }
              return id;
            },
            reset(id) {
              if (window.__lastTurnstileOpts && ${JSON.stringify(turnstileMode)} === 'auto') {
                setTimeout(() => window.__lastTurnstileOpts.callback('mock-turnstile-token-reset'), 10);
              }
            },
            remove(id) {
              const node = document.querySelector('[data-mock-turnstile="' + id + '"]');
              if (node) node.remove();
            }
          };
        })();
      `;
      if (capturedTurnstileSizes) capturedTurnstileSizes.push(url);
      return route.fulfill({
        status: 200,
        contentType: 'application/javascript; charset=utf-8',
        body: script,
      });
    }

    if (parsed.hostname === 'api.aaarrr.tools') {
      if (parsed.pathname === '/v1/waitlist/signups') {
        if (waitlistHandler) {
          return waitlistHandler(route, req);
        }
        return route.fulfill({
          status: 201,
          contentType: 'application/json',
          headers: { 'access-control-allow-origin': '*' },
          body: JSON.stringify({ id: 'lead_test_1', position: 42 }),
        });
      }
      if (parsed.pathname === '/v1/features/evaluate') {
        return route.fulfill({
          status: 200,
          contentType: 'application/json',
          headers: { 'access-control-allow-origin': '*' },
          body: JSON.stringify({ features: {} }),
        });
      }
      if (
        parsed.pathname === '/v1/consent/decisions' ||
        parsed.pathname === '/v1/features/exposure' ||
        parsed.pathname.startsWith('/v1/analytics') ||
        parsed.pathname.startsWith('/v1/events')
      ) {
        return route.fulfill({
          status: 200,
          contentType: 'application/json',
          headers: { 'access-control-allow-origin': '*' },
          body: JSON.stringify({ ok: true }),
        });
      }
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        headers: { 'access-control-allow-origin': '*' },
        body: JSON.stringify({}),
      });
    }

    if (parsed.hostname === 'stats.aaarrr.tools') {
      return route.fulfill({
        status: 200,
        contentType: 'application/javascript; charset=utf-8',
        body: 'window.umami = { track: function() {} };',
      });
    }

    if (parsed.hostname === 'console.aaarrr.tools') {
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({}),
      });
    }

    return route.abort('blockedbyclient');
  });
}

function attachErrorGuards(page, baseUrl) {
  const pageErrors = [];
  const consoleErrors = [];
  const badResponses = [];
  const origin = new URL(baseUrl).origin;

  page.on('pageerror', (err) => pageErrors.push(err.message || String(err)));
  page.on('console', (msg) => {
    if (msg.type() === 'error') {
      consoleErrors.push(msg.text());
    }
  });
  page.on('response', (res) => {
    const u = res.url();
    if (u.startsWith(origin) && res.status() >= 400) {
      badResponses.push(`${res.status()} ${u}`);
    }
  });

  return {
    assertClean(label) {
      assert.deepEqual(pageErrors, [], `${label}: unexpected pageerror: ${pageErrors.join(' | ')}`);
      assert.deepEqual(consoleErrors, [], `${label}: unexpected console.error: ${consoleErrors.join(' | ')}`);
      assert.deepEqual(badResponses, [], `${label}: HTTP >= 400 responses: ${badResponses.join(' | ')}`);
    },
  };
}

async function waitForIslands(page) {
  for (let attempt = 0; attempt < 3; attempt += 1) {
    try {
      await page.waitForLoadState('domcontentloaded');
      await page.evaluate(async () => {
        await document.fonts.ready;
        const islands = [...document.querySelectorAll('astro-island')];
        if (islands.length === 0) return;
        const deadline = Date.now() + 8000;
        while (Date.now() < deadline) {
          const pending = islands.some((el) => {
            if (!el.hasAttribute('ssr')) return false;
            const client = el.getAttribute('client');
            if (client === 'visible') {
              const r = el.getBoundingClientRect();
              return r.top < window.innerHeight && r.bottom > 0;
            }
            return true;
          });
          if (!pending) break;
          await new Promise((r) => setTimeout(r, 30));
        }
        // Allow React 19 concurrent mount & useEffect listeners to commit after [ssr] removal.
        await new Promise((r) => requestAnimationFrame(() => setTimeout(r, 60)));
      });
      return;
    } catch (err) {
      if (attempt === 2 || !String(err).includes('Execution context was destroyed')) throw err;
      await page.waitForLoadState('load');
    }
  }
}

async function runCleanCrawlAndGeometry(browser, baseUrl, modeLabel) {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const networkLog = [];
  await installExternalMocks(ctx, { networkLog });
  const page = await ctx.newPage();
  const guards = attachErrorGuards(page, baseUrl);

  try {
    // Visit all 15 routes across all 8 viewports: verify zero errors, favicon, 0px overflow.
    for (const routePath of ROUTES) {
      await page.goto(`${baseUrl}${routePath}`, { waitUntil: 'load' });
      await waitForIslands(page);

      // Verify favicon loaded on home.
      if (routePath === '/') {
        const favRes = await page.request.get(`${baseUrl}/favicon.svg`);
        assert.equal(favRes.status(), 200, `${modeLabel}: /favicon.svg status`);
      }

      for (const vp of VIEWPORTS) {
        await page.setViewportSize(vp);
        await page.waitForTimeout(15);
        const overflow = await page.evaluate(() => ({
          scrollW: document.documentElement.scrollWidth,
          innerW: window.innerWidth,
        }));
        assert.ok(
          overflow.scrollW <= overflow.innerW,
          `${modeLabel} ${routePath} @ ${vp.width}px horizontal overflow: scrollWidth=${overflow.scrollW} > innerWidth=${overflow.innerW}`,
        );
      }

      if (modeLabel === 'astro dev') {
        await page.waitForLoadState('networkidle');
        await page.waitForTimeout(600);
      }
    }

    // Live ToolSearch typing "micro" opens [role="listbox"] in both preview & dev.
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(`${baseUrl}/`, { waitUntil: 'load' });
    await waitForIslands(page);
    const searchInput = page.locator('[data-search-input]').first();
    await searchInput.click();
    await searchInput.fill('micro');
    const listbox = page.locator('[role="listbox"]').first();
    await listbox.waitFor({ state: 'visible', timeout: 5000 });
    const optionCount = await listbox.locator('[role="option"]').count();
    assert.equal(optionCount, 4, `${modeLabel}: expected 4 listbox options for "micro", got ${optionCount}`);

    guards.assertClean(`${modeLabel} 15-route crawl + live search`);
  } finally {
    await ctx.close();
  }
}

async function verifyClsAndGridSnaps(browser, baseUrl) {
  const ctx = await browser.newContext({ viewport: { width: 900, height: 900 } });
  await installExternalMocks(ctx);
  const page = await ctx.newPage();
  const guards = attachErrorGuards(page, baseUrl);

  try {
    for (const routePath of ['/software/slack/', '/categories/pdf-tools/']) {
      await page.setViewportSize({ width: 900, height: 900 });
      await page.goto(`${baseUrl}${routePath}`, { waitUntil: 'load' });
      await waitForIslands(page);
      await page.waitForTimeout(150);
      await page.evaluate(() => {
        window.__clsScore = 0;
        new PerformanceObserver((list) => {
          for (const entry of list.getEntries()) {
            if (!entry.hadRecentInput) window.__clsScore += entry.value;
          }
        }).observe({ type: 'layout-shift', buffered: false });
      });

      const tableSel = routePath.includes('/software/') ? '.sw-table-wrap' : '.cat-table-wrap';
      const gridSel = routePath.includes('/software/') ? '.sw-cards-grid' : '.cat-cards-grid';

      const at900 = await page.evaluate(
        ([t, g]) => ({
          tableDisplay: getComputedStyle(document.querySelector(t)).display,
          gridDisplay: getComputedStyle(document.querySelector(g)).display,
        }),
        [tableSel, gridSel],
      );
      assert.equal(at900.tableDisplay, 'block', `${routePath} @ 900px table should show`);
      assert.equal(at900.gridDisplay, 'none', `${routePath} @ 900px cards grid hidden`);

      await page.setViewportSize({ width: 899, height: 900 });
      await page.waitForTimeout(80);
      const at899 = await page.evaluate(
        ([t, g]) => ({
          tableDisplay: getComputedStyle(document.querySelector(t)).display,
          gridDisplay: getComputedStyle(document.querySelector(g)).display,
          cols: getComputedStyle(document.querySelector(g)).gridTemplateColumns.split(' ').length,
        }),
        [tableSel, gridSel],
      );
      assert.equal(at899.tableDisplay, 'none', `${routePath} @ 899px table hidden`);
      assert.equal(at899.gridDisplay, 'grid', `${routePath} @ 899px cards grid shown`);
      assert.equal(at899.cols, 2, `${routePath} @ 899px expected 2 grid cols`);

      await page.setViewportSize({ width: 640, height: 900 });
      await page.waitForTimeout(80);
      const at640Cols = await page.evaluate(
        (g) => getComputedStyle(document.querySelector(g)).gridTemplateColumns.split(' ').length,
        gridSel,
      );
      assert.equal(at640Cols, 2, `${routePath} @ 640px expected 2 grid cols`);

      await page.setViewportSize({ width: 639, height: 900 });
      await page.waitForTimeout(80);
      const at639Cols = await page.evaluate(
        (g) => getComputedStyle(document.querySelector(g)).gridTemplateColumns.split(' ').length,
        gridSel,
      );
      assert.equal(at639Cols, 1, `${routePath} @ 639px expected 1 grid col`);

      await page.setViewportSize({ width: 900, height: 900 });
      await page.waitForTimeout(80);
      const cls = await page.evaluate(() => window.__clsScore);
      assert.equal(cls, 0, `${routePath} CLS across 900<->899 & 640<->639 expected 0.00, got ${cls}`);
    }
    guards.assertClean('CLS & grid snaps');
  } finally {
    await ctx.close();
  }
}

async function verifyHomeVisualsAndHeroLoop(browser, baseUrl) {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  await installExternalMocks(ctx);
  const page = await ctx.newPage();
  const guards = attachErrorGuards(page, baseUrl);

  try {
    await page.goto(`${baseUrl}/`, { waitUntil: 'load' });
    await waitForIslands(page);

    // 0. Check initial Sample 1 of 12 · Slack and Slack alt order immediately before 6s auto-advance.
    const slackAlts = await page.evaluate(() => {
      const btns = [...document.querySelectorAll('[data-scene="0"][data-alt]')]
        .filter((sec) => sec.getAttribute('data-alt') === '0')
        .flatMap((sec) =>
          [...sec.querySelectorAll('button[aria-label^="Show "]')].map((b) =>
            b.getAttribute('aria-label').replace(/^Show\s+/, '').replace(/\s+alternative for Slack$/, ''),
          ),
        );
      return btns;
    });
    assert.deepEqual(
      slackAlts,
      ['Mattermost Team Edition', 'Rocket.Chat Community', 'Zulip', 'Element Server Suite Community'],
      `Slack HeroLoop order mismatch: ${JSON.stringify(slackAlts)}`,
    );

    const status1 = await page.locator('[data-hero-status]').textContent();
    assert.ok(status1.includes('Sample 1 of 12 · Slack'), `Unexpected initial hero status: ${status1}`);

    // Pause so timing of remaining static DOM checks never depends on 6s timer.
    const heroPauseSelector = '[data-hero-loop] button:has-text("Pause"), [data-hero-loop] button:has-text("Resume")';
    await page.locator(heroPauseSelector).click();

    // 1. Condensed Archivo Cond font rendering & loaded font face.
    const fontCheck = await page.evaluate(async () => {
      await document.fonts.ready;
      const loadedFaces = [...document.fonts]
        .filter((f) => f.status === 'loaded')
        .map((f) => ({ family: f.family, weight: f.weight }));

      const samples = {
        brand: document.querySelector('header a span.font-display'),
        h1: document.querySelector('h1'),
        h2: document.querySelector('h2'),
        heroCardTitle: document.querySelector('[data-hero-loop] h3 a'),
      };
      const families = {};
      for (const [k, el] of Object.entries(samples)) {
        families[k] = el ? getComputedStyle(el).fontFamily : null;
      }
      return { loadedFaces, families };
    });

    assert.ok(
      fontCheck.loadedFaces.some((f) => /Archivo Cond/i.test(f.family)),
      `Archivo Cond font face not loaded: ${JSON.stringify(fontCheck.loadedFaces)}`,
    );
    for (const [k, fam] of Object.entries(fontCheck.families)) {
      assert.ok(fam && /Archivo Cond/i.test(fam), `${k} fontFamily missing Archivo Cond: ${fam}`);
    }

    // 2. Full-width hero proof strip with 3 checkmark SVGs.
    const proofStrip = await page.evaluate(() => {
      const container = document.querySelector('.hero-copy > div.border-t');
      const ul = container?.querySelector('ul');
      if (!container || !ul) return null;
      const cRect = container.getBoundingClientRect();
      const uRect = ul.getBoundingClientRect();
      const items = [...ul.querySelectorAll('li')].map((li) => ({
        text: li.textContent.trim(),
        hasSvgCheck: Boolean(li.querySelector('svg path[d*="M3 8.5"]')),
      }));
      return { widthDiff: Math.abs(cRect.width - uRect.width), items };
    });
    assert.ok(proofStrip, 'Hero proof strip missing');
    assert.ok(proofStrip.widthDiff <= 1, `Hero proof strip width mismatch: ${proofStrip.widthDiff}`);
    assert.equal(proofStrip.items.length, 3, 'Hero proof strip should have 3 items');
    for (const item of proofStrip.items) {
      assert.ok(item.hasSvgCheck, `Hero proof strip item missing checkmark SVG: ${item.text}`);
    }

    // 3. Monochrome grayscale(1) contrast(1.5) product marks.
    const imgFilters = await page.evaluate(() => {
      const imgs = [...document.querySelectorAll('.pmark img, [data-hero-loop] img')];
      return imgs.map((img) => ({ src: img.getAttribute('src'), filter: getComputedStyle(img).filter }));
    });
    assert.ok(imgFilters.length > 0, 'Expected product mark images on /');
    for (const entry of imgFilters) {
      assert.ok(
        entry.filter.includes('grayscale(1)') && entry.filter.includes('contrast(1.5)'),
        `Product mark ${entry.src} missing grayscale(1) contrast(1.5): ${entry.filter}`,
      );
    }

    // 4. SiteHeader has NO Checked stamp & single-highlight non-active hover (no double yellow);
    //    SiteFooter/HeroLoop/Newsletter keep Checked, and SiteFooter sponsor logos have 0px border.
    const headerFooterChecks = await page.evaluate(() => {
      const header = document.querySelector('header');
      const footer = document.querySelector('footer');
      const heroLoop = document.querySelector('[data-hero-loop]');
      const nl = document.querySelector('#newsletter-home');
      const sponsorImgs = [
        ...document.querySelectorAll('footer img[src="/logos/idea-crafters.jpg"], footer img[src="/logos/les-experts-ai.jpg"]'),
      ].map((img) => {
        const cs = getComputedStyle(img);
        return {
          src: img.getAttribute('src'),
          borders: [cs.borderTopWidth, cs.borderRightWidth, cs.borderBottomWidth, cs.borderLeftWidth],
        };
      });
      return {
        headerHasChecked: /\bchecked\b/i.test(header?.innerText ?? ''),
        heroHasChecked: /checked\s+\d{4}-\d{2}-\d{2}/i.test(
          heroLoop?.querySelector('[data-slot="card-footer"]')?.textContent ?? '',
        ),
        nlHasChecked: /checked\s+\d{4}-\d{2}-\d{2}/i.test(nl?.innerText ?? ''),
        footerHasChecked: /checked\s+\d{4}-\d{2}-\d{2}/i.test(footer?.innerText ?? ''),
        sponsorImgs,
      };
    });
    assert.equal(headerFooterChecks.headerHasChecked, false, 'SiteHeader must NOT render Checked date stamp');
    assert.ok(headerFooterChecks.heroHasChecked, 'HeroLoop FactsLabel must retain Checked stamp');
    assert.ok(headerFooterChecks.nlHasChecked, 'Newsletter must retain Checked stamp');
    assert.ok(headerFooterChecks.footerHasChecked, 'SiteFooter must retain Checked stamp');
    assert.equal(headerFooterChecks.sponsorImgs.length, 2, 'Expected 2 SiteFooter sponsor logos');
    for (const sImg of headerFooterChecks.sponsorImgs) {
      assert.deepEqual(
        sImg.borders,
        ['0px', '0px', '0px', '0px'],
        `SiteFooter sponsor logo ${sImg.src} must have 0px border: ${JSON.stringify(sImg.borders)}`,
      );
    }

    const apiLink = page.locator('header nav[aria-label="Primary"] a[href="/api/"]');
    await apiLink.hover();
    const hoverColors = await apiLink.evaluate((a) => {
      const spans = [...a.querySelectorAll('span')];
      return {
        labelBg: getComputedStyle(spans[1]).backgroundColor,
        bottomBarBg: getComputedStyle(spans[2]).backgroundColor,
      };
    });
    assert.equal(hoverColors.labelBg, 'rgb(255, 212, 0)', 'Non-active header nav label should highlight yellow on hover');
    assert.equal(hoverColors.bottomBarBg, 'rgba(0, 0, 0, 0)', 'Non-active header nav bottom indicator must stay transparent on hover');

    // 5. Click 1Password chip and verify Vaultwarden leads.
    await page.locator('[data-chip="1password"]').click();
    await page.locator('[data-hero-status]:has-text("1Password")').waitFor({ state: 'visible' });
    const opStatus = await page.locator('[data-hero-status]').textContent();
    assert.ok(opStatus.includes('Sample 5 of 12 · 1Password'), `Expected 1Password sample 5, got: ${opStatus}`);
    const opFirstAlt = await page.locator('[data-scene="4"][data-alt="0"] h3 a').textContent();
    assert.equal(opFirstAlt.trim(), 'Vaultwarden', `Expected Vaultwarden leading 1Password, got ${opFirstAlt}`);

    // 6. HeroLoop 0px vertical shift across sample switches at 1440px and 320px.
    for (const width of [1440, 320]) {
      await page.waitForLoadState('networkidle').catch(() => {});
      await page.waitForTimeout(300);
      await page.setViewportSize({ width, height: width === 320 ? 800 : 900 });
      await page.goto(`${baseUrl}/`, { waitUntil: 'load' });
      await waitForIslands(page);

      const nextBtn = page.locator('[data-hero-loop] button:has-text("Next")');
      const pauseBtn = page.locator('[data-hero-loop] button:has-text("Pause"), [data-hero-loop] button:has-text("Resume")').first();
      const baseline = await page.evaluate(() => {
        const ctrl = [...document.querySelectorAll('[data-hero-loop] button')].find((b) =>
          /^(Pause|Resume)$/.test(b.textContent.trim()),
        );
        const hl = document.querySelector('[data-hero-loop]');
        return {
          hlH: hl.getBoundingClientRect().height,
          pauseTop: ctrl.getBoundingClientRect().top + window.scrollY,
          statsTop: document.querySelector('[data-stats]').getBoundingClientRect().top + window.scrollY,
        };
      });

      for (let i = 0; i < 12; i += 1) {
        await nextBtn.click();
        const now = await page.evaluate(() => {
          const ctrl = [...document.querySelectorAll('[data-hero-loop] button')].find((b) =>
            /^(Pause|Resume)$/.test(b.textContent.trim()),
          );
          const hl = document.querySelector('[data-hero-loop]');
          return {
            hlH: hl.getBoundingClientRect().height,
            pauseTop: ctrl.getBoundingClientRect().top + window.scrollY,
            statsTop: document.querySelector('[data-stats]').getBoundingClientRect().top + window.scrollY,
          };
        });
        assert.ok(
          Math.abs(now.hlH - baseline.hlH) <= 0.5,
          `HeroLoop @ ${width}px sample switch ${i + 1}: height shifted ${baseline.hlH} -> ${now.hlH}`,
        );
        assert.ok(
          Math.abs(now.pauseTop - baseline.pauseTop) <= 0.5,
          `HeroLoop @ ${width}px sample switch ${i + 1}: control shifted vertically ${baseline.pauseTop} -> ${now.pauseTop}`,
        );
        assert.ok(
          Math.abs(now.statsTop - baseline.statsTop) <= 0.5,
          `HeroLoop @ ${width}px sample switch ${i + 1}: stats band shifted vertically ${baseline.statsTop} -> ${now.statsTop}`,
        );
      }
      assert.ok(await pauseBtn.isVisible());
    }

    await page.waitForLoadState('networkidle').catch(() => {});
    guards.assertClean('Home visuals & HeroLoop');
  } finally {
    await ctx.close();
  }
}

async function verifyDetailTablesLabelsAndCategoryStrips(browser, baseUrl) {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  await installExternalMocks(ctx);
  const page = await ctx.newPage();
  const guards = attachErrorGuards(page, baseUrl);

  try {
    // 1. /software/slack/: 64px top/bottom Newsletter clearances (desktop 1440px & mobile 390px) + outer cell padding >= 12px.
    for (const vp of [{ width: 1440, height: 900 }, { width: 390, height: 844 }]) {
      await page.setViewportSize(vp);
      await page.goto(`${baseUrl}/software/slack/`, { waitUntil: 'load' });
      await waitForIslands(page);

      const metrics = await page.evaluate(() => {
        const nl = document.querySelector('#newsletter-software');
        const nlCard = nl.querySelector('[data-newsletter-state]');
        const footer = document.querySelector('body > footer');
        const openSection = document.querySelector('[data-alt-section="open"]');
        const tableWrap = openSection.querySelector('.sw-table-wrap');
        const cardsGrid = openSection.querySelector('.sw-cards-grid');
        const isDesktop = getComputedStyle(tableWrap).display !== 'none';
        const prevAnchor = isDesktop ? tableWrap : cardsGrid.lastElementChild;

        const nlRect = nl.getBoundingClientRect();
        const prevRect = prevAnchor.getBoundingClientRect();
        const footerRect = footer.getBoundingClientRect();

        // Directory stamp overrun check
        const stamp = [...nlCard.querySelectorAll('span')].find((s) =>
          s.textContent.includes('Directory checked'),
        );
        const visibleStamp =
          stamp && getComputedStyle(stamp.closest('div')).display !== 'none'
            ? stamp.closest('div')
            : [...nlCard.querySelectorAll('div')].find(
                (d) =>
                  d.textContent.includes('Directory checked') &&
                  getComputedStyle(d).display !== 'none' &&
                  d.getBoundingClientRect().height > 0,
              );
        const cardRect = nlCard.getBoundingClientRect();
        const cardStyle = getComputedStyle(nlCard);
        const stampRect = visibleStamp.getBoundingClientRect();

        let firstPadLeft = null;
        let lastPadRight = null;
        if (isDesktop) {
          const row = tableWrap.querySelector('tbody tr');
          firstPadLeft = parseFloat(getComputedStyle(row.firstElementChild).paddingLeft);
          lastPadRight = parseFloat(getComputedStyle(row.lastElementChild).paddingRight);
        }

        return {
          topClearance: Math.round(nlRect.top - prevRect.bottom),
          bottomClearance: Math.round(footerRect.top - nlRect.bottom),
          stampOverrunRight: stampRect.right - (cardRect.right - parseFloat(cardStyle.paddingRight)),
          stampOverrunBottom: stampRect.bottom - (cardRect.bottom - parseFloat(cardStyle.paddingBottom)),
          firstPadLeft,
          lastPadRight,
        };
      });

      assert.ok(
        Math.abs(metrics.topClearance - 64) <= 1,
        `/software/slack/ @ ${vp.width}px Newsletter top clearance expected 64px, got ${metrics.topClearance}px`,
      );
      assert.ok(
        Math.abs(metrics.bottomClearance - 64) <= 1,
        `/software/slack/ @ ${vp.width}px Newsletter bottom clearance expected 64px, got ${metrics.bottomClearance}px`,
      );
      assert.ok(
        metrics.stampOverrunRight <= 1 && metrics.stampOverrunBottom <= 1,
        `/software/slack/ @ ${vp.width}px directory stamp overrun: right=${metrics.stampOverrunRight}, bottom=${metrics.stampOverrunBottom}`,
      );
      if (metrics.firstPadLeft !== null) {
        assert.ok(metrics.firstPadLeft >= 12, `/software/slack/ first td paddingLeft=${metrics.firstPadLeft} < 12`);
        assert.ok(metrics.lastPadRight >= 12, `/software/slack/ last td paddingRight=${metrics.lastPadRight} < 12`);
      }
    }

    // 2. /categories/pdf-tools/: balanced >= 12px outer table cell padding + No · Desktop (zero "No · Cloud-only").
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(`${baseUrl}/categories/pdf-tools/`, { waitUntil: 'load' });
    const pdfChecks = await page.evaluate(() => {
      const tables = [...document.querySelectorAll('.cat-table-wrap table')];
      const paddings = tables.map((tbl) => {
        const thRow = tbl.querySelector('thead tr');
        const tdRow = tbl.querySelector('tbody tr');
        return {
          thLeft: parseFloat(getComputedStyle(thRow.firstElementChild).paddingLeft),
          thRight: parseFloat(getComputedStyle(thRow.lastElementChild).paddingRight),
          tdLeft: parseFloat(getComputedStyle(tdRow.firstElementChild).paddingLeft),
          tdRight: parseFloat(getComputedStyle(tdRow.lastElementChild).paddingRight),
        };
      });
      const bodyText = document.body.innerText;
      return {
        paddings,
        hasCloudOnly: bodyText.includes('No · Cloud-only'),
        hasNoDesktop: bodyText.includes('No · Desktop'),
        hasPdfsam: bodyText.includes('PDFsam Basic'),
        hasPdfArranger: bodyText.includes('PDF Arranger'),
      };
    });
    assert.ok(pdfChecks.paddings.length > 0, 'Expected tables on /categories/pdf-tools/');
    for (const p of pdfChecks.paddings) {
      assert.ok(p.thLeft >= 12 && p.thRight >= 12 && p.tdLeft >= 12 && p.tdRight >= 12, `Unbalanced table padding: ${JSON.stringify(p)}`);
    }
    assert.equal(pdfChecks.hasCloudOnly, false, '/categories/pdf-tools/ must NOT contain "No · Cloud-only"');
    assert.ok(pdfChecks.hasNoDesktop && pdfChecks.hasPdfsam && pdfChecks.hasPdfArranger, 'Expected PDFsam Basic & PDF Arranger with No · Desktop');

    // 3. Mermaid No · Library (zero "No · Cloud-only").
    await page.goto(`${baseUrl}/alternatives/mermaid/`, { waitUntil: 'load' });
    const mermaidText = await page.evaluate(() => document.body.innerText);
    assert.ok(mermaidText.includes('No · Library'), '/alternatives/mermaid/ expected "No · Library"');
    assert.equal(mermaidText.includes('No · Cloud-only'), false, '/alternatives/mermaid/ must NOT contain "No · Cloud-only"');

    // 4. Single-line category card mapping strips (maxBottom - minTop <= 28) at 1440, 1280, 900, 390, 320px.
    for (const routePath of ['/categories/', '/']) {
      await page.goto(`${baseUrl}${routePath}`, { waitUntil: 'load' });
      for (const width of [1440, 1280, 900, 390, 320]) {
        await page.setViewportSize({ width, height: 900 });
        await page.waitForTimeout(30);
        const badStrips = await page.evaluate(() => {
          const strips = [...document.querySelectorAll('[data-cat-strip]')].filter((el) => el.offsetParent !== null);
          const failures = [];
          for (const strip of strips) {
            const kids = [...strip.querySelectorAll('.pmark, .av-more, svg')].filter(
              (k) => k.offsetParent !== null && k.getBoundingClientRect().height > 0,
            );
            if (kids.length === 0) continue;
            const minTop = Math.min(...kids.map((k) => k.getBoundingClientRect().top));
            const maxBottom = Math.max(...kids.map((k) => k.getBoundingClientRect().bottom));
            const span = maxBottom - minTop;
            const overflows = strip.scrollWidth > strip.clientWidth + 1;
            if (span > 28 || overflows) {
              failures.push({
                card: strip.closest('a')?.textContent?.trim()?.slice(0, 40),
                span,
                overflows,
              });
            }
          }
          return { count: strips.length, failures };
        });
        assert.ok(badStrips.count > 0, `${routePath} @ ${width}px expected visible category mapping strips`);
        assert.deepEqual(
          badStrips.failures,
          [],
          `${routePath} @ ${width}px category card mapping strip wrapped/overflowed: ${JSON.stringify(badStrips.failures)}`,
        );
      }
    }

    // 5. /categories/: Option A Key: strip below Jump to reach (NO bottom legend), uniform 3-col grids,
    //    #cat-filter-input type=text with 0px inner focus shadow + outer 3+3+6 wrapper halo on focus-visible,
    //    and mouse-clicking summary/h2 leaves boxShadow: "none".
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(`${baseUrl}/categories/`, { waitUntil: 'load' });
    await waitForIslands(page);

    const catLayout = await page.evaluate(() => {
      const jump = document.querySelector('nav[aria-label="Jump to reach"]');
      const keyStrip = document.querySelector('[aria-label="Mapping strip key"]');
      const firstGroup = document.querySelector('details.reach-group');
      const main = document.querySelector('main');
      const lastMainChild = main?.lastElementChild;
      const filterInput = document.querySelector('#cat-filter-input');
      return {
        keyBelowJump: Boolean(jump && keyStrip && keyStrip.getBoundingClientRect().top > jump.getBoundingClientRect().bottom),
        keyAboveGroups: Boolean(keyStrip && firstGroup && keyStrip.getBoundingClientRect().bottom < firstGroup.getBoundingClientRect().top),
        keyText: keyStrip?.textContent?.trim() ?? '',
        hasBottomLegend: Boolean(
          lastMainChild &&
            lastMainChild.querySelector('[aria-label="Mapping strip key"]') === null &&
            lastMainChild.textContent?.includes('More open-source alternatives'),
        ),
        inputType: filterInput?.getAttribute('type'),
      };
    });
    assert.ok(catLayout.keyBelowJump && catLayout.keyAboveGroups, 'Key: strip must sit between Jump to reach and reach groups');
    assert.ok(catLayout.keyText.startsWith('Key:'), `Expected Key: strip label, got: ${catLayout.keyText}`);
    assert.equal(catLayout.hasBottomLegend, false, 'Bottom legend block must not be rendered on /categories/');
    assert.equal(catLayout.inputType, 'text', '#cat-filter-input must be type="text"');

    const isZeroShadow = (v) =>
      v === 'none' ||
      v
        .split(/,(?![^(]*\))/)
        .every((part) => /^rgba?\(0,\s*0,\s*0,\s*0\)\s+0px\s+0px\s+0px\s+0px$/.test(part.trim()));

    // Open all 4 reach groups by mouse-clicking summary and check uniform 3-col grids + zero stuck focus halo.
    const broadSummary = page.locator('details.reach-group[data-reach="broad"] > summary');
    await broadSummary.click();
    const clickHalo = await broadSummary.evaluate((s) => ({
      summaryShadow: getComputedStyle(s).boxShadow,
      h2Shadow: getComputedStyle(s.querySelector('h2')).boxShadow,
    }));
    assert.ok(isZeroShadow(clickHalo.summaryShadow), `Mouse-clicking summary left stuck boxShadow: ${clickHalo.summaryShadow}`);
    assert.ok(isZeroShadow(clickHalo.h2Shadow), `Mouse-clicking summary left stuck h2 boxShadow: ${clickHalo.h2Shadow}`);

    await page.locator('details.reach-group[data-reach="functional"] > summary').click();
    await page.locator('details.reach-group[data-reach="specialist"] > summary').click();
    const colCounts = await page.evaluate(() =>
      [...document.querySelectorAll('details.reach-group [data-cat-grid]')].map(
        (ul) => getComputedStyle(ul).gridTemplateColumns.split(' ').length,
      ),
    );
    assert.deepEqual(colCounts, [3, 3, 3, 3], `Expected uniform 3-col grids across all 4 reach groups at 1440px, got ${JSON.stringify(colCounts)}`);

    // Keyboard Tab into #cat-filter-input -> inner boxShadow zero, outer wrapper 3+3+6 yellow halo.
    const filterInputLoc = page.locator('#cat-filter-input');
    const firstJumpPill = page.locator('a[data-reach-jump]').first();
    // Tab from the main header/last link into #cat-filter-input using Shift+Tab from firstJumpPill
    await firstJumpPill.focus();
    await page.keyboard.press('Shift+Tab');
    const filterFocus = await filterInputLoc.evaluate((inp) => ({
      isFocused: document.activeElement === inp,
      innerShadow: getComputedStyle(inp).boxShadow,
      wrapperShadow: getComputedStyle(inp.parentElement).boxShadow,
    }));
    assert.ok(filterFocus.isFocused, 'Expected Shift+Tab from Jump to reach pill to land on #cat-filter-input');
    assert.ok(isZeroShadow(filterFocus.innerShadow), `#cat-filter-input inner focus shadow must be 0px/none, got ${filterFocus.innerShadow}`);
    assert.ok(filterFocus.wrapperShadow.includes('rgb(255, 212, 0)'), `Expected outer 3+3+6 yellow halo on wrapper, got ${filterFocus.wrapperShadow}`);

    // Combobox autocomplete on /categories/: "chat" opens flush inset-x-0 listbox, 3 matches + Show all,
    // clipped bottom halo while open, border-l=0 on Clear, mt-4 (16px) status bar, ArrowDown/Escape/0-match Clear filter/Enter nav.
    await filterInputLoc.fill('chat');
    const catListbox = page.locator('#cat-filter-listbox');
    await catListbox.waitFor({ state: 'visible' });
    const catComboMetrics = await page.evaluate(() => {
      const box = document.querySelector('#cat-filter-box');
      const ul = document.querySelector('#cat-filter-listbox');
      const inp = document.querySelector('#cat-filter-input');
      const clr = document.querySelector('#cat-filter-clear');
      const statusBar = document.querySelector('#cat-filter-status-bar');
      const bRect = box.getBoundingClientRect();
      const uRect = ul.getBoundingClientRect();
      const opts = [...ul.querySelectorAll('[role="option"]')];
      return {
        role: inp.getAttribute('role'),
        expanded: inp.getAttribute('aria-expanded'),
        leftDiff: Math.round(Math.abs(uRect.left - bRect.left)),
        rightDiff: Math.round(Math.abs(uRect.right - bRect.right)),
        clipPath: getComputedStyle(box).clipPath,
        optionCount: opts.length,
        lastOptionText: opts[opts.length - 1]?.textContent?.trim() ?? '',
        clearBorderLeft: parseFloat(getComputedStyle(clr).borderLeftWidth),
        statusMarginTop: parseFloat(getComputedStyle(statusBar).marginTop),
      };
    });
    assert.equal(catComboMetrics.role, 'combobox');
    assert.equal(catComboMetrics.expanded, 'true');
    assert.equal(catComboMetrics.leftDiff, 0, `/categories/ listbox leftDiff=${catComboMetrics.leftDiff}`);
    assert.equal(catComboMetrics.rightDiff, 0, `/categories/ listbox rightDiff=${catComboMetrics.rightDiff}`);
    assert.ok(catComboMetrics.clipPath.includes('inset('), `Expected clipped bottom halo on #cat-filter-box when open, got ${catComboMetrics.clipPath}`);
    assert.equal(catComboMetrics.optionCount, 3, `Expected 2 matches + Show all (3 options) for "chat", got ${catComboMetrics.optionCount}`);
    assert.equal(catComboMetrics.lastOptionText, 'Show all 2 matching categories', `Unexpected Show all text for "chat": ${catComboMetrics.lastOptionText}`);
    assert.equal(catComboMetrics.clearBorderLeft, 0, `#cat-filter-clear border-left expected 0px, got ${catComboMetrics.clearBorderLeft}`);
    assert.equal(catComboMetrics.statusMarginTop, 16, `#cat-filter-status-bar marginTop expected 16px (mt-4), got ${catComboMetrics.statusMarginTop}`);

    // Broad query "team" caps visible matches at 3 + "Show all N matching categories" (4 options)
    await filterInputLoc.fill('team');
    await catListbox.waitFor({ state: 'visible' });
    const teamOpts = await catListbox.locator('[role="option"]').allTextContents();
    assert.equal(teamOpts.length, 4, `Expected 3 ranked matches + Show all (4 options) for "team", got ${teamOpts.length}`);
    assert.match(teamOpts[3].trim(), /^Show all \d+ matching categories$/);

    // ArrowDown -> Escape closes listbox
    await filterInputLoc.fill('chat');
    await catListbox.waitFor({ state: 'visible' });
    await filterInputLoc.press('ArrowDown');
    assert.equal(await filterInputLoc.getAttribute('aria-activedescendant'), 'cat-filter-opt-0');
    await filterInputLoc.press('Escape');
    assert.equal(await catListbox.isVisible(), false, 'Escape should close /categories/ listbox');
    assert.equal(await filterInputLoc.getAttribute('aria-expanded'), 'false');

    // 0-match "xyzzy" -> "Clear filter" option resets input & closes listbox
    await filterInputLoc.fill('xyzzy');
    await catListbox.waitFor({ state: 'visible' });
    const zeroOpts = await catListbox.locator('[role="option"]').allTextContents();
    assert.deepEqual(zeroOpts.map((t) => t.trim()), ['Clear filter']);
    await catListbox.locator('[role="option"]').first().click();
    assert.equal(await filterInputLoc.inputValue(), '', 'Clear filter option should reset #cat-filter-input');
    assert.equal(await catListbox.isVisible(), false, 'Clear filter option should close listbox');

    // Re-type "chat", ArrowDown + Enter navigates to top matching category page
    await filterInputLoc.fill('chat');
    await catListbox.waitFor({ state: 'visible' });
    await filterInputLoc.press('ArrowDown');
    await Promise.all([
      page.waitForNavigation({ waitUntil: 'load' }),
      filterInputLoc.press('Enter'),
    ]);
    assert.match(new URL(page.url()).pathname, /^\/categories\/[a-z0-9-]+\/$/);

    // 6. /categories/team-chat/: software heading links have single-signal hover (no underline) and clear ProductMark + 8px rule.
    await page.goto(`${baseUrl}/categories/team-chat/`, { waitUntil: 'load' });
    const teamsHeadingLink = page.locator('article h3 a', { hasText: 'Microsoft Teams' }).first();
    await teamsHeadingLink.hover();
    const teamHeadingCheck = await teamsHeadingLink.evaluate((a) => {
      const article = a.closest('article');
      const mark = article.querySelector('.pmark');
      const aRect = a.getBoundingClientRect();
      const artRect = article.getBoundingClientRect();
      const markRect = mark.getBoundingClientRect();
      return {
        textDecorationLine: getComputedStyle(a).textDecorationLine,
        bg: getComputedStyle(a).backgroundColor,
        clearsMark: aRect.left >= markRect.right - 1,
        clearsTopRule: aRect.top >= artRect.top + 8,
      };
    });
    assert.equal(teamHeadingCheck.textDecorationLine, 'none', `Category software heading link should have no underline on hover: ${teamHeadingCheck.textDecorationLine}`);
    assert.equal(teamHeadingCheck.bg, 'rgb(255, 212, 0)', 'Category software heading link should highlight yellow on hover');
    assert.ok(teamHeadingCheck.clearsMark, 'Category software heading link overlaps ProductMark');
    assert.ok(teamHeadingCheck.clearsTopRule, 'Category software heading link overlaps 8px top rule');

    // 7. /software/: #all-software A-Z grid renders OSS logo Avatars squares and 0 "{n} OSS" pills.
    await page.goto(`${baseUrl}/software/`, { waitUntil: 'load' });
    const swAzChecks = await page.evaluate(() => {
      const links = [...document.querySelectorAll('#all-software ul li a')];
      const withAvatars = links.filter((a) => a.querySelectorAll('.avatars .pmark').length > 0).length;
      const ossPills = [...document.querySelectorAll('#all-software ul li a span')].filter((s) =>
        /^\d+\s+OSS$/i.test(s.textContent.trim()),
      ).length;
      return { total: links.length, withAvatars, ossPills };
    });
    assert.ok(swAzChecks.total > 100, `Expected >100 A-Z rows on /software/, got ${swAzChecks.total}`);
    assert.equal(swAzChecks.ossPills, 0, `/software/ A-Z grid must have 0 "{n} OSS" pills, found ${swAzChecks.ossPills}`);
    assert.equal(swAzChecks.withAvatars, swAzChecks.total, `Every /software/ A-Z row should render OSS Avatars squares (${swAzChecks.withAvatars}/${swAzChecks.total})`);

    guards.assertClean('Detail tables, labels & category strips');
  } finally {
    await ctx.close();
  }
}

async function verifyToolSearchAndPrivacy(browser, baseUrl) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const networkLog = [];
  await installExternalMocks(ctx, { networkLog });
  const page = await ctx.newPage();
  const guards = attachErrorGuards(page, baseUrl);

  try {
    // 1. Mobile 390px: Clear 44x50px hit target, Option A inset focus ring, dropdown flush inset-x-0, clipped bottom halo.
    await page.goto(`${baseUrl}/`, { waitUntil: 'load' });
    await waitForIslands(page);

    const searchInput = page.locator('[data-search-input]').first();
    const findBtn = page.locator('form[role="search"] button[type="submit"]').first();
    const findXBefore = (await findBtn.boundingBox()).x;

    await searchInput.focus();
    await searchInput.fill('micro');
    const listbox = page.locator('[role="listbox"]').first();
    await listbox.waitFor({ state: 'visible' });

    const findXAfter = (await findBtn.boundingBox()).x;
    assert.equal(findXAfter, findXBefore, 'Find button shifted horizontally when Clear appeared');

    const clearBtn = page.locator('button[aria-label="Clear search"]').first();
    const clearBox = await clearBtn.boundingBox();
    assert.equal(Math.round(clearBox.width), 44, `Clear width @ 390px expected 44, got ${clearBox.width}`);
    assert.equal(Math.round(clearBox.height), 50, `Clear height @ 390px expected 50, got ${clearBox.height}`);

    const geom = await page.evaluate(() => {
      const form = document.querySelector('form[role="search"]');
      const bar = form.firstElementChild;
      const ul = form.querySelector('[role="listbox"]');
      const barRect = bar.getBoundingClientRect();
      const ulRect = ul.getBoundingClientRect();
      return {
        leftDiff: Math.round(Math.abs(ulRect.left - barRect.left)),
        rightDiff: Math.round(Math.abs(ulRect.right - barRect.right)),
        clipPath: getComputedStyle(bar).clipPath,
        hasClearInsetClass: Boolean(document.querySelector('.focus-inset-clear')),
        hasFindInsetClass: Boolean(document.querySelector('.focus-inset-find')),
      };
    });
    assert.equal(geom.leftDiff, 0, `ToolSearch dropdown left not flush: ${geom.leftDiff}`);
    assert.equal(geom.rightDiff, 0, `ToolSearch dropdown right not flush: ${geom.rightDiff}`);
    assert.ok(geom.clipPath && geom.clipPath.includes('inset('), `Expected bottom-clipped halo clip-path when open, got: ${geom.clipPath}`);
    assert.ok(geom.hasClearInsetClass && geom.hasFindInsetClass, 'Missing Option A inset focus ring classes');

    // Keyboard: ArrowDown moves activedescendant, Escape closes listbox, Clear focuses input.
    await searchInput.press('ArrowDown');
    const activeDesc = await searchInput.getAttribute('aria-activedescendant');
    assert.ok(activeDesc, 'ArrowDown should set aria-activedescendant');
    await searchInput.press('Escape');
    assert.equal(await listbox.isVisible(), false, 'Escape should close listbox');
    await clearBtn.click();
    assert.equal(await searchInput.inputValue(), '', 'Clear should empty search input');
    const isInputFocused = await searchInput.evaluate((el) => document.activeElement === el);
    assert.ok(isInputFocused, 'Clear should return focus to search input');

    // 2. /software/#q=micro (4 matches) pre-consent & post-consent zero leakage + heading focus + Clear reset.
    const assertZeroQueryLeakage = (phase) => {
      for (const entry of networkLog) {
        assert.equal(
          /micro|xyzzy/i.test(entry.url),
          false,
          `${phase}: query leaked in HTTP URL: ${entry.url}`,
        );
        assert.equal(
          /micro|xyzzy/i.test(entry.postData),
          false,
          `${phase}: query leaked in POST body (${entry.url}): ${entry.postData}`,
        );
        const referer = entry.headers.referer || entry.headers.referrer || '';
        assert.equal(
          /micro|xyzzy/i.test(referer),
          false,
          `${phase}: query leaked in Referer header (${entry.url}): ${referer}`,
        );
      }
    };

    await page.waitForLoadState('networkidle').catch(() => {});
    await page.waitForTimeout(400);
    networkLog.length = 0;
    await page.goto(`${baseUrl}/software/#q=micro`, { waitUntil: 'load' });
    await waitForIslands(page);
    await page.waitForSelector('h2:has-text("Results for")');
    await page.waitForTimeout(80);

    const microState = await page.evaluate(() => ({
      headingText: document.activeElement?.textContent?.trim() ?? '',
      headingTag: document.activeElement?.tagName ?? '',
      matchCount: document.querySelectorAll('section[aria-live="polite"] ul li').length,
      dirHidden: document.querySelector('[data-software-directory]')?.hidden,
    }));
    assert.equal(microState.headingTag, 'H2', 'Expected Results heading focused on /software/#q=micro arrival');
    assert.ok(microState.headingText.includes('Results for') && microState.headingText.includes('micro'), `Unexpected focused heading: ${microState.headingText}`);
    assert.equal(microState.matchCount, 4, `Expected 4 matches for #q=micro, got ${microState.matchCount}`);
    assert.equal(microState.dirHidden, true, 'Directory should be hidden during active #q filter');
    assertZeroQueryLeakage('pre-consent #q=micro');

    // 0-match /software/#q=xyzzy
    await page.goto(`${baseUrl}/software/#q=xyzzy`, { waitUntil: 'load' });
    await waitForIslands(page);
    await page.waitForSelector('text=No paid tools match');
    const xyzzyText = await page.locator('section[aria-live="polite"]').textContent();
    assert.ok(xyzzyText.includes('No paid tools match') && xyzzyText.includes('xyzzy'));
    assert.ok(xyzzyText.includes('Browse 53 categories'));
    assertZeroQueryLeakage('pre-consent #q=xyzzy');

    // Clear resets to /software/
    await page.locator('button[aria-label="Clear search"]').click();
    await page.waitForTimeout(50);
    assert.equal(new URL(page.url()).hash, '', 'Clear should remove #q hash and reset to /software/');
    const dirVisible = await page.evaluate(() => !document.querySelector('[data-software-directory]')?.hidden);
    assert.ok(dirVisible, 'Full software directory should reappear after Clear');

    // Typing "micro" in /software/ ToolSearch opens [role="listbox"]
    const swSearchInput = page.locator('[data-search-input]').first();
    await swSearchInput.fill('micro');
    const swListbox = page.locator('[role="listbox"]').first();
    await swListbox.waitFor({ state: 'visible' });
    assert.equal(await swListbox.locator('[role="option"]').count(), 4, '/software/ ToolSearch "micro" should open 4 listbox options');
    await swSearchInput.press('Escape');
    await page.locator('button[aria-label="Clear search"]').click();

    // Now accept analytics consent and repeat /software/#q=micro to verify post-consent zero leakage in aaarrr.js/Umami/Referer!
    await page.locator('[data-consent-state-a] button:has-text("Accept analytics")').click();
    await page.waitForTimeout(150);
    await page.waitForLoadState('networkidle').catch(() => {});
    await page.waitForTimeout(400);
    networkLog.length = 0;
    await page.goto(`${baseUrl}/software/#q=micro`, { waitUntil: 'load' });
    await waitForIslands(page);
    await page.waitForLoadState('networkidle').catch(() => {});
    await page.waitForTimeout(400);
    assertZeroQueryLeakage('post-consent #q=micro');

    guards.assertClean('ToolSearch & privacy proofs');
  } finally {
    await ctx.close();
  }
}

async function verifyNewsletterStates(browser, baseUrl) {
  // Desktop 9+ states in isolated context with dynamic waitlist/turnstile mocks.
  let waitlistMode = 'joined';
  let holdResolve = null;

  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  await installExternalMocks(ctx, {
    turnstileMode: 'auto',
    waitlistHandler: async (route) => {
      if (waitlistMode === 'hold') {
        await new Promise((r) => {
          holdResolve = r;
        });
        return route.fulfill({
          status: 201,
          contentType: 'application/json',
          headers: { 'access-control-allow-origin': '*' },
          body: JSON.stringify({ id: 'lead_hold', position: 1 }),
        });
      }
      if (waitlistMode === 'error') {
        return route.fulfill({
          status: 500,
          contentType: 'application/json',
          headers: { 'access-control-allow-origin': '*' },
          body: JSON.stringify({ error: { code: 'INTERNAL' } }),
        });
      }
      if (waitlistMode === 'limited') {
        return route.fulfill({
          status: 429,
          contentType: 'application/json',
          headers: { 'access-control-allow-origin': '*' },
          body: JSON.stringify({ error: { code: 'RATE_LIMITED' } }),
        });
      }
      if (waitlistMode === 'blocked') {
        return route.fulfill({
          status: 403,
          contentType: 'application/json',
          headers: { 'access-control-allow-origin': '*' },
          body: JSON.stringify({ error: { code: 'FORBIDDEN' } }),
        });
      }
      if (waitlistMode === 'existing') {
        return route.fulfill({
          status: 200,
          contentType: 'application/json',
          headers: { 'access-control-allow-origin': '*' },
          body: JSON.stringify({ existing: true }),
        });
      }
      if (waitlistMode === 'pending') {
        return route.fulfill({
          status: 202,
          contentType: 'application/json',
          headers: { 'access-control-allow-origin': '*' },
          body: JSON.stringify({ pending: true }),
        });
      }
      return route.fulfill({
        status: 201,
        contentType: 'application/json',
        headers: { 'access-control-allow-origin': '*' },
        body: JSON.stringify({ id: 'lead_ok', position: 7 }),
      });
    },
  });
  const page = await ctx.newPage();

  try {
    await page.goto(`${baseUrl}/software/slack/`, { waitUntil: 'load' });
    await waitForIslands(page);

    const nl = page.locator('#newsletter-software [data-newsletter-state]');
    await nl.scrollIntoViewIfNeeded();
    await page.waitForTimeout(150);

    const emailInput = nl.locator('input[name="email"]');
    const checkbox = nl.locator('button[role="checkbox"]');
    const submitBtn = nl.locator('button[type="submit"]');

    // 1. Default & checkbox/label alignment + focus-visible-only halo
    assert.equal(await nl.getAttribute('data-newsletter-state'), 'default');
    const desktopCbAlign = await nl.evaluate(() => {
      const cb = document.querySelector('#newsletter-software button[role="checkbox"]');
      const lbl = document.querySelector(`label[for="${cb.id}"]`);
      const cbRect = cb.getBoundingClientRect();
      const lblRect = lbl.getBoundingClientRect();
      return {
        topDiff: Math.abs(cbRect.top - lblRect.top),
      };
    });
    assert.ok(desktopCbAlign.topDiff <= 1, `Desktop Newsletter checkbox/label topDiff=${desktopCbAlign.topDiff} > 1`);

    // Mouse-clicking checkbox must not leave a stuck focus halo.
    await checkbox.click();
    const cbShadowAfterMouse = await checkbox.evaluate((el) => getComputedStyle(el).boxShadow);
    const cbZeroShadow =
      cbShadowAfterMouse === 'none' ||
      cbShadowAfterMouse
        .split(/,(?![^(]*\))/)
        .every((part) => /^rgba?\(0,\s*0,\s*0,\s*0\)\s+0px\s+0px\s+0px\s+0px$/.test(part.trim()));
    assert.ok(cbZeroShadow, `Mouse-clicking Newsletter checkbox left stuck halo: ${cbShadowAfterMouse}`);
    await checkbox.click(); // uncheck back to default

    // 2. Address format error
    await emailInput.fill('not-an-email');
    await submitBtn.click();
    assert.equal(await nl.getAttribute('data-newsletter-state'), 'invalid-email');
    assert.equal(await emailInput.getAttribute('aria-invalid'), 'true');
    assert.equal(await emailInput.inputValue(), 'not-an-email', 'Email should be retained on invalid-email');
    assert.ok(await emailInput.evaluate((el) => document.activeElement === el), 'Invalid email input should be focused');

    // 3. Unchecked permission recovery
    await emailInput.fill('dev@example.com');
    await submitBtn.click();
    assert.equal(await nl.getAttribute('data-newsletter-state'), 'invalid-permission');
    assert.equal(await checkbox.getAttribute('aria-invalid'), 'true');
    assert.equal(await emailInput.inputValue(), 'dev@example.com', 'Email retained on invalid-permission');
    assert.ok(await checkbox.evaluate((el) => document.activeElement === el), 'Unchecked checkbox should be focused');

    // Tick permission & verify Turnstile normal 300x65px loaded on focus.
    await checkbox.click();
    await page.waitForSelector('[data-mock-turnstile]');
    await page.waitForTimeout(50);
    const tsDesktop = await page.locator('[data-challenge-box]').evaluate((el) => ({
      sizeAttr: el.getAttribute('data-turnstile-size'),
      w: Math.round(el.getBoundingClientRect().width),
      h: Math.round(el.getBoundingClientRect().height),
    }));
    assert.equal(tsDesktop.sizeAttr, 'normal');
    assert.equal(tsDesktop.w, 300);
    assert.equal(tsDesktop.h, 65);

    // 4. Turnstile expiry -> turnstile-error + Reload check + mailto link + focus alert.
    await page.evaluate(() => {
      window.__lastTurnstileOpts?.['expired-callback']?.();
    });
    await nl.locator('button:has-text("Reload check")').waitFor({ state: 'visible' });
    assert.equal(await nl.getAttribute('data-newsletter-state'), 'turnstile-error');
    const reloadBtn = nl.locator('button:has-text("Reload check")');
    assert.ok(await reloadBtn.isVisible(), 'Reload check button visible on turnstile-error');
    const alertLink = nl.locator('[role="alert"] a[href="mailto:hello@osshunt.com"]');
    assert.ok(await alertLink.isVisible(), 'mailto:hello@osshunt.com visible in turnstile-error alert');
    assert.ok(
      await nl.locator('[role="alert"]').evaluate((el) => document.activeElement === el),
      'role="alert" should be focused on turnstile-error',
    );
    assert.equal(await emailInput.inputValue(), 'dev@example.com', 'Email retained on turnstile-error');
    assert.equal(await checkbox.getAttribute('aria-checked'), 'true', 'Tick retained on turnstile-error');

    await reloadBtn.click();
    await page.waitForTimeout(80);

    // 5. Blocked (Signups unavailable)
    waitlistMode = 'blocked';
    await submitBtn.click();
    await page.waitForTimeout(80);
    assert.equal(await nl.getAttribute('data-newsletter-state'), 'blocked');
    assert.ok(await nl.locator('[role="alert"] a[href="mailto:hello@osshunt.com"]').isVisible());
    assert.ok(await nl.locator('[role="alert"]').evaluate((el) => document.activeElement === el));
    assert.equal(await emailInput.inputValue(), 'dev@example.com');
    assert.equal(await checkbox.getAttribute('aria-checked'), 'true');

    // 6. Failed submission recovery (500)
    waitlistMode = 'error';
    await submitBtn.click();
    await page.waitForTimeout(80);
    assert.equal(await nl.getAttribute('data-newsletter-state'), 'error');
    assert.ok(await nl.locator('[role="alert"] a[href="mailto:hello@osshunt.com"]').isVisible());
    assert.ok(await nl.locator('[role="alert"]').evaluate((el) => document.activeElement === el));
    assert.equal(await emailInput.inputValue(), 'dev@example.com');
    assert.equal(await checkbox.getAttribute('aria-checked'), 'true');

    // 7. Rate limited (429)
    waitlistMode = 'limited';
    await submitBtn.click();
    await page.waitForTimeout(80);
    assert.equal(await nl.getAttribute('data-newsletter-state'), 'limited');
    assert.ok(await nl.locator('[role="alert"]').evaluate((el) => document.activeElement === el));
    assert.equal(await emailInput.inputValue(), 'dev@example.com');
    assert.equal(await checkbox.getAttribute('aria-checked'), 'true');

    // 8. Submitting (disabled, opacity 0.6, aria-busy="true", 0px footprint shift from ready form) + Joined (Confirmed)
    await page.goto(`${baseUrl}/software/slack/`, { waitUntil: 'load' });
    await waitForIslands(page);
    await nl.scrollIntoViewIfNeeded();
    await page.waitForTimeout(100);
    await emailInput.fill('submitting@example.com');
    await checkbox.click();
    await page.waitForSelector('[data-mock-turnstile]');
    await page.waitForTimeout(50);

    const boxBeforeSubmit = await nl.boundingBox();
    waitlistMode = 'hold';
    await submitBtn.click();
    await page.waitForTimeout(30);
    assert.equal(await nl.getAttribute('data-newsletter-state'), 'submitting');
    const subAttrs = await submitBtn.evaluate((b) => ({
      disabled: b.disabled,
      ariaBusy: b.getAttribute('aria-busy'),
      opacity: getComputedStyle(b).opacity,
    }));
    assert.equal(subAttrs.disabled, true);
    assert.equal(subAttrs.ariaBusy, 'true');
    assert.equal(subAttrs.opacity, '0.6');
    const boxDuringSubmit = await nl.boundingBox();
    assert.ok(Math.abs(boxDuringSubmit.height - boxBeforeSubmit.height) <= 0.5, `Submitting caused footprint shift: ${boxBeforeSubmit.height} -> ${boxDuringSubmit.height}`);
    holdResolve?.();
    await page.waitForTimeout(80);
    assert.equal(await nl.getAttribute('data-newsletter-state'), 'joined');
    assert.ok(await nl.locator('text=Check your inbox').isVisible());
    await nl.locator('button:has-text("Use a different address")').click();
    assert.equal(await nl.getAttribute('data-newsletter-state'), 'default');

    // 9. Already subscribed (existing)
    waitlistMode = 'existing';
    await emailInput.fill('dup@example.com');
    await checkbox.click();
    await page.waitForTimeout(60);
    await submitBtn.click();
    await page.waitForTimeout(80);
    assert.equal(await nl.getAttribute('data-newsletter-state'), 'existing');
    assert.ok(await nl.locator('text=You are already subscribed.').isVisible());

    // 10. Pending confirmation (202)
    await page.goto(`${baseUrl}/software/slack/`, { waitUntil: 'load' });
    await waitForIslands(page);
    await nl.scrollIntoViewIfNeeded();
    await page.waitForTimeout(100);
    waitlistMode = 'pending';
    await emailInput.fill('pend@example.com');
    await checkbox.click();
    await page.waitForTimeout(60);
    await submitBtn.click();
    await page.waitForTimeout(80);
    assert.equal(await nl.getAttribute('data-newsletter-state'), 'pending');
    assert.ok(await nl.locator('text=Your spot is saved.').isVisible());
  } finally {
    await ctx.close();
  }

  // Compact 320px Newsletter states (<318px compact Turnstile, 124x44px Reload check + Subscribe pair, retained error).
  const ctx320 = await browser.newContext({ viewport: { width: 320, height: 800 } });
  await installExternalMocks(ctx320, {
    turnstileMode: 'no-auto-token',
    waitlistHandler: (route) =>
      route.fulfill({
        status: 500,
        contentType: 'application/json',
        body: JSON.stringify({ error: { code: 'ERR' } }),
      }),
  });
  const page320 = await ctx320.newPage();
  try {
    await page320.goto(`${baseUrl}/software/slack/`, { waitUntil: 'load' });
    await waitForIslands(page320);
    const nl = page320.locator('#newsletter-software [data-newsletter-state]');
    await nl.scrollIntoViewIfNeeded();
    await page320.waitForTimeout(150);

    const emailInput = nl.locator('input[name="email"]');
    const checkbox = nl.locator('button[role="checkbox"]');
    const submitBtn = nl.locator('button[type="submit"]');

    const mobileCbAlign = await nl.evaluate(() => {
      const cb = document.querySelector('#newsletter-software button[role="checkbox"]');
      const lbl = document.querySelector(`label[for="${cb.id}"]`);
      return { topDiff: Math.abs(cb.getBoundingClientRect().top - lbl.getBoundingClientRect().top) };
    });
    assert.ok(mobileCbAlign.topDiff <= 1, `320px Newsletter checkbox/label topDiff=${mobileCbAlign.topDiff} > 1`);

    await emailInput.fill('compact@example.com');
    await checkbox.click();
    await page320.waitForSelector('[data-mock-turnstile]');

    // Compact Turnstile cutoff < 318px => 150x140px
    const tsCompact = await page320.locator('[data-challenge-box]').evaluate((el) => ({
      sizeAttr: el.getAttribute('data-turnstile-size'),
      w: Math.round(el.getBoundingClientRect().width),
      h: Math.round(el.getBoundingClientRect().height),
    }));
    assert.equal(tsCompact.sizeAttr, 'compact', '320px viewport should trigger Turnstile compact mode (<318px)');
    assert.equal(tsCompact.w, 150);
    assert.equal(tsCompact.h, 140);

    // Challenge required when no token yet
    await submitBtn.click();
    assert.equal(await nl.getAttribute('data-newsletter-state'), 'challenge');
    assert.ok(await nl.locator('[role="alert"]:has-text("Please complete the check")').isVisible());

    // Turnstile expiry => 124x44px Reload check + Subscribe pair
    await page320.evaluate(() => {
      window.__lastTurnstileOpts?.['expired-callback']?.();
    });
    await nl.locator('button:has-text("Reload check")').waitFor({ state: 'visible' });
    assert.equal(await nl.getAttribute('data-newsletter-state'), 'turnstile-error');
    const reloadBox = await nl.locator('button:has-text("Reload check")').boundingBox();
    const subBox = await submitBtn.boundingBox();
    assert.equal(Math.round(reloadBox.width), 124, `320px Reload check width expected 124, got ${reloadBox.width}`);
    assert.equal(Math.round(reloadBox.height), 44, `320px Reload check height expected 44, got ${reloadBox.height}`);
    assert.equal(Math.round(subBox.width), 124, `320px Subscribe width expected 124, got ${subBox.width}`);
    assert.equal(Math.round(subBox.height), 44, `320px Subscribe height expected 44, got ${subBox.height}`);
    assert.ok(await nl.locator('[role="alert"] a[href="mailto:hello@osshunt.com"]').isVisible());
    assert.equal(await emailInput.inputValue(), 'compact@example.com');
    assert.equal(await checkbox.getAttribute('aria-checked'), 'true');
  } finally {
    await ctx320.close();
  }
}

async function verifyConsentBannerAndUmami(browser, baseUrl) {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  await installExternalMocks(ctx);
  const page = await ctx.newPage();
  const guards = attachErrorGuards(page, baseUrl);

  try {
    await page.goto(`${baseUrl}/`, { waitUntil: 'load' });
    await waitForIslands(page);

    // 1. State A fixed bottom z-40 > header z-30 & < Dialog z-50, visible in initial viewport, Umami blocked.
    const stateA = page.locator('[data-consent-state-a]');
    await stateA.waitFor({ state: 'visible' });
    const aMetrics = await page.evaluate(() => {
      const banner = document.querySelector('[data-consent-state-a]');
      const header = document.querySelector('header');
      const bStyle = getComputedStyle(banner);
      const hStyle = getComputedStyle(header);
      const bRect = banner.getBoundingClientRect();
      return {
        position: bStyle.position,
        bottom: bStyle.bottom,
        bannerZ: Number(bStyle.zIndex),
        headerZ: Number(hStyle.zIndex),
        rectBottom: Math.round(bRect.bottom),
        innerHeight: window.innerHeight,
        bodyPaddingBottom: getComputedStyle(document.body).paddingBottom,
        scrollHeightBefore: document.documentElement.scrollHeight,
        umamiPresent: Boolean(document.getElementById('aaarrr-umami')),
      };
    });
    assert.equal(aMetrics.position, 'fixed');
    assert.equal(aMetrics.bottom, '0px');
    assert.equal(aMetrics.bannerZ, 40);
    assert.ok(aMetrics.bannerZ > aMetrics.headerZ, `Banner z (${aMetrics.bannerZ}) must exceed header z (${aMetrics.headerZ})`);
    assert.ok(aMetrics.rectBottom <= aMetrics.innerHeight + 1, 'State A banner must sit inside initial viewport bottom');
    assert.equal(aMetrics.bodyPaddingBottom, '0px', `Consent State A must add 0px body padding-bottom, got ${aMetrics.bodyPaddingBottom}`);
    assert.equal(aMetrics.umamiPresent, false, 'Umami script must NOT load before consent acceptance');

    // 2. Open State B from Preferences -> focus trap -> Esc returns focus to Preferences button.
    const prefsBtn = stateA.locator('button:has-text("Preferences")');
    await prefsBtn.click();
    const dialog = page.locator('[role="dialog"][data-slot="dialog-content"]');
    await dialog.waitFor({ state: 'visible' });
    const dialogZ = await dialog.evaluate((el) => Number(getComputedStyle(el).zIndex));
    assert.ok(dialogZ > aMetrics.bannerZ, `Dialog z (${dialogZ}) must exceed banner z (${aMetrics.bannerZ})`);

    // Verify Tab stays trapped inside State B dialog.
    for (let i = 0; i < 10; i += 1) {
      await page.keyboard.press('Tab');
      const inside = await page.evaluate(() => Boolean(document.activeElement?.closest('[role="dialog"]')));
      assert.ok(inside, `Tab step ${i + 1} escaped State B dialog focus trap`);
    }

    await page.keyboard.press('Escape');
    await dialog.waitFor({ state: 'hidden' });
    const returnedToPrefs = await prefsBtn.evaluate((el) => document.activeElement === el);
    assert.ok(returnedToPrefs, 'Closing State B via Esc should return focus to State A Preferences opener');

    // 3. Open State B -> turn Analytics On -> Save preferences -> State A disappears, Umami loads, focus lands on footer Privacy & consent.
    await prefsBtn.click();
    await dialog.waitFor({ state: 'visible' });
    await dialog.getByRole('button', { name: 'On', exact: true }).click();
    await dialog.getByRole('button', { name: 'Save preferences', exact: true }).click();
    await stateA.waitFor({ state: 'hidden' });

    const afterAccept = await page.evaluate(() => ({
      decided: document.documentElement.dataset.consentDecided,
      bodyPaddingBottom: getComputedStyle(document.body).paddingBottom,
      scrollHeightAfter: document.documentElement.scrollHeight,
      umamiPresent: Boolean(document.getElementById('aaarrr-umami')),
      activeIsFooterPrefs: document.activeElement === document.querySelector('footer [data-consent-preferences]'),
    }));
    assert.equal(afterAccept.decided, 'true');
    assert.equal(afterAccept.bodyPaddingBottom, '0px');
    assert.equal(
      afterAccept.scrollHeightAfter,
      aMetrics.scrollHeightBefore,
      `Consent State A decision changed documentElement.scrollHeight (${aMetrics.scrollHeightBefore} -> ${afterAccept.scrollHeightAfter})`,
    );
    assert.equal(afterAccept.umamiPresent, true, 'Umami script must load after accepting analytics');
    assert.ok(afterAccept.activeIsFooterPrefs, 'Save preferences should move focus to footer Privacy & consent');

    // Reload: State A stays hidden and Umami loads cleanly.
    await page.waitForLoadState('networkidle').catch(() => {});
    await page.waitForTimeout(500);
    await page.reload({ waitUntil: 'load' });
    await waitForIslands(page);
    const persisted = await page.evaluate(() => ({
      stateADisplay: document.querySelector('[data-consent-state-a]')
        ? getComputedStyle(document.querySelector('[data-consent-state-a]')).display
        : 'none',
      umamiPresent: Boolean(document.getElementById('aaarrr-umami')),
    }));
    assert.equal(persisted.stateADisplay, 'none', 'State A must stay hidden on reload once decided');
    assert.equal(persisted.umamiPresent, true, 'Umami must stay active on reload when analytics accepted');

    // Reopen from footer Privacy & consent -> Analytics On preserved -> withdraw -> reload -> focus returns to footer Privacy & consent & Umami blocked.
    const footerPrefs = page.locator('footer [data-consent-preferences]');
    await footerPrefs.click();
    await dialog.waitFor({ state: 'visible' });
    assert.equal(await dialog.getByRole('button', { name: 'On', exact: true }).getAttribute('aria-pressed'), 'true');
    await dialog.getByRole('button', { name: 'Off', exact: true }).click();
    await page.waitForLoadState('networkidle').catch(() => {});
    await page.waitForTimeout(500);
    await Promise.all([
      page.waitForNavigation({ waitUntil: 'load' }),
      dialog.getByRole('button', { name: 'Save preferences', exact: true }).click(),
    ]);
    await waitForIslands(page);
    await page.waitForLoadState('networkidle').catch(() => {});
    const afterWithdraw = await page.evaluate(() => ({
      umamiPresent: Boolean(document.getElementById('aaarrr-umami')),
      activeIsFooterPrefs: document.activeElement === document.querySelector('footer [data-consent-preferences]'),
    }));
    assert.equal(afterWithdraw.umamiPresent, false, 'Umami must stay absent after consent withdrawal');
    assert.ok(afterWithdraw.activeIsFooterPrefs, 'Withdrawal reload should restore focus to footer Cookies');

    // Verify footer renders Cookies (<button data-consent-preferences>) before Privacy (<a href="/privacy/">): API · Badges · Cookies · Privacy · Terms.
    const footerSplit = await page.evaluate(() => {
      const privacyLink = document.querySelector('footer a[href="/privacy/"]');
      const consentBtn = document.querySelector('footer button[data-consent-preferences]');
      const footerNav = consentBtn?.closest('nav');
      const navLabels = footerNav
        ? [...footerNav.querySelectorAll('a, button')].map((el) => el.textContent?.trim() ?? '')
        : [];
      const cookiesBeforePrivacy = Boolean(
        consentBtn &&
          privacyLink &&
          (consentBtn.compareDocumentPosition(privacyLink) & Node.DOCUMENT_POSITION_FOLLOWING) !== 0,
      );
      return {
        privacyText: privacyLink?.textContent?.trim() ?? null,
        consentText: consentBtn?.textContent?.trim() ?? null,
        navLabels,
        cookiesBeforePrivacy,
      };
    });
    assert.equal(footerSplit.consentText, 'Cookies', 'Footer must expose Cookies trigger');
    assert.equal(footerSplit.privacyText, 'Privacy', 'Footer must expose Privacy link');
    assert.ok(footerSplit.cookiesBeforePrivacy, 'Footer Cookies button must precede Privacy link');
    assert.deepEqual(
      footerSplit.navLabels,
      ['Methodology', 'Submit correction', 'API', 'Badges', 'Cookies', 'Privacy', 'Terms'],
      `Footer link order mismatch: ${JSON.stringify(footerSplit.navLabels)}`,
    );

    // Footer Privacy navigates to /privacy/ (instead of opening consent modal).
    await page.waitForLoadState('networkidle').catch(() => {});
    await page.waitForTimeout(500);
    await Promise.all([
      page.waitForNavigation({ waitUntil: 'load' }),
      page.locator('footer a[href="/privacy/"]').click(),
    ]);
    await waitForIslands(page);
    await page.waitForLoadState('networkidle').catch(() => {});
    await page.waitForTimeout(500);
    assert.equal(new URL(page.url()).pathname, '/privacy/', 'Footer Privacy link must navigate to /privacy/');

    // /privacy/ copy references "Cookies" and its [data-consent-preferences] button ("Cookie preferences") opens State B modal.
    const privacyBodyText = await page.locator('main').innerText();
    assert.ok(
      privacyBodyText.includes('withdraw at any time with "Cookies" at the foot of every page'),
      '/privacy/ copy must reference "Cookies" at the foot of every page',
    );
    const privacyPagePrefsBtn = page.locator('main button[data-consent-preferences]');
    assert.equal((await privacyPagePrefsBtn.innerText()).trim(), 'Cookie preferences');
    await privacyPagePrefsBtn.click();
    await dialog.waitFor({ state: 'visible' });
    await page.keyboard.press('Escape');
    await dialog.waitFor({ state: 'hidden' });
    const focusedPrivacyBtn = await privacyPagePrefsBtn.evaluate((el) => document.activeElement === el);
    assert.ok(focusedPrivacyBtn, 'Closing State B from /privacy/ must return focus to Cookie preferences button');

    // Mobile drawer renders Cookies (<button data-consent-preferences>) before Privacy (<a href="/privacy/">) and both work independently.
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(`${baseUrl}/`, { waitUntil: 'load' });
    await waitForIslands(page);
    await page.waitForLoadState('networkidle').catch(() => {});
    await page.waitForTimeout(500);
    await page.locator('#mobile-menu-open').click();
    const drawer = page.locator('#mobile-nav-drawer');
    await drawer.waitFor({ state: 'visible' });
    const drawerSplit = await drawer.evaluate((d) => {
      const privacyLink = d.querySelector('a[href="/privacy/"]');
      const consentBtn = d.querySelector('button[data-consent-preferences]');
      const rowLabels = consentBtn?.parentElement
        ? [...consentBtn.parentElement.querySelectorAll('a, button')].map((el) => el.textContent?.trim() ?? '')
        : [];
      const cookiesBeforePrivacy = Boolean(
        consentBtn &&
          privacyLink &&
          (consentBtn.compareDocumentPosition(privacyLink) & Node.DOCUMENT_POSITION_FOLLOWING) !== 0,
      );
      return {
        privacyText: privacyLink?.textContent?.trim() ?? null,
        consentText: consentBtn?.textContent?.trim() ?? null,
        rowLabels,
        cookiesBeforePrivacy,
      };
    });
    assert.equal(drawerSplit.consentText, 'Cookies', 'Mobile drawer must expose Cookies trigger');
    assert.equal(drawerSplit.privacyText, 'Privacy', 'Mobile drawer must expose Privacy link');
    assert.ok(drawerSplit.cookiesBeforePrivacy, 'Mobile drawer Cookies button must precede Privacy link');
    assert.deepEqual(
      drawerSplit.rowLabels,
      ['Cookies', 'Privacy'],
      `Mobile drawer footer row mismatch: ${JSON.stringify(drawerSplit.rowLabels)}`,
    );

    await drawer.locator('button[data-consent-preferences]').click();
    await dialog.waitFor({ state: 'visible' });
    await page.keyboard.press('Escape');
    await dialog.waitFor({ state: 'hidden' });

    await page.locator('#mobile-menu-open').click();
    await drawer.waitFor({ state: 'visible' });
    await Promise.all([
      page.waitForNavigation({ waitUntil: 'load' }),
      drawer.locator('a[href="/privacy/"]').click(),
    ]);
    await waitForIslands(page);
    await page.waitForLoadState('networkidle').catch(() => {});
    await page.waitForTimeout(500);
    assert.equal(new URL(page.url()).pathname, '/privacy/', 'Mobile drawer Privacy link must navigate to /privacy/');

    guards.assertClean('Consent State A/B & Umami gating');
  } finally {
    await ctx.close();
  }
}

async function verifyBadgeWorkerAndTabs(browser, baseUrl) {
  // 1. Verify worker.mjs against dist/badges.json.
  const workerMod = await import(pathToFileURL(path.join(SITE_DIR, 'worker.mjs')).href);
  const badgesJsonText = await fs.readFile(path.join(DIST_DIR, 'badges.json'), 'utf8');
  const env = {
    ASSETS: {
      async fetch(reqOrUrl) {
        const raw =
          reqOrUrl instanceof URL
            ? reqOrUrl.href
            : typeof reqOrUrl === 'string'
              ? reqOrUrl
              : reqOrUrl.url;
        const u = new URL(raw);
        if (u.pathname === '/badges.json') {
          return new Response(badgesJsonText, { status: 200, headers: { 'content-type': 'application/json' } });
        }
        return new Response('Not found', { status: 404 });
      },
    },
  };

  const svgRes = await workerMod.default.fetch(new Request('https://osshunt.com/badge/mattermost.svg'), env);
  assert.equal(svgRes.status, 200);
  assert.ok(svgRes.headers.get('content-type').includes('image/svg+xml'));
  const svgBody = await svgRes.text();
  assert.ok(svgBody.includes('rx="0"'), 'Mattermost badge SVG must have rx="0"');
  assert.equal(svgBody.includes('crispEdges'), false, 'Mattermost badge SVG must NOT have crispEdges');

  const jsonRes = await workerMod.default.fetch(new Request('https://osshunt.com/badge/mattermost.json'), env);
  assert.equal(jsonRes.status, 200);
  const jsonBody = await jsonRes.json();
  assert.equal(jsonBody.schemaVersion, 1);
  assert.equal(jsonBody.label, 'OSSHunt');
  assert.equal(jsonBody.color, 'ffd400');

  const missRes = await workerMod.default.fetch(new Request('https://osshunt.com/badge/unknown-tool.svg'), env);
  assert.equal(missRes.status, 404);
  assert.ok((await missRes.text()).includes('not listed'));

  // 2. Verify BadgeEmbedTabs clipboard fallback on /alternatives/mattermost/.
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  await installExternalMocks(ctx);
  const page = await ctx.newPage();
  const guards = attachErrorGuards(page, baseUrl);
  try {
    await page.addInitScript(() => {
      Object.defineProperty(navigator, 'clipboard', {
        configurable: true,
        value: {
          writeText: () => Promise.reject(new Error('denied')),
        },
      });
    });
    await page.goto(`${baseUrl}/alternatives/mattermost/`, { waitUntil: 'load' });
    await waitForIslands(page);

    const badgeSection = page.locator('section.badge-mark');
    await badgeSection.scrollIntoViewIfNeeded();
    await page.waitForTimeout(100);

    // Markdown tab clipboard failure => "Copy failed. Select snippet" + snippet selected.
    const copyBtn = badgeSection.locator('button:has-text("Copy")');
    await copyBtn.click();
    await badgeSection.locator('button:has-text("Copy failed. Select snippet")').waitFor({ state: 'visible' });
    const selectedMd = await page.evaluate(() => window.getSelection()?.toString() ?? '');
    assert.ok(selectedMd.includes('/badge/mattermost.svg'), `Expected Markdown snippet selected, got: ${selectedMd}`);

    // Shields.io tab clipboard failure => "Copy failed. Select URL" + URL selected.
    await badgeSection.locator('[role="tab"]:has-text("Shields.io")').click();
    await badgeSection.locator('button:has-text("Copy")').click();
    await badgeSection.locator('button:has-text("Copy failed. Select URL")').waitFor({ state: 'visible' });
    const selectedUrl = await page.evaluate(() => window.getSelection()?.toString() ?? '');
    assert.ok(selectedUrl.startsWith('https://img.shields.io/endpoint?'), `Expected Shields.io URL selected, got: ${selectedUrl}`);

    guards.assertClean('Badge Worker & BadgeEmbedTabs');
  } finally {
    await ctx.close();
  }
}

async function verifyAccessibilityAndKeyboard(browser, baseUrl) {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  await installExternalMocks(ctx);
  const page = await ctx.newPage();
  const guards = attachErrorGuards(page, baseUrl);

  let axeSource = '';
  if (AXE_PATH) {
    axeSource = await fs.readFile(AXE_PATH, 'utf8');
  }

  try {
    const auditRoutes = ['/', '/software/', '/software/slack/', '/alternatives/mattermost/', '/categories/', '/privacy/', '/api/'];
    for (const routePath of auditRoutes) {
      await page.goto(`${baseUrl}${routePath}`, { waitUntil: 'load' });
      await waitForIslands(page);

      if (axeSource) {
        await page.addScriptTag({ content: axeSource });
        const axeResult = await page.evaluate(() => window.axe.run());
        const serious = axeResult.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical');
        assert.deepEqual(serious, [], `${routePath} axe serious/critical violations: ${JSON.stringify(serious)}`);
      }

      const audit = await page.evaluate(() => {
        const parseRgba = (str) => {
          const m = str.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([0-9.]+))?\)/);
          if (!m) return null;
          return { r: Number(m[1]), g: Number(m[2]), b: Number(m[3]), a: m[4] === undefined ? 1 : Number(m[4]) };
        };
        const lum = ({ r, g, b }) => {
          const toLin = (c) => {
            const s = c / 255;
            return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
          };
          return 0.2126 * toLin(r) + 0.7152 * toLin(g) + 0.0722 * toLin(b);
        };
        const ratio = (fg, bg) => {
          const l1 = lum(fg);
          const l2 = lum(bg);
          return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
        };
        const effectiveBg = (el) => {
          let cur = el;
          while (cur) {
            const bg = parseRgba(getComputedStyle(cur).backgroundColor);
            if (bg && bg.a > 0.1) return bg;
            cur = cur.parentElement;
          }
          return { r: 255, g: 255, b: 255, a: 1 };
        };

        const issues = [];
        // Landmarks & H1
        const mains = document.querySelectorAll('main');
        if (mains.length !== 1) issues.push(`Expected 1 <main>, got ${mains.length}`);
        if (!document.querySelector('header')) issues.push('Missing <header>');
        if (!document.querySelector('footer')) issues.push('Missing <footer>');
        const h1s = [...document.querySelectorAll('h1')].filter((h) => h.offsetParent !== null);
        if (h1s.length !== 1) issues.push(`Expected 1 visible <h1>, got ${h1s.length}`);

        // Interactive accessible names
        const controls = [...document.querySelectorAll('a[href], button, input, select, textarea')].filter(
          (el) => el.offsetParent !== null && !el.closest('[aria-hidden="true"]') && !el.closest('[inert]') && el.tabIndex !== -1,
        );
        for (const el of controls) {
          let name = el.getAttribute('aria-label') || '';
          const lb = el.getAttribute('aria-labelledby');
          if (!name && lb) name = document.getElementById(lb)?.textContent?.trim() || '';
          if (!name && el.id) {
            const lbl = document.querySelector(`label[for="${CSS.escape(el.id)}"]`);
            if (lbl) name = lbl.textContent?.trim() || '';
          }
          if (!name) name = el.textContent?.trim() || el.getAttribute('title') || '';
          if (!name) {
            const img = el.querySelector('img[alt]');
            if (img) name = img.getAttribute('alt') || '';
          }
          if (!name) {
            issues.push(`Unnamed interactive control: ${el.tagName} ${el.className}`);
          }
        }

        // Images alt attribute
        for (const img of document.querySelectorAll('img')) {
          if (!img.hasAttribute('alt')) issues.push(`<img> missing alt attribute: ${img.getAttribute('src')}`);
        }

        // Contrast audit on visible text nodes
        const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
        let contrastFails = 0;
        let checked = 0;
        let node;
        while ((node = walker.nextNode())) {
          if (!node.nodeValue || !node.nodeValue.trim()) continue;
          const el = node.parentElement;
          if (!el || el.offsetParent === null || el.closest('[inert]') || el.closest('[aria-hidden="true"]')) continue;
          const cs = getComputedStyle(el);
          if (cs.visibility === 'hidden' || parseFloat(cs.opacity) === 0 || (parseFloat(cs.width) <= 2 && cs.overflow === 'hidden')) continue;
          const fg = parseRgba(cs.color);
          const bg = effectiveBg(el);
          if (!fg || !bg) continue;
          const fontSize = parseFloat(cs.fontSize);
          const weight = parseInt(cs.fontWeight, 10) || 400;
          const isLarge = fontSize >= 24 || (fontSize >= 18.66 && weight >= 700);
          const minAA = isLarge ? 3.0 : 4.5;
          const cr = ratio(fg, bg);
          checked += 1;
          if (cr < minAA) {
            contrastFails += 1;
            if (issues.length < 10) {
              issues.push(`Contrast ${cr.toFixed(2)}:1 < ${minAA} on "${node.nodeValue.trim().slice(0, 30)}"`);
            }
          }
        }

        return { issues, checked, contrastFails };
      });

      assert.deepEqual(audit.issues, [], `${routePath} WCAG audit issues: ${audit.issues.join(' | ')}`);
      assert.ok(audit.checked > 10, `${routePath} expected >10 text nodes audited, got ${audit.checked}`);
    }

    // Keyboard traversal on /
    await page.goto(`${baseUrl}/`, { waitUntil: 'load' });
    await waitForIslands(page);
    await page.keyboard.press('Tab');
    const skipFocused = await page.evaluate(() => document.activeElement?.getAttribute('href') === '#main');
    assert.ok(skipFocused, 'First Tab should focus Skip to content (#main) link');
    for (let i = 0; i < 8; i += 1) {
      await page.keyboard.press('Tab');
    }
    const progressed = await page.evaluate(() => Boolean(document.activeElement && document.activeElement !== document.body));
    assert.ok(progressed, 'Keyboard Tab traversal should advance through focusable controls');

    guards.assertClean('WCAG 2.2 AA/AAA & keyboard traversal');
  } finally {
    await ctx.close();
  }
}

async function captureScreenshots(browser, baseUrl, outDir) {
  await fs.mkdir(outDir, { recursive: true });
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  await installExternalMocks(ctx);
  const page = await ctx.newPage();

  const targets = [
    { name: 'home', route: '/', fullPage: false },
    { name: 'software-slack', route: '/software/slack/', fullPage: true },
    { name: 'alt-mattermost', route: '/alternatives/mattermost/', fullPage: true },
    { name: 'categories', route: '/categories/', fullPage: true },
  ];

  try {
    // Capture first-visit desktop home showing State A fixed consent banner.
    await page.goto(`${baseUrl}/`, { waitUntil: 'load' });
    await waitForIslands(page);
    await page.locator('[data-chip="slack"]').click();
    await page.screenshot({ path: path.join(outDir, 'home-desktop-1440-consent.png'), fullPage: false });

    // Accept necessary only so full-page captures show the clean page layout.
    await page.locator('[data-consent-state-a] button:has-text("Necessary only")').click();
    await page.waitForTimeout(100);

    for (const t of targets) {
      await page.setViewportSize({ width: 1440, height: 900 });
      await page.goto(`${baseUrl}${t.route}`, { waitUntil: 'load' });
      await waitForIslands(page);
      if (t.route === '/') await page.locator('[data-chip="slack"]').click();
      await page.screenshot({
        path: path.join(outDir, `${t.name}-desktop-1440.png`),
        fullPage: t.fullPage,
      });

      await page.setViewportSize({ width: 390, height: 844 });
      await page.goto(`${baseUrl}${t.route}`, { waitUntil: 'load' });
      await waitForIslands(page);
      if (t.route === '/') await page.locator('[data-chip="slack"]').click();
      await page.screenshot({
        path: path.join(outDir, `${t.name}-mobile-390.png`),
        fullPage: t.name !== 'home',
      });
    }
  } finally {
    await ctx.close();
  }
}

async function verifyLlmsTxt(baseUrl) {
  const res = await fetch(`${baseUrl}/llms.txt`);
  assert.equal(res.status, 200, '/llms.txt status');
  const type = res.headers.get('content-type') ?? '';
  assert.match(type, /^text\/plain/, `/llms.txt content-type: ${type}`);
  const body = await res.text();
  assert.ok(body.startsWith('# OSSHunt'), '/llms.txt starts with "# OSSHunt"');
  return 'ok';
}

async function verifyCalculator(browser, baseUrl) {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  await installExternalMocks(ctx);
  const page = await ctx.newPage();
  const guards = attachErrorGuards(page, baseUrl);
  const total = () => page.locator('[data-calculator] [data-total]').first().innerText();

  try {
    // Defaults: six picks, 50 seats, 12 tiles on 4 columns, partial-fit count computed from the data.
    await page.goto(`${baseUrl}/calculator/`, { waitUntil: 'load' });
    await waitForIslands(page);
    assert.match(await total(), /^\$51,240\s*\/year$/, 'default total');
    assert.equal(await page.locator('[data-tile]').count(), 12, 'desktop shows 12 tiles per page');
    assert.equal(await page.locator('[data-tile][aria-pressed="true"]').count(), 6, 'six default picks');
    assert.equal(await page.locator('[data-row]').count(), 6, 'six swap rows');
    const cols = await page.locator('[data-grid] > div').evaluate((el) => getComputedStyle(el).gridTemplateColumns.split(' ').length);
    assert.equal(cols, 4, 'desktop grid has 4 columns');
    assert.match(await page.locator('[data-page-count]').innerText(), /^1 \/ \d+$/);
    assert.match(await page.locator('[data-caveat]').innerText(), /Not free, just unlicensed\..*Six partial fits, not feature parity\./);

    // Toggling a tile updates the total, the swap list and the selected count.
    await page.locator('[data-tile="docusign"]').click();
    assert.equal(await page.locator('[data-tile="docusign"]').getAttribute('aria-pressed'), 'false');
    assert.match(await total(), /^\$44,640\s*\/year$/, 'total after dropping Docusign');
    assert.equal(await page.locator('[data-row]').count(), 5);
    assert.match(await page.locator('[data-count]').innerText(), /^5 selected$/);
    assert.match(page.url(), /[?&]seats=50/, 'URL written');
    assert.ok(!page.url().includes('docusign'), 'URL drops the unselected tool');
    await page.locator('[data-tile="docusign"]').click();
    assert.match(await total(), /^\$51,240/);

    // Seats stepper.
    await page.getByRole('button', { name: 'More seats' }).click();
    assert.equal(await page.locator('[data-seats]').inputValue(), '51');
    assert.match(await total(), /^\$52,\d{3}/);
    await page.getByRole('button', { name: 'Fewer seats' }).click();
    assert.match(await total(), /^\$51,240/);

    // Search "doc": 4 matches, non-matches leave the layout, hidden selection is noted, Esc clears.
    await page.locator('[data-q]').fill('doc');
    await page.locator('[data-matches]').waitFor();
    assert.equal(await page.locator('[data-matches]').innerText(), '4 matches');
    await page.waitForFunction(() => document.querySelectorAll('[data-tile]').length === 4, null, { timeout: 2000 });
    assert.match(await page.locator('[data-hidden-note]').innerText(), /^5 of your selected tools are hidden by this search\. They stay in the swap list\. Esc clears\.$/);
    assert.equal(await page.locator('[data-row]').count(), 6, 'selection stays in the swap list while hidden');
    assert.equal(await page.locator('[data-page-count]').innerText(), '1 / 1');
    assert.equal(await page.getByRole('button', { name: 'Next page' }).isDisabled(), true, 'one page disables the arrows');
    await page.keyboard.press('Escape');
    await page.waitForFunction(() => document.querySelectorAll('[data-tile]').length === 12, null, { timeout: 2000 });
    assert.equal(await page.locator('[data-q]').inputValue(), '');

    // "/" focuses search; slider pages with the keyboard and the arrows.
    await page.locator('[data-q]').blur();
    await page.keyboard.press('/');
    assert.equal(await page.evaluate(() => document.activeElement?.hasAttribute('data-q')), true, '"/" focuses search');
    await page.locator('[data-q]').blur();
    const firstTile = await page.locator('[data-tile]').first().getAttribute('data-tile');
    await page.locator('[data-slider]').focus();
    await page.keyboard.press('ArrowRight');
    assert.match(await page.locator('[data-page-count]').innerText(), /^2 \//);
    await page.waitForFunction((id) => document.querySelector('[data-tile]')?.getAttribute('data-tile') !== id, firstTile, { timeout: 2000 });
    assert.equal(await page.locator('[data-slider]').getAttribute('aria-valuenow'), '2');
    await page.getByRole('button', { name: 'Previous page' }).click();
    assert.match(await page.locator('[data-page-count]').innerText(), /^1 \//);

    // Live region announces the total.
    await page.waitForFunction(() => /\$51,240 per year/.test(document.querySelector('[data-live]')?.textContent ?? ''));

    // URL params prefill.
    await page.goto(`${baseUrl}/calculator/?tools=docusign&seats=10`, { waitUntil: 'load' });
    await waitForIslands(page);
    await page.waitForFunction(() => /\$1,320/.test(document.querySelector('[data-calculator] [data-total]')?.textContent ?? ''));
    assert.equal(await page.locator('[data-tile][aria-pressed="true"]').count(), 1);
    assert.equal(await page.locator('[data-seats]').inputValue(), '10');
    assert.equal(await page.locator('[data-cta]').getAttribute('href'), '/compare/docusign--documenso/', 'single pick compares its pair');
    await page.goto(`${baseUrl}/calculator/?tools=bogus,slack&seats=abc`, { waitUntil: 'load' });
    await waitForIslands(page);
    await page.waitForFunction(() => document.querySelectorAll('[data-row]').length === 1);
    assert.equal(await page.locator('[data-seats]').inputValue(), '50', 'invalid seats fall back to the default');

    // Home: the calculator replaces Entry prices on desktop and deep-links into the full page.
    await page.goto(`${baseUrl}/`, { waitUntil: 'load' });
    await waitForIslands(page);
    assert.equal(await page.getByText('Entry prices, highest-reach categories first').count(), 0);
    assert.equal(await page.getByText('A price is not a cost comparison').count(), 0);
    await page.locator('#calculator').scrollIntoViewIfNeeded();
    await page.waitForSelector('#calculator [data-calculator] [data-tile]');
    await page.waitForFunction(() => document.querySelector('#calculator astro-island[client="visible"]:not([ssr])'));
    await page.locator('#calculator [data-tile="docusign"]').click();
    const deep = await page.locator('#calculator [data-open-full]').getAttribute('href');
    assert.equal(deep, '/calculator/?tools=slack,zoom,salesforce,1password,zendesk&seats=50');

    // Software page links into the calculator.
    await page.goto(`${baseUrl}/software/slack/`, { waitUntil: 'load' });
    assert.equal(await page.locator('[data-add-to-calculator]').getAttribute('href'), '/calculator/?tools=slack');

    // Tablet: two columns, 9 tiles on 3 columns.
    await page.setViewportSize({ width: 768, height: 1100 });
    await page.goto(`${baseUrl}/calculator/`, { waitUntil: 'load' });
    await waitForIslands(page);
    await page.waitForFunction(() => document.querySelectorAll('[data-tile]').length === 9);
    const tabletCols = await page.locator('[data-grid] > div').evaluate((el) => getComputedStyle(el).gridTemplateColumns.split(' ').length);
    assert.equal(tabletCols, 3);

    // Mobile: pinned summary bar hides once the swap list is in view; tap targets are at least 44px.
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(`${baseUrl}/calculator/`, { waitUntil: 'load' });
    await waitForIslands(page);
    await page.evaluate(() => window.scrollTo(0, 100));
    await page.locator('[data-bar]').waitFor({ state: 'visible' });
    assert.match(await page.locator('[data-bar]').innerText(), /\$51,240[\s\S]*6 tools · 50 seats · licence spend[\s\S]*Swap list/);
    for (const sel of ['[data-tile]', '[data-bar-go]', '[data-slider]', 'button[aria-label="Next page"]', 'button[aria-label="More seats"]']) {
      const box = await page.locator(sel).first().boundingBox();
      assert.ok(box && box.width >= 44 && box.height >= 44, `${sel} is at least 44px (${box?.width}x${box?.height})`);
    }
    await page.locator('[data-bar-go]').dispatchEvent('click');
    await page.locator('[data-bar]').waitFor({ state: 'hidden' });

    // Mobile home: teaser instead of the calculator; its button carries picks and seats.
    await page.goto(`${baseUrl}/`, { waitUntil: 'load' });
    await page.locator('[data-teaser]').scrollIntoViewIfNeeded();
    await page.waitForFunction(() => document.querySelector('#calculator astro-island[client="visible"]:not([ssr]) [data-teaser]'));
    assert.equal(await page.locator('#calculator [data-calculator]').isVisible(), false, 'no full calculator on mobile');
    assert.equal(await page.locator('[data-chip-tool]').count(), 5);
    assert.equal(await page.locator('[data-chip-tool][aria-pressed="true"]').count(), 3);
    assert.match(await page.locator('[data-teaser-total]').innerText(), /^\$5,569\s*\/year$/);
    assert.equal(await page.locator('[data-teaser-cta]').getAttribute('href'), '/calculator/?tools=slack,zoom,salesforce&seats=10');
    await page.locator('[data-teaser-cta]').click();
    await page.waitForURL(/\/calculator\/\?tools=slack,zoom,salesforce&seats=10/);
    await waitForIslands(page);
    await page.waitForFunction(() => document.querySelectorAll('[data-row]').length === 3);
    assert.equal(await page.locator('[data-seats]').inputValue(), '10');

    // Reduced motion: no fade, instant reflow.
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(`${baseUrl}/calculator/`, { waitUntil: 'load' });
    await waitForIslands(page);
    await page.locator('[data-q]').fill('doc');
    await page.waitForFunction(() => document.querySelectorAll('[data-tile]').length === 4, null, { timeout: 400 });

    guards.assertClean('calculator');
  } finally {
    await ctx.close();
  }
}

async function main() {
  const { chromium } = await import(pathToFileURL(PLAYWRIGHT_CORE_PATH).href);
  const browser = await chromium.launch({
    executablePath: CHROME_PATH,
    headless: true,
    args: ['--no-sandbox', '--disable-dev-shm-usage'],
  });

  let activeServer = null;
  const cleanup = async () => {
    if (activeServer) {
      const s = activeServer;
      activeServer = null;
      await s.stop();
    }
    await Promise.race([
      browser.close().catch(() => {}),
      new Promise((r) => setTimeout(r, 3000)),
    ]);
  };

  process.on('SIGINT', async () => {
    await cleanup();
    process.exit(130);
  });
  process.on('SIGTERM', async () => {
    await cleanup();
    process.exit(143);
  });

  try {
    // Phase 1: Static site/dist via astro preview
    activeServer = await startAstroServer('preview');
    const previewUrl = activeServer.baseUrl;

    await record('astro preview: 15 routes x 8 viewports + live ToolSearch', () =>
      runCleanCrawlAndGeometry(browser, previewUrl, 'astro preview'),
    );
    await record('astro preview: 0.00 CLS & 900/640px CSS grid snaps', () =>
      verifyClsAndGridSnaps(browser, previewUrl),
    );
    await record('astro preview: typography, proof strip, monochrome marks, header hover, HeroLoop 12 samples & 0px shift', () =>
      verifyHomeVisualsAndHeroLoop(browser, previewUrl),
    );
    await record('astro preview: 64px Newsletter clearances, table inset padding, self-host labels, single-line strips', () =>
      verifyDetailTablesLabelsAndCategoryStrips(browser, previewUrl),
    );
    await record('astro preview: ToolSearch geometry + /software/#q zero leakage pre/post-consent', () =>
      verifyToolSearchAndPrivacy(browser, previewUrl),
    );
    await record('astro preview: Newsletter 9+ desktop & 3 compact 320px states + <318px Turnstile cutoff', () =>
      verifyNewsletterStates(browser, previewUrl),
    );
    await record('astro preview: Consent State A fixed bottom z-40, State B focus trap, Umami gating', () =>
      verifyConsentBannerAndUmami(browser, previewUrl),
    );
    await record('astro preview: Badge Worker SVG/JSON + BadgeEmbedTabs clipboard fallbacks', () =>
      verifyBadgeWorkerAndTabs(browser, previewUrl),
    );
    await record('astro preview: WCAG 2.2 AA/AAA contrast, landmarks, labels, keyboard traversal', () =>
      verifyAccessibilityAndKeyboard(browser, previewUrl),
    );

    await record('astro preview: licence calculator (total, search, paging, URL state, teaser, mobile bar)', () =>
      verifyCalculator(browser, previewUrl),
    );

    await record('astro preview: /llms.txt is text/plain and starts with "# OSSHunt"', () =>
      verifyLlmsTxt(previewUrl),
    );

    if (SCREENSHOTS_DIR) {
      await record(`Capture Gate screenshots -> ${SCREENSHOTS_DIR}`, () =>
        captureScreenshots(browser, previewUrl, SCREENSHOTS_DIR),
      );
    }

    await activeServer.stop();
    activeServer = null;

    // Phase 2: Live astro dev (--ignore-lock on ephemeral port)
    activeServer = await startAstroServer('dev');
    const devUrl = activeServer.baseUrl;

    // Warm up Vite dev module graph once so initial dependency optimization settles before assertions.
    {
      const warmCtx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
      await installExternalMocks(warmCtx);
      const warmPage = await warmCtx.newPage();
      await warmPage.goto(`${devUrl}/`, { waitUntil: 'load' });
      await waitForIslands(warmPage);
      await warmPage.waitForTimeout(300);
      await warmCtx.close();
    }

    await record('astro dev: 15 routes x 8 viewports + live ToolSearch (zero hydration/asset errors)', () =>
      runCleanCrawlAndGeometry(browser, devUrl, 'astro dev'),
    );
    await record('astro dev: HeroLoop + Consent State A/B + /software/#q=micro', async () => {
      await verifyHomeVisualsAndHeroLoop(browser, devUrl);
      await verifyConsentBannerAndUmami(browser, devUrl);
      await verifyToolSearchAndPrivacy(browser, devUrl);
    });
  } finally {
    await cleanup();
  }

  const failed = results.filter((r) => !r.ok);
  console.log(`\nE2E Summary: ${results.length - failed.length}/${results.length} passed`);
  process.exit(failed.length > 0 ? 1 : 0);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
