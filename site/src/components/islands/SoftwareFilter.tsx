import * as React from 'react';
import { useEffect, useMemo, useRef, useState } from 'react';
import ToolSearch, {
  NavArrowIcon,
  PaidToolMark,
  filterPaidTools,
  type SearchToolItem,
} from './ToolSearch';

export interface SoftwareFilterTool {
  id: string;
  name: string;
  cat?: string;
  ossCount?: number;
  n?: number;
  topAlt?: string;
  price?: string;
}

export interface SoftwareFilterProps {
  tools: SoftwareFilterTool[];
  categoryCount?: number;
  children?: React.ReactNode;
}

function readHashQuery(): string {
  if (typeof window === 'undefined') return '';
  const hash = window.location.hash;
  if (!hash || hash === '#') return '';
  const raw = hash.startsWith('#') ? hash.slice(1) : hash;
  const params = new URLSearchParams(raw);
  const q = params.get('q');
  if (q !== null) return q.trim();
  if (raw.startsWith('q=')) {
    try {
      return decodeURIComponent(raw.slice(2)).trim();
    } catch {
      return raw.slice(2).trim();
    }
  }
  return '';
}

function rowSubline(tool: SoftwareFilterTool): string {
  const ossCount = typeof tool.ossCount === 'number' ? tool.ossCount : tool.n;
  const parts: string[] = [];
  if (tool.cat) parts.push(tool.cat);
  if (typeof ossCount === 'number') parts.push(`${ossCount} OSS`);
  if (!tool.cat && tool.price) parts.push(tool.price);
  if (!tool.cat && tool.topAlt) parts.push(tool.topAlt);
  return parts.join(' · ');
}

export default function SoftwareFilter({
  tools,
  categoryCount = 53,
  children,
}: SoftwareFilterProps) {
  const [activeQuery, setActiveQuery] = useState('');
  const [inputValue, setInputValue] = useState('');

  const headingRef = useRef<HTMLHeadingElement>(null);
  const shouldFocusHeadingRef = useRef(false);

  const searchTools: SearchToolItem[] = useMemo(
    () =>
      tools.map((t) => ({
        id: t.id,
        name: t.name,
        k: 'software',
        cat: t.cat,
        ossCount: typeof t.ossCount === 'number' ? t.ossCount : t.n,
      })),
    [tools],
  );

  useEffect(() => {
    const syncFromHash = () => {
      const next = readHashQuery();
      setActiveQuery(next);
      setInputValue(next);
      if (next) {
        shouldFocusHeadingRef.current = true;
      }
    };

    syncFromHash();
    window.addEventListener('hashchange', syncFromHash);
    window.addEventListener('popstate', syncFromHash);
    return () => {
      window.removeEventListener('hashchange', syncFromHash);
      window.removeEventListener('popstate', syncFromHash);
    };
  }, []);

  useEffect(() => {
    const externalDir = document.querySelector<HTMLElement>('[data-software-directory]');
    if (externalDir) {
      externalDir.hidden = Boolean(activeQuery);
    }

    if (activeQuery && shouldFocusHeadingRef.current) {
      shouldFocusHeadingRef.current = false;
      requestAnimationFrame(() => {
        const el = headingRef.current;
        if (!el) return;
        el.dataset.programmaticFocus = 'true';
        const clear = () => {
          delete el.dataset.programmaticFocus;
          el.removeEventListener('blur', clear);
          el.removeEventListener('pointerdown', clear);
        };
        el.addEventListener('blur', clear, { once: true });
        el.addEventListener('pointerdown', clear, { once: true });
        el.focus();
      });
    }
  }, [activeQuery]);

  const filtered = useMemo(() => {
    if (!activeQuery) return [];
    const normalized = tools.map((t) => ({ ...t, k: 'software' as const }));
    return filterPaidTools(normalized, activeQuery);
  }, [tools, activeQuery]);

  const handleQuerySubmit = (q: string) => {
    const clean = q.trim();
    if (!clean) {
      handleClearQuery();
      return;
    }
    shouldFocusHeadingRef.current = true;
    const nextHash = `#q=${encodeURIComponent(clean)}`;
    if (window.location.hash !== nextHash) {
      window.history.pushState(
        null,
        '',
        `${window.location.pathname}${window.location.search}${nextHash}`,
      );
    }
    setActiveQuery(clean);
    setInputValue(clean);
  };

  const handleClearQuery = () => {
    shouldFocusHeadingRef.current = false;
    setInputValue('');
    setActiveQuery('');
    if (window.location.hash) {
      window.history.pushState(
        null,
        '',
        `${window.location.pathname}${window.location.search}`,
      );
    }
  };

  return (
    <div className="w-full">
      <ToolSearch
        tools={searchTools}
        categoryCount={categoryCount}
        value={inputValue}
        onValueChange={setInputValue}
        onQuerySubmit={handleQuerySubmit}
        onClearQuery={handleClearQuery}
      />

      {activeQuery ? (
        <section aria-live="polite" className="mt-4">
          <div className="flex items-center justify-between gap-3 border-b-[3px] border-[var(--ink)] pt-3 pb-2">
            <h2
              ref={headingRef}
              tabIndex={-1}
              className="focus-halo inline-block px-1.5 py-0.5 font-display text-[22px] leading-[28px] font-black tracking-tight text-[var(--ink)]"
            >
              Results for &ldquo;{activeQuery}&rdquo;
            </h2>
            <span className="shrink-0 text-[12px] leading-[16px] font-bold text-[var(--ink)] tabular-nums">
              {filtered.length} paid {filtered.length === 1 ? 'tool' : 'tools'}
            </span>
          </div>

          {filtered.length > 0 ? (
            <ul className="m-0 list-none border-b-[3px] border-[var(--ink)] p-0">
              {filtered.map((tool) => {
                const subline = rowSubline(tool);
                return (
                  <li key={tool.id} className="border-b border-[var(--ink)] last:border-b-0">
                    <a
                      href={`/software/${encodeURIComponent(tool.id)}/`}
                      className="flex min-h-[64px] items-center justify-between gap-3 py-2 text-[var(--ink)] no-underline hover:bg-[var(--band)] focus-visible:bg-[var(--band)]"
                    >
                      <span className="flex min-w-0 items-center gap-3">
                        <PaidToolMark id={tool.id} name={tool.name} tileSize={28} size={18} />
                        <span className="flex min-w-0 flex-col">
                          <span className="truncate text-[15px] leading-[20px] font-bold text-[var(--ink)]">
                            {tool.name}
                          </span>
                          {subline && (
                            <span className="truncate text-[12px] leading-[16px] text-[var(--ink-2)] tabular-nums">
                              {subline}
                            </span>
                          )}
                        </span>
                      </span>
                      <NavArrowIcon />
                    </a>
                  </li>
                );
              })}
            </ul>
          ) : (
            <div>
              <p className="m-0 border-b border-[var(--ink)] py-3 text-[14px] leading-[20px] text-[var(--ink)]">
                No paid tools match &ldquo;{activeQuery}&rdquo;.
              </p>
              <a
                href="/categories/"
                className="flex min-h-[48px] items-center justify-between gap-2 border-b-[3px] border-[var(--ink)] text-[14px] leading-[20px] font-bold text-[var(--ink)] no-underline tabular-nums hover:bg-[var(--band)] focus-visible:bg-[var(--band)]"
              >
                <span>Browse {categoryCount} categories</span>
                <NavArrowIcon />
              </a>
            </div>
          )}
        </section>
      ) : null}

      {children ? <div hidden={Boolean(activeQuery)}>{children}</div> : null}
    </div>
  );
}
