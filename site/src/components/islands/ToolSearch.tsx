import * as React from 'react';
import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { LOGOS } from '@/lib/logos';
import { cn } from '@/lib/utils';

export interface SearchToolItem {
  id: string;
  name: string;
  k?: string;
  cat?: string;
  ossCount?: number;
}

export interface ToolSearchProps {
  tools: SearchToolItem[];
  categoryCount?: number;
  initialQuery?: string;
  value?: string;
  onValueChange?: (value: string) => void;
  onQuerySubmit?: (query: string) => void;
  onClearQuery?: () => void;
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
  lastpass: [
    { tag: 'circle', cx: 4.2, cy: 12, r: 2.2, fill: 'currentColor' },
    { tag: 'circle', cx: 10, cy: 12, r: 2.2, fill: 'currentColor' },
    { tag: 'circle', cx: 15.8, cy: 12, r: 2.2, fill: 'currentColor' },
    { tag: 'path', d: 'M19.8 6h2v12h-2z', fill: 'currentColor' },
  ],
  zoom: [
    {
      tag: 'path',
      fillRule: 'evenodd',
      d: 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zM6 9h6.5A1.5 1.5 0 0 1 14 10.5V15H7.5A1.5 1.5 0 0 1 6 13.5zM15 11.2 18 9v6l-3-2.2z',
      fill: 'currentColor',
    },
  ],
  'google-meet': [
    {
      tag: 'path',
      fillRule: 'evenodd',
      d: 'M2 9l5-5h9v4.3l4.4-3.5c.6-.5 1.6 0 1.6.8v12.8c0 .8-1 1.3-1.6.8L16 15.7V20H3a1 1 0 0 1-1-1zM7 9v6h6V9z',
      fill: 'currentColor',
    },
  ],
  gmail: [
    {
      tag: 'path',
      d: 'M2 6.5A1.5 1.5 0 0 1 3.5 5H5l7 5.3L19 5h1.5A1.5 1.5 0 0 1 22 6.5V19h-4v-8.7l-6 4.5-6-4.5V19H2z',
      fill: 'currentColor',
    },
  ],
  'microsoft-outlook': [
    {
      tag: 'path',
      fillRule: 'evenodd',
      d: 'M2 6h11v12H2zM7.5 8.6a3 3.4 0 1 0 0 6.8 3 3.4 0 0 0 0-6.8zm0 1.9a1.2 1.5 0 1 1 0 3 1.2 1.5 0 0 1 0-3z',
      fill: 'currentColor',
    },
    { tag: 'path', d: 'M14.5 8H22v9a1 1 0 0 1-1 1h-6.5v-2H20v-4.6l-2.8 2-2.7-2z', fill: 'currentColor' },
  ],
  front: [
    { tag: 'path', d: 'M5 3h11a3 3 0 0 1 0 6h-6v12H5z', fill: 'currentColor' },
    { tag: 'circle', cx: 15.5, cy: 14.5, r: 3, fill: 'currentColor' },
  ],
  dropbox: [
    {
      tag: 'path',
      d: 'M7 3l5 3.2L7 9.4 2 6.2zM17 3l5 3.2-5 3.2-5-3.2zM7 9.4l5 3.2-5 3.2-5-3.2zM17 9.4l5 3.2-5 3.2-5-3.2zM7 17.4l5-3.2 5 3.2-5 3.2z',
      fill: 'currentColor',
    },
  ],
  'microsoft-365': [
    { tag: 'path', d: 'M3 3h8.4v8.4H3zM12.6 3H21v8.4h-8.4zM3 12.6h8.4V21H3zM12.6 12.6H21V21h-8.4z', fill: 'currentColor' },
  ],
  'google-workspace': [
    {
      tag: 'path',
      d: 'M21.6 10.2H12V14h5.5a5.9 5.9 0 1 1-1.7-6.3l2.8-2.8A9.9 9.9 0 1 0 21.8 12c0-.6-.1-1.2-.2-1.8z',
      fill: 'currentColor',
    },
  ],
};
PAID_MARKS.outlook = PAID_MARKS['microsoft-outlook'];

const WIDE_LOGOS = new Set(['algolia', 'cal', 'cloudflare', 'n8n', 'php', 'sqlite']);

function monogram(raw: string): string {
  const words = raw.replace(/[^A-Za-z0-9\s]/g, ' ').trim().split(/\s+/).filter(Boolean);
  if (words.length >= 2) return `${words[0][0].toUpperCase()}${words[1][0].toLowerCase()}`;
  const w = words[0] ?? raw;
  if (w.length >= 2) return `${w[0].toUpperCase()}${w[1].toLowerCase()}`;
  return w.charAt(0).toUpperCase() || '?';
}

export function PaidToolMark({
  id,
  name,
  tileSize = 28,
  size = 18,
}: {
  id: string;
  name: string;
  tileSize?: number;
  size?: number;
}) {
  const shapes = PAID_MARKS[id] ?? null;
  const logoFile = LOGOS[id] && !WIDE_LOGOS.has(LOGOS[id]) ? LOGOS[id] : null;
  const isFallback = !shapes && !logoFile;

  return (
    <span
      className={cn(
        'inline-flex shrink-0 items-center justify-center select-none text-[var(--ink)]',
        isFallback
          ? 'border border-dashed border-[var(--ink-2)] bg-[var(--initial-grey)]'
          : 'border border-[var(--ink)] bg-[var(--paper)]',
      )}
      style={{ width: `${tileSize}px`, height: `${tileSize}px` }}
      aria-hidden="true"
    >
      {shapes ? (
        <svg viewBox="0 0 24 24" width={size} height={size} fill="none" className="block shrink-0" aria-hidden="true">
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
            ),
          )}
        </svg>
      ) : logoFile ? (
        <img
          src={`/logos/${logoFile}.svg`}
          alt=""
          width={size}
          height={size}
          loading="lazy"
          className="block shrink-0 object-contain grayscale contrast-150"
          style={{ width: `${size}px`, height: `${size}px` }}
        />
      ) : (
        <span className="text-[12px] leading-none font-bold text-[var(--ink)] tabular-nums">{monogram(name)}</span>
      )}
    </span>
  );
}

export function NavArrowIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 16 16"
      width="16"
      height="16"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="square"
      className={cn('inline-block shrink-0', className)}
      aria-hidden="true"
    >
      <path d="M1.5 8h11M8.5 3.5 13 8l-4.5 4.5" />
    </svg>
  );
}

export function filterPaidTools<T extends SearchToolItem>(tools: T[], query: string): T[] {
  const needle = query.trim().toLowerCase();
  if (!needle) return [];
  const paid = tools.filter((t) => t.k !== 'alternatives');
  return paid
    .filter((t) => t.name.toLowerCase().includes(needle) || t.id.toLowerCase().includes(needle))
    .sort((a, b) => {
      const aStarts = a.name.toLowerCase().startsWith(needle) ? 0 : 1;
      const bStarts = b.name.toLowerCase().startsWith(needle) ? 0 : 1;
      return aStarts - bStarts || a.name.localeCompare(b.name, 'en');
    });
}

function sublineFor(tool: SearchToolItem): string {
  const hasCat = Boolean(tool.cat);
  const hasCount = typeof tool.ossCount === 'number';
  if (hasCat && hasCount) return `${tool.cat} · ${tool.ossCount} OSS`;
  if (hasCat) return tool.cat!;
  if (hasCount) return `${tool.ossCount} OSS`;
  return '';
}

export default function ToolSearch({
  tools,
  categoryCount = 53,
  initialQuery = '',
  value,
  onValueChange,
  onQuerySubmit,
  onClearQuery,
}: ToolSearchProps) {
  const uid = useId();
  const inputId = `tool-search-input-${uid}`;
  const listboxId = `tool-search-listbox-${uid}`;
  const optionId = (idx: number) => `tool-search-opt-${uid}-${idx}`;

  const isControlled = value !== undefined;
  const [internalQuery, setInternalQuery] = useState(initialQuery);
  const query = isControlled ? value : internalQuery;

  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [placeholder, setPlaceholder] = useState('Search a paid tool');

  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 640px)');
    const sync = () =>
      setPlaceholder(mq.matches ? 'Search a paid tool: Slack, Notion, Zoom' : 'Search a paid tool');
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  useEffect(() => {
    const onPointerDown = (e: PointerEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
        setActiveIndex(-1);
      }
    };
    document.addEventListener('pointerdown', onPointerDown);
    return () => document.removeEventListener('pointerdown', onPointerDown);
  }, []);

  const setQuery = (next: string) => {
    if (!isControlled) setInternalQuery(next);
    onValueChange?.(next);
  };

  const trimmed = query.trim();
  const matches = useMemo(() => filterPaidTools(tools, trimmed), [tools, trimmed]);
  const suggestions = useMemo(() => matches.slice(0, 3), [matches]);
  const optionCount = trimmed ? (matches.length > 0 ? suggestions.length + 1 : 1) : 0;
  const showListbox = isOpen && trimmed.length > 0;

  const navigateResults = (q: string) => {
    const clean = q.trim();
    setIsOpen(false);
    setActiveIndex(-1);
    if (onQuerySubmit) {
      onQuerySubmit(clean);
      return;
    }
    if (clean) {
      window.location.assign(`/software/#q=${encodeURIComponent(clean)}`);
    } else {
      window.location.assign('/software/');
    }
  };

  const navigateTool = (id: string) => {
    setIsOpen(false);
    setActiveIndex(-1);
    window.location.assign(`/software/${encodeURIComponent(id)}/`);
  };

  const navigateCategories = () => {
    setIsOpen(false);
    setActiveIndex(-1);
    window.location.assign('/categories/');
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const next = e.target.value;
    setQuery(next);
    const hasText = next.trim().length > 0;
    setIsOpen(hasText);
    setActiveIndex(-1);
  };

  const handleClear = () => {
    setQuery('');
    setIsOpen(false);
    setActiveIndex(-1);
    onClearQuery?.();
    inputRef.current?.focus();
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') {
      if (!trimmed) return;
      e.preventDefault();
      if (!showListbox) {
        setIsOpen(true);
        setActiveIndex(0);
      } else if (optionCount > 0) {
        setActiveIndex((prev) => (prev + 1) % optionCount);
      }
      return;
    }

    if (e.key === 'ArrowUp') {
      if (!trimmed) return;
      e.preventDefault();
      if (!showListbox) {
        setIsOpen(true);
        setActiveIndex(Math.max(0, optionCount - 1));
      } else if (optionCount > 0) {
        setActiveIndex((prev) => (prev <= 0 ? optionCount - 1 : prev - 1));
      }
      return;
    }

    if (e.key === 'Escape') {
      if (showListbox) {
        e.preventDefault();
        setIsOpen(false);
        setActiveIndex(-1);
      }
      return;
    }

    if (e.key === 'Tab') {
      if (showListbox) {
        setIsOpen(false);
        setActiveIndex(-1);
      }
      return;
    }

    if (e.key === 'Enter') {
      e.preventDefault();
      if (showListbox && activeIndex >= 0) {
        if (matches.length === 0) {
          navigateCategories();
        } else if (activeIndex < suggestions.length) {
          navigateTool(suggestions[activeIndex].id);
        } else {
          navigateResults(trimmed);
        }
      } else {
        navigateResults(trimmed);
      }
    }
  };

  const handleSubmit = (e: React.SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    navigateResults(trimmed);
  };

  const handleBlur = (e: React.FocusEvent<HTMLDivElement>) => {
    if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
      setIsOpen(false);
      setActiveIndex(-1);
    }
  };

  const liveStatus = showListbox
    ? matches.length > 0
      ? `${matches.length} paid ${matches.length === 1 ? 'tool matches' : 'tools match'}`
      : `No paid tools match "${trimmed}".`
    : '';

  return (
    <div ref={containerRef} className="relative w-full" onBlur={handleBlur}>
      <form role="search" onSubmit={handleSubmit} className="relative w-full">
        <div
          className={cn(
            'relative flex h-[56px] w-full items-stretch border-[3px] border-[var(--ink)] bg-[var(--paper)] sm:h-[72px]',
            'has-[[data-search-input]:focus-visible]:z-20 has-[[data-search-input]:focus-visible]:shadow-[0_0_0_3px_var(--paper),0_0_0_9px_var(--band)]',
            showListbox && 'has-[[data-search-input]:focus-visible]:[clip-path:inset(-12px_-12px_0px_-12px)]',
          )}
        >
          <div className="flex min-w-0 flex-1 items-center gap-[10px] px-[12px] sm:gap-[14px] sm:px-[20px]">
            <svg
              width="20"
              height="20"
              viewBox="0 0 20 20"
              className="shrink-0 text-[var(--ink)]"
              aria-hidden="true"
            >
              <circle cx="8.5" cy="8.5" r="5.5" fill="none" stroke="currentColor" strokeWidth="2" />
              <path d="M13 13l5 5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="square" />
            </svg>
            <label className="sr" htmlFor={inputId}>
              Search a paid tool
            </label>
            <input
              ref={inputRef}
              id={inputId}
              data-search-input=""
              type="text"
              inputMode="search"
              enterKeyHint="search"
              autoComplete="off"
              autoCorrect="off"
              autoCapitalize="none"
              spellCheck={false}
              value={query}
              onChange={handleInputChange}
              onKeyDown={handleKeyDown}
              placeholder={placeholder}
              role="combobox"
              aria-expanded={showListbox}
              aria-controls={listboxId}
              aria-autocomplete="list"
              aria-activedescendant={showListbox && activeIndex >= 0 ? optionId(activeIndex) : undefined}
              className="h-full w-full min-w-0 border-0 bg-transparent p-0 font-sans text-[16px] leading-[24px] font-normal text-[var(--ink)] tabular-nums caret-[var(--ink)] outline-none placeholder:text-[var(--ink-2)] placeholder:opacity-100 focus:outline-none focus-visible:shadow-none focus-visible:outline-none sm:text-[20px] sm:leading-[24px]"
            />
          </div>

          <div className="flex h-[50px] w-[44px] shrink-0 items-center justify-center sm:h-[66px]">
            {query.length > 0 && (
              <button
                type="button"
                onClick={handleClear}
                aria-label="Clear search"
                className="focus-inset-clear flex h-full w-full cursor-pointer items-center justify-center border-0 bg-transparent p-0 text-[var(--ink)] hover:bg-[var(--paper-2)] focus-visible:shadow-none focus-visible:outline-none"
              >
                <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
                  <path d="M3.5 3.5l9 9M12.5 3.5l-9 9" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="square" />
                </svg>
              </button>
            )}
          </div>

          <button
            type="submit"
            className="focus-inset-find flex h-[50px] w-[88px] shrink-0 cursor-pointer items-center justify-center border-0 border-l-[3px] border-[var(--ink)] bg-[var(--band)] p-0 font-sans text-[16px] leading-[24px] font-black text-[var(--ink)] hover:bg-[var(--ink)] hover:text-[var(--band)] focus-visible:outline-none sm:h-[66px] sm:w-[132px] sm:text-[20px] sm:leading-[24px]"
          >
            Find
          </button>
        </div>

        <p className="sr" role="status" aria-live="polite">
          {liveStatus}
        </p>

        {showListbox && (
          <ul
            id={listboxId}
            role="listbox"
            aria-label="Paid tool search suggestions"
            className="absolute inset-x-0 top-full z-40 m-0 list-none border-[3px] border-t-0 border-[var(--ink)] bg-[var(--paper)] p-0"
          >
            {matches.length > 0 ? (
              <>
                {suggestions.map((tool, i) => {
                  const active = activeIndex === i;
                  const subline = sublineFor(tool);
                  return (
                    <li
                      key={tool.id}
                      id={optionId(i)}
                      role="option"
                      aria-selected={active}
                      onMouseDown={(e) => e.preventDefault()}
                      onMouseEnter={() => setActiveIndex(i)}
                      onClick={() => navigateTool(tool.id)}
                      className={cn(
                        'box-border flex min-h-[48px] cursor-pointer items-center gap-[12px] px-[12px] py-[6px]',
                        active
                          ? 'border-b-[3px] border-b-[var(--ink)] bg-[var(--band)]'
                          : 'border-b border-b-[var(--ink)] bg-[var(--paper)] hover:bg-[var(--band)]',
                      )}
                    >
                      <PaidToolMark id={tool.id} name={tool.name} tileSize={28} size={18} />
                      <span className="flex min-w-0 flex-1 flex-col">
                        <span className="truncate text-[15px] leading-[20px] font-bold text-[var(--ink)]">
                          {tool.name}
                        </span>
                        {subline && (
                          <span
                            className={cn(
                              'truncate text-[12px] leading-[16px] tabular-nums',
                              active ? 'text-[var(--ink)]' : 'text-[var(--ink-2)]',
                            )}
                          >
                            {subline}
                          </span>
                        )}
                      </span>
                    </li>
                  );
                })}
                <li
                  id={optionId(suggestions.length)}
                  role="option"
                  aria-selected={activeIndex === suggestions.length}
                  onMouseDown={(e) => e.preventDefault()}
                  onMouseEnter={() => setActiveIndex(suggestions.length)}
                  onClick={() => navigateResults(trimmed)}
                  className={cn(
                    'box-border flex min-h-[48px] cursor-pointer items-center justify-between gap-[12px] px-[12px] py-[6px] text-[14px] leading-[20px] text-[var(--ink)] tabular-nums',
                    activeIndex === suggestions.length
                      ? 'border-t-[2px] border-t-[var(--ink)] bg-[var(--band)] font-black'
                      : 'bg-[var(--paper)] font-bold hover:bg-[var(--band)]',
                  )}
                >
                  <span className="truncate">
                    View all {matches.length} {matches.length === 1 ? 'result' : 'results'} for &ldquo;{trimmed}&rdquo;
                  </span>
                  <NavArrowIcon />
                </li>
              </>
            ) : (
              <>
                <li
                  role="presentation"
                  className="box-border flex min-h-[36px] items-center border-b border-b-[var(--ink)] bg-[var(--wash-grey)] px-[12px] py-[6px] text-[14px] leading-[20px] text-[var(--ink)]"
                >
                  No paid tools match &ldquo;{trimmed}&rdquo;.
                </li>
                <li
                  id={optionId(0)}
                  role="option"
                  aria-selected={activeIndex === 0}
                  onMouseDown={(e) => e.preventDefault()}
                  onMouseEnter={() => setActiveIndex(0)}
                  onClick={navigateCategories}
                  className={cn(
                    'box-border flex min-h-[48px] cursor-pointer items-center justify-between gap-[8px] px-[12px] py-[6px] text-[14px] leading-[20px] text-[var(--ink)] tabular-nums',
                    activeIndex === 0
                      ? 'border-b-[3px] border-b-[var(--ink)] bg-[var(--band)] font-black'
                      : 'bg-[var(--paper)] font-bold hover:bg-[var(--band)]',
                  )}
                >
                  <span>Browse {categoryCount} categories</span>
                  <NavArrowIcon />
                </li>
              </>
            )}
          </ul>
        )}
      </form>
    </div>
  );
}
