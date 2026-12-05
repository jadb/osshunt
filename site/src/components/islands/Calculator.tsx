import { useCallback, useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { buttonVariants } from '@/components/ui/button';
import {
  caveat,
  calcHref,
  DEFAULT_SEATS,
  DEFAULT_TOOLS,
  dollars,
  MAX_SEATS,
  matchesQuery,
  parseCalcUrl,
  parseSeats,
  plural,
  summarize,
  type CalcTool,
} from '@/lib/calculator-core';
import { cn } from '@/lib/utils';
import { ArrowRight, PageSlider, SeatStepper, SwapRow, Tile } from './calculator-parts';

export interface CalculatorProps {
  tools: CalcTool[];
  checked: string;
  /** `page` is /calculator/ (h1, URL state, mobile bar); `home` is the home section. */
  variant?: 'page' | 'home';
}

const DEBOUNCE_MS = 80;
const FADE_MS = 160;
const MOVE_MS = 220;
const reduced = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
const sameList = (a: string[], b: string[]) => a.length === b.length && a.every((x, i) => x === b[i]);

export default function Calculator({ tools, checked, variant = 'page' }: CalculatorProps) {
  const isPage = variant === 'page';
  const byId = useMemo(() => new Map(tools.map((t) => [t.id, t])), [tools]);
  const defaults = useMemo(() => ({ tools: DEFAULT_TOOLS.filter((id) => byId.has(id)), seats: DEFAULT_SEATS }), [byId]);
  const uid = useId();

  const [selected, setSelected] = useState<Set<string>>(() => new Set(defaults.tools));
  const [seats, setSeatsState] = useState(DEFAULT_SEATS);
  const [seatText, setSeatText] = useState(String(DEFAULT_SEATS));
  const [query, setQuery] = useState('');
  const [q, setQ] = useState(''); // debounced
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(12);
  const [fading, setFading] = useState<Set<string>>(new Set());
  const [barOn, setBarOn] = useState(false);
  const [announce, setAnnounce] = useState('');

  const searchRef = useRef<HTMLInputElement>(null);
  const swapRef = useRef<HTMLElement>(null);
  const tileRefs = useRef(new Map<string, HTMLElement>());
  const firstRects = useRef<Map<string, DOMRect> | null>(null);
  const instant = useRef(true);

  // ---- URL state (/calculator/ only) -----------------------------------------------------------------
  const writeUrl = useCallback(
    (sel: Set<string>, n: number) => {
      if (!isPage) return;
      const ids = tools.filter((t) => sel.has(t.id)).map((t) => t.id);
      history.replaceState(null, '', `${location.pathname}?tools=${ids.join(',')}&seats=${n}`);
    },
    [isPage, tools],
  );

  useEffect(() => {
    const desktop = matchMedia('(min-width: 1024px)');
    const sync = () => setPageSize(desktop.matches ? 12 : 9);
    sync();
    desktop.addEventListener('change', sync);
    if (isPage) {
      const p = parseCalcUrl(location.search, new Set(byId.keys()), defaults);
      setSelected(new Set(p.tools));
      setSeatsState(p.seats);
      setSeatText(String(p.seats));
    }
    return () => desktop.removeEventListener('change', sync);
  }, [isPage, byId, defaults]);

  // ---- search + paging --------------------------------------------------------------------------------
  useEffect(() => {
    if (query === q) return;
    const t = setTimeout(() => {
      instant.current = false;
      setQ(query);
      setPage(1);
    }, DEBOUNCE_MS);
    return () => clearTimeout(t);
  }, [query, q]);

  const matches = useMemo(() => tools.filter((t) => matchesQuery(t, q)), [tools, q]);
  const pages = Math.max(1, Math.ceil(matches.length / pageSize));
  const safePage = Math.min(page, pages);
  const target = useMemo(() => matches.slice((safePage - 1) * pageSize, safePage * pageSize).map((t) => t.id), [matches, safePage, pageSize]);

  const [shown, setShown] = useState<string[]>(() => tools.slice(0, 12).map((t) => t.id));

  const commit = useCallback((next: string[], animate: boolean) => {
    if (animate) {
      const rects = new Map<string, DOMRect>();
      tileRefs.current.forEach((el, id) => rects.set(id, el.getBoundingClientRect()));
      firstRects.current = rects;
    } else firstRects.current = null;
    setFading(new Set());
    setShown(next);
  }, []);

  // Non-matches fade out holding their slot, then leave the layout and the matches slide into the freed slots.
  useEffect(() => {
    if (sameList(shown, target)) return;
    const animate = !instant.current && !reduced();
    const leaving = shown.filter((id) => !target.includes(id));
    if (!animate || leaving.length === 0) {
      commit(target, animate);
      return;
    }
    setFading(new Set(leaving));
    const t = setTimeout(() => commit(target, true), FADE_MS);
    return () => clearTimeout(t);
  }, [target, shown, commit]);

  // FLIP: persistent tiles animate from their old slot; tiles that were not on screen fade in.
  useLayoutEffect(() => {
    const first = firstRects.current;
    firstRects.current = null;
    if (!first) return;
    tileRefs.current.forEach((el, id) => {
      const from = first.get(id);
      if (!from) {
        el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: FADE_MS, easing: 'ease-out' });
        return;
      }
      const to = el.getBoundingClientRect();
      const dx = from.left - to.left;
      const dy = from.top - to.top;
      if (dx || dy) el.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: 'none' }], { duration: MOVE_MS, easing: 'ease-in-out' });
    });
  }, [shown]);

  const goPage = (p: number) => {
    instant.current = true;
    setPage(Math.min(pages, Math.max(1, p)));
  };

  const clearSearch = useCallback(() => {
    instant.current = false;
    setQuery('');
    setQ('');
    setPage(1);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== '/' || e.metaKey || e.ctrlKey || e.altKey) return;
      const el = e.target as HTMLElement | null;
      if (el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.isContentEditable)) return;
      if (!matchMedia('(min-width: 768px)').matches) return;
      e.preventDefault();
      searchRef.current?.focus();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);

  // ---- selection + seats ------------------------------------------------------------------------------
  const toggle = (id: string) => {
    const next = new Set(selected);
    if (!next.delete(id)) next.add(id);
    setSelected(next);
    writeUrl(next, seats);
  };
  const setSeats = (n: number) => {
    const v = Math.min(MAX_SEATS, Math.max(1, n));
    setSeatsState(v);
    setSeatText(String(v));
    writeUrl(selected, v);
  };
  const commitSeatText = () => setSeats(parseSeats(seatText, seats));

  const picked = useMemo(() => tools.filter((t) => selected.has(t.id)), [tools, selected]);
  const sum = useMemo(() => summarize(picked, seats), [picked, seats]);
  const hidden = q ? picked.filter((t) => !matchesQuery(t, q)).length : 0;
  const visible = shown.map((id) => byId.get(id)!).filter(Boolean);

  // ---- result: announce + CTA + mobile bar -----------------------------------------------------------
  useEffect(() => {
    const t = setTimeout(
      () => setAnnounce(`Licence spend you could drop: ${dollars(sum.total)} per year, ${sum.count} ${plural(sum.count, 'tool', 'tools')}, ${seats} ${plural(seats, 'seat', 'seats')}.`),
      250,
    );
    return () => clearTimeout(t);
  }, [sum.total, sum.count, seats]);

  useEffect(() => {
    if (!isPage || !swapRef.current || !('IntersectionObserver' in window)) return;
    const io = new IntersectionObserver(([e]) => setBarOn(!e.isIntersecting && e.boundingClientRect.top > 0));
    io.observe(swapRef.current);
    return () => io.disconnect();
  }, [isPage]);

  const only = picked.length === 1 ? picked[0] : null;
  const cta =
    only?.alt
      ? { href: `/compare/${only.alt.pair}/`, label: `Compare ${only.name}` }
      : { href: '/software/', label: picked.length > 1 ? 'Browse comparisons' : 'Browse paid tools' };

  const H = isPage ? 'h1' : 'h2';
  const total = dollars(sum.total);

  return (
    <div
      data-calculator
      data-variant={variant}
      className={cn('flex flex-col gap-8 lg:gap-12', isPage && 'pb-24 md:pb-0')}
      onKeyDown={(e) => {
        if (e.key === 'Escape' && query) {
          e.preventDefault();
          clearSearch();
        }
      }}
    >
      <header className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between lg:gap-12">
        <div className="flex flex-col gap-3 lg:max-w-[860px] lg:gap-4">
          <p className="m-0 font-mono text-[12px] leading-[16px] font-semibold tracking-[0.08em] text-[var(--ink-2)] uppercase lg:text-[13px]">Licence calculator</p>
          <H className="font-display text-[40px] leading-[40px] font-black tracking-[-0.03em] text-[var(--ink)] md:text-[48px] md:leading-[48px] lg:text-[64px] lg:leading-[64px]">
            What your stack costs in seats
          </H>
        </div>
        <p className="m-0 max-w-[560px] text-[16px] leading-[24px] text-[var(--ink-2)] lg:w-[340px] lg:shrink-0 lg:text-[17px] lg:leading-[26px]">
          Pick the paid tools you pay per seat. We pair each with its sourced open-source alternative and print the fit.
        </p>
      </header>

      <div className="flex flex-col gap-5 md:grid md:grid-cols-2 md:items-start lg:grid-cols-[560px_minmax(0,1fr)] lg:items-stretch lg:gap-0 lg:border-[3px] lg:border-[var(--ink)]">
        {/* ---------------- picker ---------------- */}
        <section aria-label="Pick your paid tools" className="flex min-w-0 flex-col gap-5 border-[3px] border-[var(--ink)] p-4 md:p-5 lg:gap-6 lg:border-0 lg:border-r-[3px] lg:p-10">
          <div className="flex items-baseline justify-between gap-3">
            <h3 className="font-sans text-[20px] leading-[24px] font-extrabold text-[var(--ink)] lg:text-[24px] lg:leading-[30px]">
              <span className="lg:hidden">Which paid tools?</span>
              <span className="hidden lg:inline">Which paid tools do you use?</span>
            </h3>
            <span data-count className="font-mono text-[12px] leading-[16px] text-[var(--ink-2)] lg:text-[13px]">{picked.length} selected</span>
          </div>

          <div>
            <div className="relative flex h-[52px] items-center gap-3 border-[3px] border-[var(--ink)] bg-[var(--paper)] px-4 focus-within:shadow-[0_0_0_3px_var(--paper),0_0_0_9px_var(--band)] lg:h-14">
              <svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true" className="shrink-0">
                <circle cx="7.5" cy="7.5" r="5.5" />
                <path d="M11.5 11.5L16 16" strokeLinecap="square" />
              </svg>
              <input
                ref={searchRef}
                data-q
                type="search"
                aria-label={`Search ${tools.length} paid tools`}
                aria-controls={`${uid}-grid`}
                autoComplete="off"
                spellCheck={false}
                placeholder={`Search ${tools.length} paid tools`}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="h-full min-w-0 flex-1 appearance-none bg-transparent text-[17px] leading-[22px] text-[var(--ink)] outline-none focus-visible:shadow-none focus-visible:outline-none placeholder:text-[var(--ink-3)] [&::-webkit-search-cancel-button]:hidden"
              />
              {q ? (
                <span data-matches className="shrink-0 border border-[var(--ink)] bg-[var(--band)] px-[7px] py-[3px] font-mono text-[12px] leading-[16px] font-semibold text-[var(--ink)]">
                  {matches.length} {plural(matches.length, 'match', 'matches')}
                </span>
              ) : (
                <kbd aria-hidden="true" className="hidden shrink-0 border border-[var(--rule-muted)] px-[7px] py-[3px] font-mono text-[12px] leading-[16px] font-semibold text-[var(--ink-2)] md:block">/</kbd>
              )}
            </div>
            {hidden > 0 && (
              <p data-hidden-note className="m-0 mt-4 text-[14px] leading-[21px] text-[var(--ink-2)]">
                {hidden} of your selected {plural(hidden, 'tool is', 'tools are')} hidden by this search. {hidden === 1 ? 'It stays' : 'They stay'} in the swap list. <kbd className="font-mono font-bold text-[var(--ink)]">Esc</kbd> clears.
              </p>
            )}
          </div>

          <div id={`${uid}-grid`} data-grid className="min-h-[104px] pt-[11px] lg:min-h-[363px]">
            {visible.length === 0 && q ? (
              <p className="m-0 text-[15px] leading-[22px] text-[var(--ink-2)]">No paid tool matches &ldquo;{q}&rdquo;.</p>
            ) : (
              <div className="grid grid-cols-3 gap-x-2.5 gap-y-[18px] lg:grid-cols-4 lg:gap-x-3 lg:gap-y-5">
                {visible.map((t) => (
                  <Tile
                    key={t.id}
                    ref={(el) => {
                      if (el) tileRefs.current.set(t.id, el);
                      else tileRefs.current.delete(t.id);
                    }}
                    tool={t}
                    on={selected.has(t.id)}
                    query={q}
                    fading={fading.has(t.id)}
                    onToggle={toggle}
                  />
                ))}
              </div>
            )}
          </div>

          <PageSlider page={safePage} pages={pages} onPage={goPage} label="Tool pages" />

          <div className="flex flex-col gap-4 border-t border-[var(--rule-muted)] pt-5 lg:pt-6">
            <p className="m-0 text-[17px] leading-[22px] font-semibold text-[var(--ink)]">How many people need a seat?</p>
            <SeatStepper text={seatText} onText={setSeatText} onCommit={commitSeatText} onStep={(d) => setSeats(seats + d)} />
          </div>

          <p className="m-0 text-[14px] leading-[21px] text-[var(--ink-2)]">
            Entry per-seat price per month, as published on each vendor&apos;s pricing page. Tools without a verified USD per-seat price stay out of the total.{' '}
            <span className="font-mono text-[var(--ink)]">Checked {checked}</span>
            {!isPage && (
              <>
                {' '}
                <a
                  data-open-full
                  href={calcHref(picked.map((t) => t.id), seats)}
                  className="focus-halo font-bold text-[var(--ink)] hover:bg-[var(--band)]"
                >
                  Open the full calculator
                </a>
              </>
            )}
          </p>
        </section>

        {/* ---------------- result ---------------- */}
        <div className="flex min-w-0 flex-col gap-5 lg:gap-0">
          <section ref={swapRef} aria-label="Your swap list" data-swap className="border-[3px] border-[var(--ink)] lg:flex-1 lg:border-0">
            <div className="flex items-baseline justify-between px-4 pt-5 pb-3 lg:px-10 lg:pt-10 lg:pb-5">
              <h3 className="font-sans text-[20px] leading-[24px] font-extrabold text-[var(--ink)] lg:text-[24px] lg:leading-[30px]">Your swap list</h3>
              <span data-meta className="font-mono text-[12px] leading-[16px] text-[var(--ink-2)] lg:text-[13px]">
                {seats.toLocaleString('en-US')} {plural(seats, 'seat', 'seats')} · <span className="lg:hidden">/year</span>
                <span className="hidden lg:inline">per year</span>
              </span>
            </div>
            <div className="px-4 lg:px-10">
              {picked.length === 0 ? (
                <p data-empty className="m-0 border-t border-[var(--rule-muted)] py-6 text-[15px] leading-[22px] text-[var(--ink-2)]">
                  Pick a paid tool to see the open-source alternative we pair with it.
                </p>
              ) : (
                <ul className="m-0 list-none p-0">
                  {picked.map((t) => (
                    <SwapRow key={t.id} tool={t} cost={t.price == null ? null : dollars(t.price * seats * 12)} />
                  ))}
                </ul>
              )}
              <div className="flex items-center justify-between gap-3 border-t-[3px] border-[var(--ink)] pt-3.5 pb-4 lg:h-[60px] lg:py-0">
                <span className="text-[13px] leading-[16px] font-extrabold tracking-[0.06em] text-[var(--ink)] uppercase lg:w-[140px] lg:shrink-0 lg:text-[14px]">Seat spend</span>
                <span data-seat-spend className="font-mono text-[16px] leading-[20px] font-extrabold text-[var(--ink)] lg:w-[96px] lg:shrink-0 lg:text-right lg:text-[17px]">
                  {total}
                  <span className="text-[var(--ink-2)] lg:hidden"> → <span className="font-medium">$0</span></span>
                </span>
                <span className="hidden w-[56px] shrink-0 justify-center lg:flex" aria-hidden="true"><ArrowRight size={18} className="text-[var(--ink)]" /></span>
                <span className="hidden grow text-[14px] leading-[18px] font-extrabold tracking-[0.06em] text-[var(--ink)] uppercase lg:block">Licence spend</span>
                <span className="hidden font-mono text-[17px] leading-[22px] font-extrabold text-[var(--ink)] lg:block">$0</span>
              </div>
              {sum.unpriced.length > 0 && (
                <p data-unpriced-note className="m-0 pb-4 text-[14px] leading-[21px] text-[var(--ink-2)] lg:pb-6">
                  {sum.unpriced.map((t) => t.name).join(', ')} {plural(sum.unpriced.length, 'has', 'have')} no verified price and {plural(sum.unpriced.length, 'stays', 'stay')} out of the total.
                </p>
              )}
            </div>
          </section>

          <section aria-label="Result" className="flex flex-col border-[3px] border-[var(--ink)] lg:border-0">
            <div className="flex flex-col gap-1 bg-[var(--band)] p-4 md:px-5 lg:gap-3 lg:border-t-[3px] lg:border-[var(--ink)] lg:px-10 lg:pt-8 lg:pb-9">
              <p className="m-0 text-[13px] leading-[16px] font-bold text-[var(--ink)] lg:text-[15px] lg:leading-[18px]">
                Licence spend you could drop
              </p>
              <p data-total className="m-0 font-display text-[44px] leading-[44px] font-black tracking-[-0.04em] text-[var(--ink)] md:text-[56px] md:leading-[56px] lg:text-[96px] lg:leading-[88px]">
                {total}
                <span className="text-[20px] tracking-[-0.01em] lg:text-[40px]"> /year</span>
              </p>
            </div>
            <div className="flex flex-col gap-4 border-t-[3px] border-[var(--ink)] p-4 md:px-5 lg:flex-row lg:items-center lg:justify-between lg:gap-8 lg:px-10 lg:pt-7 lg:pb-8">
              <p data-caveat className="m-0 text-[14px] leading-[21px] text-[var(--ink-2)] lg:max-w-[330px]">
                <strong className="font-bold text-[var(--ink)]">Not free, just unlicensed.</strong> {caveat(sum.partial)}
              </p>
              <a
                data-cta
                href={cta.href}
                className={cn(buttonVariants({ variant: 'ink', size: 'lg' }), 'group h-[52px] w-full text-[16px] font-extrabold no-underline lg:h-14 lg:w-auto lg:shrink-0 lg:px-6 lg:text-[17px]')}
              >
                <span>{cta.label}</span>
                <ArrowRight className="text-[var(--band)] group-hover:text-[var(--ink)]" />
              </a>
            </div>
          </section>
        </div>
      </div>

      <p role="status" aria-live="polite" aria-atomic="true" className="sr-only" data-live>{announce}</p>

      {isPage && (
        <div
          data-bar
          hidden={!barOn}
          className="fixed inset-x-0 bottom-0 z-30 flex h-[72px] items-center justify-between gap-3 border-t-[3px] border-[var(--band)] bg-[var(--ink)] px-4 md:hidden"
        >
          <div className="flex min-w-0 flex-col gap-0.5">
            <span data-bar-total className="font-mono text-[20px] leading-[24px] font-extrabold text-[var(--band)]">
              {total}
              <span className="text-[13px] leading-[16px] font-medium text-white"> /year</span>
            </span>
            <span className="truncate text-[13px] leading-[16px] text-[var(--rule-muted)]">
              {sum.count} {plural(sum.count, 'tool', 'tools')} · {seats.toLocaleString('en-US')} {plural(seats, 'seat', 'seats')} · licence spend
            </span>
          </div>
          <button
            type="button"
            data-bar-go
            onClick={() => swapRef.current?.scrollIntoView({ behavior: reduced() ? 'auto' : 'smooth', block: 'start' })}
            className="focus-halo-bordered flex h-11 shrink-0 cursor-pointer items-center gap-2 border-2 border-white px-3.5 text-[15px] leading-[18px] font-extrabold text-white"
          >
            Swap list
            <svg width="12" height="14" viewBox="0 0 12 14" fill="none" stroke="var(--band)" strokeWidth="2" aria-hidden="true"><path d="M6 0v12M1 7l5 5 5-5" /></svg>
          </button>
        </div>
      )}
    </div>
  );
}
