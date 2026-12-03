import * as React from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardFooter, CardHeader } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

export type HeroFit = 'drop-in' | 'partial' | 'different-approach';

export interface HeroAlt {
  id: string;
  logo?: string;
  name: string;
  short: string;
  fit: HeroFit;
  license: string;
  osi: boolean;
  tier: string;
  selfHost: boolean | null | undefined;
  selfHostMode?: string | null;
  hostedOffer?: boolean | null;
  url?: string;
  repo?: string;
  limits: number;
  limitsSummary?: string | null;
  outsideSponsor?: string | null;
  sourceUrl?: string | null;
}

export interface HeroScene {
  id: string;
  chip: string;
  name: string;
  logo?: string;
  price: string;
  priceLabel?: string;
  total: number;
  pages: HeroAlt[][];
}

export interface HeroLoopProps {
  scenes: HeroScene[];
  checked: string;
  className?: string;
}

type GeomShape =
  | {
      tag: 'path';
      d: string;
      fill?: string;
      stroke?: string;
      strokeWidth?: number;
      strokeLinecap?: 'round' | 'square' | 'butt';
      fillRule?: 'evenodd';
    }
  | {
      tag: 'circle';
      cx: number;
      cy: number;
      r: number;
      fill?: string;
      stroke?: string;
      strokeWidth?: number;
    }
  | {
      tag: 'rect';
      x: number;
      y: number;
      width: number;
      height: number;
      rx?: number;
      fill?: string;
    };

const PAID_MARKS: Record<string, GeomShape[]> = {
  slack: [
    { tag: 'rect', x: 2, y: 8.4, width: 9.6, height: 3.2, rx: 1.6, fill: 'currentColor' },
    { tag: 'circle', cx: 10, cy: 3.6, r: 1.6, fill: 'currentColor' },
    { tag: 'rect', x: 12.4, y: 2, width: 3.2, height: 9.6, rx: 1.6, fill: 'currentColor' },
    { tag: 'circle', cx: 20.4, cy: 10, r: 1.6, fill: 'currentColor' },
    { tag: 'rect', x: 12.4, y: 12.4, width: 9.6, height: 3.2, rx: 1.6, fill: 'currentColor' },
    { tag: 'circle', cx: 14, cy: 20.4, r: 1.6, fill: 'currentColor' },
    { tag: 'rect', x: 8.4, y: 12.4, width: 3.2, height: 9.6, rx: 1.6, fill: 'currentColor' },
    { tag: 'circle', cx: 3.6, cy: 14, r: 1.6, fill: 'currentColor' },
  ],
  'microsoft-teams': [
    { tag: 'path', fillRule: 'evenodd', d: 'M2 7h11v11H2zM4.5 9.5v2h2V16h2v-4.5h2v-2z', fill: 'currentColor' },
    { tag: 'circle', cx: 17, cy: 6, r: 2.5, fill: 'currentColor' },
    { tag: 'path', d: 'M14.5 10H22v5a4 4 0 0 1-4 4h-.5a4 4 0 0 1-3-1.4z', fill: 'currentColor' },
  ],
  notion: [
    {
      tag: 'path',
      fillRule: 'evenodd',
      d: 'M3 3h18v18H3zM5.4 5.4v13.2h13.2V5.4zM8 16.5v-9h2.3l3.6 5.5V7.5H16v9h-2.3l-3.6-5.5v5.5z',
      fill: 'currentColor',
    },
  ],
  figma: [
    {
      tag: 'path',
      d: 'M8.7 3h3v5.6h-3a2.8 2.8 0 0 1 0-5.6zM12.3 3h3a2.8 2.8 0 0 1 0 5.6h-3zM8.7 9.2h3v5.6h-3a2.8 2.8 0 0 1 0-5.6zM8.7 15.4h3v2.8a2.8 2.8 0 1 1-3-2.8z',
      fill: 'currentColor',
    },
    { tag: 'circle', cx: 15.1, cy: 12, r: 2.8, fill: 'currentColor' },
  ],
  '1password': [
    {
      tag: 'path',
      fillRule: 'evenodd',
      d: 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm0 2.6a7.4 7.4 0 1 1 0 14.8 7.4 7.4 0 0 1 0-14.8z',
      fill: 'currentColor',
    },
    { tag: 'path', d: 'M10.4 7h3.2v3.2l-.9.9.9.9V17h-3.2v-3.2l.9-.9-.9-.9z', fill: 'currentColor' },
  ],
  zoom: [
    {
      tag: 'path',
      fillRule: 'evenodd',
      d: 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zM6 9h6.5A1.5 1.5 0 0 1 14 10.5V15H7.5A1.5 1.5 0 0 1 6 13.5zM15 11.2 18 9v6l-3-2.2z',
      fill: 'currentColor',
    },
  ],
  dropbox: [
    {
      tag: 'path',
      d: 'M7 3l5 3.2L7 9.4 2 6.2zM17 3l5 3.2-5 3.2-5-3.2zM7 9.4l5 3.2-5 3.2-5-3.2zM17 9.4l5 3.2-5 3.2-5-3.2zM7 17.4l5-3.2 5 3.2-5 3.2z',
      fill: 'currentColor',
    },
  ],
};

const OSS_MARKS: Record<string, GeomShape[]> = {
  mattermost: [
    { tag: 'path', d: 'M15.6 3.9A8.4 8.4 0 1 1 8.4 3.9', fill: 'none', stroke: 'currentColor', strokeWidth: 3.6 },
    { tag: 'path', d: 'M9.6 1.5h4.8L12 9z', fill: 'currentColor' },
  ],
  'rocket-chat': [
    {
      tag: 'path',
      fillRule: 'evenodd',
      d: 'M12 4c5.5 0 10 3.4 10 7.8s-4.5 7.8-10 7.8c-1.2 0-2.3-.2-3.4-.5L4 21l1-4.1C3.2 15.5 2 13.8 2 11.8 2 7.4 6.5 4 12 4zM7.6 10.5a1.4 1.4 0 1 0 0 2.8 1.4 1.4 0 0 0 0-2.8zM12 10.5a1.4 1.4 0 1 0 0 2.8 1.4 1.4 0 0 0 0-2.8zM16.4 10.5a1.4 1.4 0 1 0 0 2.8 1.4 1.4 0 0 0 0-2.8z',
      fill: 'currentColor',
    },
  ],
  zulip: [
    {
      tag: 'path',
      fillRule: 'evenodd',
      d: 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zM7.5 7h9v2.6l-5 4.8h5V17h-9v-2.6l5-4.8h-5z',
      fill: 'currentColor',
    },
  ],
  element: [
    { tag: 'path', d: 'M9.6 3.4a6.4 6.4 0 0 1 6.4 6.4', fill: 'none', stroke: 'currentColor', strokeWidth: 2.6, strokeLinecap: 'round' },
    { tag: 'path', d: 'M20.6 9.6a6.4 6.4 0 0 1-6.4 6.4', fill: 'none', stroke: 'currentColor', strokeWidth: 2.6, strokeLinecap: 'round' },
    { tag: 'path', d: 'M14.4 20.6A6.4 6.4 0 0 1 8 14.2', fill: 'none', stroke: 'currentColor', strokeWidth: 2.6, strokeLinecap: 'round' },
    { tag: 'path', d: 'M3.4 14.4A6.4 6.4 0 0 1 9.8 8', fill: 'none', stroke: 'currentColor', strokeWidth: 2.6, strokeLinecap: 'round' },
  ],
  nextcloud: [
    { tag: 'circle', cx: 12, cy: 12, r: 4, fill: 'none', stroke: 'currentColor', strokeWidth: 2.6 },
    { tag: 'circle', cx: 3.9, cy: 12, r: 2, fill: 'none', stroke: 'currentColor', strokeWidth: 2 },
    { tag: 'circle', cx: 20.1, cy: 12, r: 2, fill: 'none', stroke: 'currentColor', strokeWidth: 2 },
  ],
  vaultwarden: [
    {
      tag: 'path',
      fillRule: 'evenodd',
      d: 'M3 3h18v18H3zM12 6.2a5.8 5.8 0 1 0 0 11.6 5.8 5.8 0 0 0 0-11.6z',
      fill: 'currentColor',
    },
    { tag: 'path', d: 'M11.1 6h1.8v12h-1.8zM6 11.1h12v1.8H6z', fill: 'currentColor' },
    { tag: 'circle', cx: 12, cy: 12, r: 2.5, fill: 'currentColor' },
  ],
  bitwarden: [
    {
      tag: 'path',
      fillRule: 'evenodd',
      d: 'M12 2l8.5 2.4v6.8c0 4.9-3.4 8.4-8.5 10.8-5.1-2.4-8.5-5.9-8.5-10.8V4.4zm0 2.6v14.7c3.7-2 6-4.6 6-8.1V6.3z',
      fill: 'currentColor',
    },
  ],
  passbolt: [
    {
      tag: 'path',
      fillRule: 'evenodd',
      d: 'M7.5 6.5a5.5 5.5 0 1 0 0 11 5.5 5.5 0 0 0 0-11zm0 3.3a2.2 2.2 0 1 1 0 4.4 2.2 2.2 0 0 1 0-4.4z',
      fill: 'currentColor',
    },
    { tag: 'path', d: 'M12.4 10.6H22v2.8h-1.4v2.6h-2.4v-2.6h-1.4v3.6h-2.4v-3.6h-2z', fill: 'currentColor' },
  ],
  'jitsi-meet': [
    {
      tag: 'path',
      d: 'M14.5 2c2.8 2.6 3.6 6 2.2 9.4-1 2.4-3.2 3.9-3.2 6.3 0 1.6.9 2.9 2.3 3.6-4.2.9-8-1.6-8-5.6 0-3.4 3-5 4.6-7.8C13.4 6.3 14.3 4.3 14.5 2z',
      fill: 'currentColor',
    },
    {
      tag: 'path',
      d: 'M7.4 3.8c1.9 1.3 2.7 3.3 2.1 5.4-.9-.9-2.5-1.2-3.3-2.5-.5-.9-.1-2 1.2-2.9z',
      fill: 'currentColor',
    },
  ],
  penpot: [
    {
      tag: 'path',
      d: 'M4.6 10.4V6.2l2-3 2 3v4.2l-2 1zM10 9V4.8L12 1.8l2 3V9l-2 1zM15.4 10.4V6.2l2-3 2 3v4.2l-2 1zM4 12.2l7.2 3.6v6.4L4 18.6zM20 12.2l-7.2 3.6v6.4l7.2-3.6z',
      fill: 'currentColor',
    },
  ],
};

const WIDE_LOGOS = new Set(['algolia', 'cal', 'cloudflare', 'n8n', 'php', 'sqlite']);

const FIT_LABEL: Record<HeroFit, string> = {
  'drop-in': 'Drop-in',
  partial: 'Partial fit',
  'different-approach': 'Different approach',
};

const TIER_SHORT: Record<string, string> = {
  A: 'No core limits',
  B: 'Enterprise add-ons',
  C: 'Core limits',
  S: 'Source-available',
  U: 'Unresolved',
};

function shortUrl(raw: string): string {
  try {
    const u = new URL(raw);
    const path = u.pathname === '/' ? '' : u.pathname.replace(/\/+$/, '');
    return `${u.hostname.replace(/^www\./, '')}${path}`;
  } catch {
    return raw.replace(/^https?:\/\/(www\.)?/, '').replace(/\/+$/, '');
  }
}

function monogram(raw: string): string {
  const words = raw
    .replace(/[^A-Za-z0-9\s]/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (words.length >= 2) return `${words[0][0].toUpperCase()}${words[1][0].toLowerCase()}`;
  const w = words[0] ?? raw;
  if (w.length >= 2) return `${w[0].toUpperCase()}${w[1].toLowerCase()}`;
  return w.charAt(0).toUpperCase() || '?';
}

function ProductMarkGlyph({
  id,
  name,
  kind,
  logo,
  markSizeClass = 'size-6',
}: {
  id: string;
  name: string;
  kind: 'paid' | 'oss';
  logo?: string;
  markSizeClass?: string;
}) {
  const shapes = (kind === 'paid' ? PAID_MARKS[id] : OSS_MARKS[id]) ?? null;
  const logoFile = logo && !WIDE_LOGOS.has(logo) ? logo : null;

  if (shapes) {
    return (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        className={cn('block shrink-0 text-[var(--ink)]', markSizeClass)}
        aria-hidden="true"
      >
        {shapes.map((s, idx) =>
          s.tag === 'path' ? (
            <path
              key={idx}
              d={s.d}
              fill={s.fill ?? 'none'}
              stroke={s.stroke}
              strokeWidth={s.strokeWidth}
              strokeLinecap={s.strokeLinecap}
              fillRule={s.fillRule}
            />
          ) : s.tag === 'circle' ? (
            <circle
              key={idx}
              cx={s.cx}
              cy={s.cy}
              r={s.r}
              fill={s.fill ?? 'none'}
              stroke={s.stroke}
              strokeWidth={s.strokeWidth}
            />
          ) : (
            <rect
              key={idx}
              x={s.x}
              y={s.y}
              width={s.width}
              height={s.height}
              rx={s.rx}
              fill={s.fill ?? 'none'}
            />
          )
        )}
      </svg>
    );
  }

  if (logoFile) {
    return (
      <img
        src={`/logos/${logoFile}.svg`}
        alt=""
        width={24}
        height={24}
        loading="eager"
        decoding="async"
        className={cn('block shrink-0 object-contain grayscale contrast-150', markSizeClass)}
      />
    );
  }

  return (
    <span className="text-[12px] leading-none font-bold text-[var(--ink)] tabular-nums">
      {monogram(name)}
    </span>
  );
}

function ProductTile({
  id,
  name,
  kind,
  logo,
  className,
  markSizeClass,
}: {
  id: string;
  name: string;
  kind: 'paid' | 'oss';
  logo?: string;
  className?: string;
  markSizeClass?: string;
}) {
  const shapes = (kind === 'paid' ? PAID_MARKS[id] : OSS_MARKS[id]) ?? null;
  const logoFile = logo && !WIDE_LOGOS.has(logo) ? logo : null;
  const isFallback = !shapes && !logoFile;

  return (
    <span
      className={cn(
        'inline-flex shrink-0 items-center justify-center select-none',
        isFallback
          ? 'border border-dashed border-[var(--ink-2)] bg-[var(--initial-grey)]'
          : kind === 'oss'
            ? 'border border-[var(--ink)] bg-[var(--wash-grey)]'
            : 'border border-[var(--ink)] bg-[var(--paper)]',
        className
      )}
      aria-hidden="true"
    >
      <ProductMarkGlyph
        id={id}
        name={name}
        kind={kind}
        logo={logo}
        markSizeClass={markSizeClass}
      />
    </span>
  );
}

function FitGlyph({ fit }: { fit: HeroFit }) {
  return (
    <svg
      viewBox="0 0 16 16"
      width={16}
      height={16}
      fill="none"
      className="inline-block shrink-0"
      aria-hidden="true"
    >
      {fit === 'drop-in' && (
        <path
          fillRule="evenodd"
          d="M1.5 1.5h13v13h-13zM6.7 11.4l5-5.2-1.2-1.2-3.8 4-1.7-1.7-1.2 1.2z"
          fill="currentColor"
        />
      )}
      {fit === 'partial' && (
        <>
          <rect x="1.75" y="1.75" width="12.5" height="12.5" fill="none" stroke="currentColor" strokeWidth="1.5" />
          <path d="M2 2h6v12H2z" fill="currentColor" />
        </>
      )}
      {fit === 'different-approach' && (
        <path
          d="M2 5h10M9 2l3 3-3 3M14 11H4M7 8l-3 3 3 3"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="square"
        />
      )}
    </svg>
  );
}

function SmallServerGlyph() {
  return (
    <svg
      viewBox="0 0 16 16"
      width={16}
      height={16}
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      className="inline-block shrink-0"
      aria-hidden="true"
    >
      <path d="M2 2.5h12v4.5H2zM2 9h12v4.5H2z" />
      <path d="M4.5 4.75h1.5M4.5 11.25h1.5" />
    </svg>
  );
}

function HatchNoGlyph() {
  return (
    <svg viewBox="0 0 28 28" width={28} height={28} className="block shrink-0" aria-hidden="true">
      <rect x="0.5" y="0.5" width="27" height="27" fill="var(--paper)" stroke="var(--ink)" />
      <path
        d="M1 9 9 1M1 17 17 1M1 25 25 1M5 27 27 5M13 27 27 13M21 27 27 21"
        fill="none"
        stroke="var(--hatch-grey)"
        strokeWidth="2"
      />
      <path d="M8 8.5h12v4.5H8zM8 15h12v4.5H8z" fill="var(--paper)" stroke="var(--ink-3)" strokeWidth="1.5" />
      <path d="M10.5 10.75h1.5M10.5 17.25h1.5" fill="none" stroke="var(--ink-3)" strokeWidth="1.5" />
    </svg>
  );
}

function MapArrowGlyph() {
  return (
    <svg
      viewBox="0 0 16 16"
      width={16}
      height={16}
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      className="inline-block shrink-0 text-[var(--ink)]"
      aria-hidden="true"
    >
      <path d="M2 5v6M2 8h11M9 4l4 4-4 4" />
    </svg>
  );
}

function NavArrowGlyph() {
  return (
    <svg
      viewBox="0 0 16 16"
      width={16}
      height={16}
      fill="none"
      stroke="currentColor"
      strokeWidth={2.2}
      strokeLinecap="square"
      className="inline-block shrink-0"
      aria-hidden="true"
    >
      <path d="M1.5 8h11M8.5 3.5 13 8l-4.5 4.5" />
    </svg>
  );
}

function OutboundArrowGlyph() {
  return (
    <svg
      viewBox="0 0 16 16"
      width={12}
      height={12}
      fill="none"
      stroke="currentColor"
      strokeWidth={2.2}
      strokeLinecap="square"
      className="inline-block shrink-0"
      aria-hidden="true"
    >
      <path d="M4 12 12 4M5.5 4H12v6.5" />
    </svg>
  );
}

const SHOW_MS = 6000;

export default function HeroLoop({ scenes, checked, className }: HeroLoopProps) {
  const [sceneIndex, setSceneIndex] = React.useState(0);
  const [altIndex, setAltIndex] = React.useState(0);
  const [paused, setPaused] = React.useState(false);
  const [reducedMotion, setReducedMotion] = React.useState(false);
  const [hoverHold, setHoverHold] = React.useState(false);
  const [announcement, setAnnouncement] = React.useState('');

  const limitRef = React.useRef(scenes.length);
  const externalLimitRef = React.useRef(false);
  const pauseBtnRef = React.useRef<HTMLButtonElement>(null);
  const rootRef = React.useRef<HTMLDivElement>(null);
  const stateRef = React.useRef({ sceneIndex, altIndex, paused });
  stateRef.current = { sceneIndex, altIndex, paused };

  const formatAnnouncement = React.useCallback(
    (sIdx: number, aIdx: number) => {
      const scene = scenes[sIdx];
      if (!scene) return '';
      const alts = scene.pages.flat();
      const alt = alts[aIdx] ?? alts[0];
      return `Sample ${sIdx + 1} of ${scenes.length}: ${scene.name}${alt ? ` — ${alt.name}` : ''}`;
    },
    [scenes]
  );

  const selectScene = React.useCallback(
    (nextSceneIdx: number, nextAltIdx = 0, options?: { pause?: boolean; announce?: boolean }) => {
      if (scenes.length === 0) return;
      const boundedScene = ((nextSceneIdx % scenes.length) + scenes.length) % scenes.length;
      const alts = scenes[boundedScene]?.pages.flat() ?? [];
      const boundedAlt = alts.length > 0 ? Math.min(Math.max(0, nextAltIdx), alts.length - 1) : 0;

      setSceneIndex(boundedScene);
      setAltIndex(boundedAlt);
      if (options?.pause) {
        setPaused(true);
      }
      if (options?.announce) {
        setAnnouncement(formatAnnouncement(boundedScene, boundedAlt));
      }
    },
    [formatAnnouncement, scenes]
  );

  // Sync reduced-motion preference on mount without SSR mismatch.
  React.useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const apply = () => {
      setReducedMotion(mq.matches);
      if (mq.matches) {
        setPaused(true);
      }
    };
    apply();
    mq.addEventListener?.('change', apply);
    return () => mq.removeEventListener?.('change', apply);
  }, []);

  // Dispatch osshunt:hero-change and sync fallback [data-chip] markers on every scene change.
  React.useEffect(() => {
    const active = scenes[sceneIndex];
    if (!active) return;

    window.dispatchEvent(
      new CustomEvent('osshunt:hero-change', {
        detail: { index: sceneIndex, sceneId: active.id },
      })
    );

    const chips = document.querySelectorAll<HTMLElement>('[data-chip]');
    chips.forEach((chip, n) => {
      chip.toggleAttribute('data-on', n === sceneIndex);
    });
  }, [sceneIndex, scenes]);

  // Listen to cross-column chip contract events and fallback [data-chip] strip if present.
  React.useEffect(() => {
    const onSelect = (ev: Event) => {
      const detail = (ev as CustomEvent<{ index?: number; sceneId?: string; preview?: boolean }>).detail;
      if (!detail) return;
      let targetIdx = -1;
      if (typeof detail.index === 'number' && detail.index >= 0 && detail.index < scenes.length) {
        targetIdx = detail.index;
      } else if (detail.sceneId) {
        targetIdx = scenes.findIndex((s) => s.id === detail.sceneId);
      }
      if (targetIdx < 0) return;
      selectScene(targetIdx, 0, {
        pause: !detail.preview,
        announce: !detail.preview,
      });
    };

    const onLimit = (ev: Event) => {
      const detail = (ev as CustomEvent<{ limit?: number }>).detail;
      if (!detail || typeof detail.limit !== 'number') return;
      externalLimitRef.current = true;
      limitRef.current = Math.max(1, Math.min(scenes.length, Math.floor(detail.limit)));
    };

    window.addEventListener('osshunt:hero-select', onSelect);
    window.addEventListener('osshunt:hero-limit', onLimit);

    const strip = document.querySelector<HTMLElement>('[data-chips]');
    const chips = [...document.querySelectorAll<HTMLElement>('[data-chip]')];
    const isManaged = Boolean(strip?.dataset.heroBridge);

    let ro: ResizeObserver | null = null;
    const cleanups: Array<() => void> = [];

    if (strip && chips.length > 0 && !isManaged) {
      const measure = () => {
        if (externalLimitRef.current) return;
        const edge = strip.getBoundingClientRect().right;
        const count = Math.max(1, chips.filter((c) => c.getBoundingClientRect().right <= edge + 0.5).length);
        limitRef.current = Math.min(scenes.length, count);
        chips.forEach((c, n) => {
          const out = n >= count;
          c.toggleAttribute('inert', out);
          c.setAttribute('aria-hidden', String(out));
        });
      };
      if ('ResizeObserver' in window) {
        ro = new ResizeObserver(measure);
        ro.observe(strip);
      }
      measure();

      chips.forEach((chip, n) => {
        const onEnter = () => selectScene(n, 0, { pause: false, announce: false });
        const onFocus = () => selectScene(n, 0, { pause: true, announce: true });
        chip.addEventListener('pointerenter', onEnter);
        chip.addEventListener('focus', onFocus);
        cleanups.push(() => {
          chip.removeEventListener('pointerenter', onEnter);
          chip.removeEventListener('focus', onFocus);
        });
      });
    }

    return () => {
      window.removeEventListener('osshunt:hero-select', onSelect);
      window.removeEventListener('osshunt:hero-limit', onLimit);
      ro?.disconnect();
      cleanups.forEach((fn) => fn());
    };
  }, [scenes, selectScene]);

  // Auto-advance timer when running (not paused, not hover-held).
  React.useEffect(() => {
    if (paused || hoverHold || scenes.length <= 1) return;
    const timer = window.setInterval(() => {
      const curLimit = Math.max(1, Math.min(limitRef.current, scenes.length));
      setSceneIndex((prev) => (prev + 1 >= curLimit ? 0 : prev + 1));
      setAltIndex(0);
    }, SHOW_MS);
    return () => window.clearInterval(timer);
  }, [paused, hoverHold, scenes.length]);

  // First click, key press, or focus anywhere outside Resume stops auto-rotation until Resume.
  React.useEffect(() => {
    if (paused) return;
    const stopOnInteract = (ev: Event) => {
      const target = ev.target as Node | null;
      if (target && pauseBtnRef.current?.contains(target)) return;
      setPaused(true);
    };
    document.addEventListener('click', stopOnInteract, { capture: true });
    document.addEventListener('keydown', stopOnInteract, { capture: true });
    document.addEventListener('focusin', stopOnInteract);
    return () => {
      document.removeEventListener('click', stopOnInteract, { capture: true });
      document.removeEventListener('keydown', stopOnInteract, { capture: true });
      document.removeEventListener('focusin', stopOnInteract);
    };
  }, [paused]);

  if (scenes.length === 0) return null;

  const activeScene = scenes[sceneIndex] ?? scenes[0];

  const handleTogglePause = () => {
    setPaused((prev) => {
      const next = !prev;
      setAnnouncement(next ? 'Auto-rotation paused' : 'Auto-rotation resumed');
      return next;
    });
  };

  const handleNext = () => {
    const nextIdx = (sceneIndex + 1) % scenes.length;
    selectScene(nextIdx, 0, {
      pause: true,
      announce: true,
    });
  };

  return (
    <div
      ref={rootRef}
      className={cn('hero-loop flex min-w-0 flex-col gap-3', className)}
      data-hero-loop
      role="group"
      aria-roledescription="carousel"
      aria-label="Examples of paid tools and their open-source alternatives"
      onPointerEnter={() => setHoverHold(true)}
      onPointerLeave={() => setHoverHold(false)}
    >
      {/* Shared-cell height locking across all scenes & alternatives (0px control shift from 1440px to 320px) */}
      <div className="grid min-w-0">
        {scenes.flatMap((scene, si) => {
          const alts = scene.pages.flat();
          return alts.map((alt, ai) => {
            const isActive = si === sceneIndex && ai === altIndex;
            const tierLabel = TIER_SHORT[alt.tier] ?? alt.tier;
            return (
              <section
                key={`${scene.id}-${alt.id}`}
                data-scene={si}
                data-alt={ai}
                aria-hidden={isActive ? 'false' : 'true'}
                inert={!isActive ? true : undefined}
                aria-label={`${scene.name}, alternative ${ai + 1} of ${alts.length}: ${alt.name}`}
                className={cn(
                  'col-start-1 row-start-1 flex h-full min-w-0 flex-col gap-3 sm:gap-4',
                  isActive ? 'visible relative z-10' : 'invisible pointer-events-none select-none'
                )}
              >
                {/* Incumbent bar + OSS alternative switcher tiles */}
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex min-w-0 items-center gap-4">
                    <ProductTile
                      id={scene.id}
                      name={scene.name}
                      kind="paid"
                      logo={scene.logo}
                      className="size-11"
                      markSizeClass="size-6"
                    />
                    <div className="flex min-w-0 flex-col gap-0.5">
                      {isActive ? (
                        <a
                          href={`/software/${scene.id}/`}
                          className="focus-halo inline-block w-fit px-1 -mx-1 font-display text-[18px] leading-[20px] font-black text-[var(--ink)] no-underline hover:bg-[var(--band)] sm:text-[24px] sm:leading-[24px]"
                        >
                          {scene.name}
                        </a>
                      ) : (
                        <span className="inline-block w-fit px-1 -mx-1 font-display text-[18px] leading-[20px] font-black text-[var(--ink)] sm:text-[24px] sm:leading-[24px]">
                          {scene.name}
                        </span>
                      )}
                      <span className="text-[12px] leading-[16px] text-[var(--ink-2)] sm:text-[13px] sm:leading-[16px]">
                        {scene.priceLabel || scene.price}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-col items-start gap-2 sm:shrink-0 sm:flex-row sm:items-center sm:gap-3">
                    <div className="flex items-center gap-2">
                      <MapArrowGlyph />
                      <span className="text-[13px] leading-[16px] font-bold text-[var(--ink)] sm:sr-only">
                        {alts.length} open-source {alts.length === 1 ? 'alternative' : 'alternatives'}
                      </span>
                    </div>
                    <div
                      className="flex flex-wrap items-center gap-1"
                      role={isActive ? 'group' : undefined}
                      aria-label={isActive ? `Open-source alternatives for ${scene.name}` : undefined}
                    >
                      {alts.map((tileAlt, tileIdx) => {
                        const tileActive = isActive && tileIdx === altIndex;
                        const tileCls = cn(
                          'focus-halo-bordered inline-flex size-11 cursor-pointer items-center justify-center bg-[var(--wash-grey)] p-0 transition-colors hover:bg-[var(--band)]',
                          tileActive
                            ? 'border-[3px] border-[var(--ink)]'
                            : 'border border-[var(--ink)]'
                        );
                        return isActive ? (
                          <button
                            key={tileAlt.id}
                            type="button"
                            aria-pressed={tileActive}
                            aria-label={`Show ${tileAlt.name} alternative for ${scene.name}`}
                            title={tileAlt.name}
                            onClick={() => selectScene(si, tileIdx, { pause: true, announce: true })}
                            className={tileCls}
                          >
                            <ProductMarkGlyph
                              id={tileAlt.id}
                              name={tileAlt.name}
                              kind="oss"
                              logo={tileAlt.logo}
                              markSizeClass="size-6"
                            />
                          </button>
                        ) : (
                          <span key={tileAlt.id} className={tileCls}>
                            <ProductMarkGlyph
                              id={tileAlt.id}
                              name={tileAlt.name}
                              kind="oss"
                              logo={tileAlt.logo}
                              markSizeClass="size-6"
                            />
                          </span>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* 7-row Facts Label Card */}
                <Card className="flex flex-1 flex-col gap-0 border-[3px] border-[var(--ink)] bg-[var(--paper)] p-0 text-[14px] leading-[20px] text-[var(--ink)] sm:leading-[22px]">
                  <CardHeader className="flex flex-row items-center gap-4 border-b-[8px] border-[var(--ink)] px-3 py-3 sm:px-4">
                    <ProductTile
                      id={alt.id}
                      name={alt.name}
                      kind="oss"
                      logo={alt.logo}
                      className="size-7 sm:size-11"
                      markSizeClass="size-[18px] sm:size-6"
                    />
                    {isActive ? (
                      <h3 className="min-w-0 flex-1 font-display text-[18px] leading-[20px] font-black text-[var(--ink)] sm:text-[28px] sm:leading-[30px]">
                        <a
                          href={`/alternatives/${alt.id}/`}
                          className="focus-halo inline-block px-1 -mx-1 break-words no-underline hover:bg-[var(--band)]"
                        >
                          {alt.name}
                        </a>
                      </h3>
                    ) : (
                      <div className="min-w-0 flex-1 font-display text-[18px] leading-[20px] font-black text-[var(--ink)] sm:text-[28px] sm:leading-[30px]">
                        <span className="inline-block px-1 -mx-1 break-words">
                          {alt.name}
                        </span>
                      </div>
                    )}
                  </CardHeader>

                  {/* Row 1: Signal Band Fit row */}
                  <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-b-[4px] border-[var(--ink)] bg-[var(--band)] px-3 py-2.5 font-black sm:px-4 sm:py-3">
                    <span className="shrink-0 text-[14px] leading-[20px] font-black text-[var(--ink)] sm:text-[15px] sm:leading-[22px]">
                      Fit for {scene.name}
                    </span>
                    <span className="inline-flex items-center gap-2 text-[14px] leading-[20px] font-black text-[var(--ink)] sm:text-[15px] sm:leading-[22px]">
                      <FitGlyph fit={alt.fit} />
                      <span>{FIT_LABEL[alt.fit]}</span>
                    </span>
                  </div>

                  {/* Rows 2-7 (natural height rows; CardFooter uses mt-auto for 0px shared-cell height locking) */}
                  <div className="flex flex-col">
                    {/* Row 2: License */}
                    <div className="flex flex-wrap items-start justify-between gap-x-3 gap-y-1 border-b border-[var(--ink)] px-3 py-2 sm:px-4 sm:py-2.5">
                      <span className="shrink-0 font-bold text-[var(--ink)]">License</span>
                      <span className="ml-auto min-w-0 break-words text-right text-[var(--ink)]">
                        {alt.license ? (
                          `${alt.license}${alt.osi ? ' · OSI' : ''}`
                        ) : (
                          <span className="italic text-[var(--ink-2)]">None established</span>
                        )}
                      </span>
                    </div>

                    {/* Row 3: Paid-feature tier */}
                    <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 border-b border-[var(--ink)] px-3 py-2 sm:px-4 sm:py-2.5">
                      <span className="shrink-0 font-bold text-[var(--ink)]">Paid-feature tier</span>
                      <span className="ml-auto inline-flex items-center gap-2">
                        <Badge variant="tier">{alt.tier}</Badge>
                        <span className="text-[14px] leading-[20px] text-[var(--ink)] whitespace-nowrap">
                          {tierLabel}
                        </span>
                      </span>
                    </div>

                    {/* Row 4: Self-host */}
                    <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 border-b border-[var(--ink)] px-3 py-2 sm:px-4 sm:py-2.5">
                      <span className="shrink-0 font-bold text-[var(--ink)]">Self-host</span>
                      <span className="ml-auto inline-flex items-center gap-2">
                        {alt.selfHost === true ? (
                          <>
                            <SmallServerGlyph />
                            <span className="text-[14px] leading-[20px] text-[var(--ink)] whitespace-nowrap">
                              Yes · Server
                            </span>
                          </>
                        ) : alt.selfHost === false ? (
                          <>
                            <HatchNoGlyph />
                            <span
                              className="text-[14px] leading-[20px] text-[var(--ink)] whitespace-nowrap"
                              title={
                                alt.selfHostMode === 'desktop'
                                  ? 'Desktop application — runs locally on your machine.'
                                  : alt.selfHostMode === 'library'
                                    ? 'Software library — embedded in your own application.'
                                    : undefined
                              }
                            >
                              {alt.selfHostMode === 'desktop'
                                ? 'No · Desktop'
                                : alt.selfHostMode === 'library'
                                  ? 'No · Library'
                                  : alt.hostedOffer === true && !alt.selfHostMode
                                    ? 'No · Cloud-only'
                                    : 'No'}
                            </span>
                          </>
                        ) : (
                          <span className="italic text-[var(--ink-2)]">Not established</span>
                        )}
                      </span>
                    </div>

                    {/* Row 5: Paid-feature limits */}
                    <div className="flex flex-wrap items-start justify-between gap-x-3 gap-y-1 border-b border-[var(--ink)] px-3 py-2 sm:px-4 sm:py-2.5">
                      <span className="shrink-0 font-bold text-[var(--ink)]">Paid-feature limits</span>
                      <span className="ml-auto min-w-0 break-words text-right text-[var(--ink)]">
                        {alt.limitsSummary ? (
                          alt.limitsSummary
                        ) : alt.limits > 0 ? (
                          <span>{alt.limits} noted</span>
                        ) : (
                          <span className="italic text-[var(--ink-2)]">None established</span>
                        )}
                      </span>
                    </div>

                    {/* Row 6: Outside sponsor */}
                    <div className="flex flex-wrap items-start justify-between gap-x-3 gap-y-1 border-b border-[var(--ink)] px-3 py-2 sm:px-4 sm:py-2.5">
                      <span className="shrink-0 font-bold text-[var(--ink)]">Outside sponsor</span>
                      <span className="ml-auto min-w-0 break-words text-right text-[var(--ink)]">
                        {alt.outsideSponsor ? (
                          alt.outsideSponsor
                        ) : (
                          <span className="italic text-[var(--ink-2)]">None established</span>
                        )}
                      </span>
                    </div>

                    {/* Row 7: Source */}
                    <div className="flex flex-wrap items-start justify-between gap-x-3 gap-y-1 px-3 py-2 sm:px-4 sm:py-2.5">
                      <span className="shrink-0 font-bold text-[var(--ink)]">Source</span>
                      <span className="ml-auto min-w-0 text-right">
                        {alt.sourceUrl ? (
                          isActive ? (
                            <a
                              href={alt.sourceUrl}
                              rel="noopener noreferrer"
                              className="focus-halo inline-flex max-w-full items-center justify-end gap-1.5 text-[var(--ink)] no-underline hover:bg-[var(--band)]"
                            >
                              <span className="min-w-0 border-b border-[var(--ink)] text-right break-words [overflow-wrap:anywhere]">
                                {shortUrl(alt.sourceUrl)}
                              </span>
                              <OutboundArrowGlyph />
                            </a>
                          ) : (
                            <span className="inline-flex max-w-full items-center justify-end gap-1.5 text-[var(--ink)]">
                              <span className="min-w-0 border-b border-[var(--ink)] text-right break-words [overflow-wrap:anywhere]">
                                {shortUrl(alt.sourceUrl)}
                              </span>
                              <OutboundArrowGlyph />
                            </span>
                          )
                        ) : (
                          <span className="italic text-[var(--ink-2)]">None established</span>
                        )}
                      </span>
                    </div>
                  </div>

                  {/* Closing Facts Stamp */}
                  <CardFooter className="mt-auto flex flex-wrap items-center gap-x-1.5 gap-y-0.5 border-t-[3px] border-[var(--ink)] px-3 py-2 text-[12px] leading-[16px] sm:px-4 sm:py-2.5">
                    <span className="text-[var(--ink-2)]">Checked {checked}.</span>
                    <strong className="font-bold text-[var(--ink)]">Fit is not feature parity.</strong>
                  </CardFooter>
                </Card>
              </section>
            );
          });
        })}
      </div>

      {/* Controls below the locked grid cell (0px shift across all samples & widths) */}
      <div className="flex flex-col gap-2">
        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2 sm:flex-nowrap min-[901px]:flex-wrap min-[1200px]:flex-nowrap">
          <div className="flex w-full items-center justify-between gap-2 sm:w-auto sm:justify-start">
            <Button
              ref={pauseBtnRef}
              type="button"
              variant={paused ? 'outline' : 'quiet'}
              size="sm"
              aria-pressed={paused}
              onClick={handleTogglePause}
              className="min-h-11 min-w-[96px] justify-center gap-2 px-3 text-[14px] leading-[20px] font-bold"
            >
              {paused ? (
                <svg viewBox="0 0 12 12" className="size-3 shrink-0" aria-hidden="true">
                  <path d="M3 1.5l7 4.5-7 4.5z" fill="currentColor" />
                </svg>
              ) : (
                <svg viewBox="0 0 12 12" className="size-3 shrink-0" aria-hidden="true">
                  <path d="M3 2h2.5v8H3zM6.5 2H9v8H6.5z" fill="currentColor" />
                </svg>
              )}
              <span>{paused ? 'Resume' : 'Pause'}</span>
            </Button>

            <Button
              type="button"
              variant="quiet"
              size="sm"
              onClick={handleNext}
              className="min-h-11 min-w-[68px] justify-center px-3 text-[14px] leading-[20px] font-bold"
            >
              Next
            </Button>
          </div>

          <div className="w-full border-t border-[var(--ink)] pt-1 sm:w-auto sm:border-t-0 sm:pt-0 min-[901px]:w-full min-[901px]:border-t min-[901px]:pt-1 min-[1200px]:w-auto min-[1200px]:border-t-0 min-[1200px]:pt-0">
            <a
              href={`/software/${activeScene.id}/`}
              className="focus-halo inline-flex min-h-11 items-center gap-2 py-2 text-[14px] leading-[20px] font-bold whitespace-nowrap text-[var(--ink)] no-underline hover:bg-[var(--band)]"
            >
              <span className="border-b border-[var(--ink)] pb-[1px]">
                Full {activeScene.name} comparison
              </span>
              <NavArrowGlyph />
            </a>
          </div>
        </div>

        <p
          className="m-0 text-[12px] leading-[16px] font-bold text-[var(--ink)] tabular-nums sm:text-[13px] sm:leading-[18px]"
          data-hero-status
        >
          Sample {sceneIndex + 1} of {scenes.length} · {activeScene.name}
        </p>

        <p className="m-0 min-h-8 text-[12px] leading-[16px] text-[var(--ink-2)] sm:min-h-4 min-[901px]:min-h-8 min-[1200px]:min-h-4">
          {!paused
            ? 'Auto-advances every 6s · hover pauses · click, key or focus stops until Resume'
            : reducedMotion
              ? 'Paused from load · reduced motion starts paused · Next steps in place'
              : 'Paused · interaction stops until Resume · Next steps in place'}
        </p>
      </div>

      {/* Single polite live-region update on manual step/selection/toggle */}
      <div className="sr-only" aria-live="polite" aria-atomic="true">
        {announcement}
      </div>
    </div>
  );
}
