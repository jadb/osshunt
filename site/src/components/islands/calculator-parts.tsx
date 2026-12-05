import * as React from 'react';
import { useRef } from 'react';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { FIT_LABEL, unitPrice, type CalcTool } from '@/lib/calculator-core';

export function ArrowRight({ className, size = 18 }: { className?: string; size?: number }) {
  return (
    <svg
      width={size}
      height={(size * 12) / 18}
      viewBox="0 0 18 12"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      aria-hidden="true"
      className={cn('shrink-0', className)}
    >
      <path d="M0 6h15M11 1l5 5-5 5" />
    </svg>
  );
}

export function Check({ className, size = 14 }: { className?: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="square" aria-hidden="true" className={cn('shrink-0', className)}>
      <path d="M2.5 7.5l3 3 6-7" />
    </svg>
  );
}

/** Name with the matching part of the search underlined. */
function Highlight({ text, query }: { text: string; query: string }) {
  const q = query.trim().toLowerCase();
  const at = q ? text.toLowerCase().indexOf(q) : -1;
  if (at < 0) return <>{text}</>;
  return (
    <>
      {text.slice(0, at)}
      <span className="underline decoration-2 underline-offset-2">{text.slice(at, at + q.length)}</span>
      {text.slice(at + q.length)}
    </>
  );
}

export const Tile = React.forwardRef<
  HTMLButtonElement,
  { tool: CalcTool; on: boolean; query: string; fading: boolean; onToggle: (id: string) => void }
>(function Tile({ tool, on, query, fading, onToggle }, ref) {
  const unverified = tool.price == null;
  return (
    <button
      ref={ref}
      type="button"
      data-tile={tool.id}
      aria-pressed={on}
      aria-hidden={fading || undefined}
      tabIndex={fading ? -1 : undefined}
      onClick={() => onToggle(tool.id)}
      className={cn(
        'focus-halo-bordered relative flex h-[92px] min-w-0 cursor-pointer flex-col justify-between bg-[var(--paper)] pr-1 text-left lg:pr-2 transition-opacity duration-[160ms] ease-out lg:h-[104px]',
        on
          ? 'border-[3px] border-[var(--ink)] bg-[var(--band-soft)] py-[9px] pl-[9px] text-[var(--ink)]'
          : cn('border py-[11px] pl-[11px] text-[var(--ink-2)] hover:bg-[var(--band-soft)]', unverified ? 'border-dashed border-[var(--ink-3)]' : 'border-[var(--rule-muted)]'),
        fading && 'pointer-events-none opacity-0',
      )}
    >
      <span className={cn('line-clamp-2 max-w-full text-[13px] leading-[17px] tracking-[-0.01em] break-words lg:text-[14px]', on ? 'font-extrabold' : 'font-semibold')}>
        <Highlight text={tool.name} query={query} />
      </span>
      {unverified ? (
        <span className="font-mono text-[12px] leading-[16px] font-medium">
          price
          <br />
          unverified
        </span>
      ) : (
        <span className={cn('font-mono text-[14px] leading-[18px]', on ? 'font-semibold' : 'font-medium')}>{unitPrice(tool.price!)}</span>
      )}
      {on && (
        <span className="absolute top-[-11px] right-[-11px] flex size-[22px] items-center justify-center bg-[var(--ink)] text-[var(--band)]" aria-hidden="true">
          <Check />
        </span>
      )}
    </button>
  );
});

const arrowBtn =
  'focus-halo-bordered flex size-11 shrink-0 cursor-pointer items-center justify-center bg-[var(--paper)] disabled:cursor-default lg:size-10';

/** Page slider: prev/next arrows around a draggable track, with "N / M" at the end. */
export function PageSlider({ page, pages, onPage, label }: { page: number; pages: number; onPage: (p: number) => void; label: string }) {
  const track = useRef<HTMLDivElement>(null);
  const one = pages <= 1;
  const clamp = (p: number) => Math.min(pages, Math.max(1, p));
  const fromX = (x: number) => {
    const r = track.current!.getBoundingClientRect();
    onPage(clamp(Math.floor(((x - r.left) / r.width) * pages) + 1));
  };
  return (
    <div className="flex items-center gap-3 lg:gap-4">
      <button
        type="button"
        aria-label="Previous page"
        disabled={page <= 1}
        onClick={() => onPage(page - 1)}
        className={cn(arrowBtn, page <= 1 ? 'border border-[var(--rule-muted)] text-[var(--ink-3)]' : 'border-[3px] border-[var(--ink)] text-[var(--ink)]')}
      >
        <ArrowRight className="rotate-180" size={16} />
      </button>
      <div
        ref={track}
        role="slider"
        tabIndex={one ? -1 : 0}
        aria-label={label}
        aria-orientation="horizontal"
        aria-valuemin={1}
        aria-valuemax={Math.max(1, pages)}
        aria-valuenow={page}
        aria-valuetext={`Page ${page} of ${pages}`}
        aria-disabled={one || undefined}
        data-slider
        className={cn('focus-halo-bordered relative flex h-11 min-w-0 flex-1 touch-none items-center', one ? 'cursor-default' : 'cursor-pointer')}
        onPointerDown={(e) => {
          if (one) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          fromX(e.clientX);
        }}
        onPointerMove={(e) => {
          if (!one && e.currentTarget.hasPointerCapture(e.pointerId)) fromX(e.clientX);
        }}
        onKeyDown={(e) => {
          const next: Record<string, number> = {
            ArrowLeft: page - 1,
            ArrowDown: page - 1,
            PageUp: page - 1,
            ArrowRight: page + 1,
            ArrowUp: page + 1,
            PageDown: page + 1,
            Home: 1,
            End: pages,
          };
          if (e.key in next) {
            e.preventDefault();
            onPage(clamp(next[e.key]));
          }
        }}
      >
        <div className="h-[3px] w-full bg-[var(--rule-muted)]" />
        <div
          className={cn('absolute h-3', one ? 'bg-[var(--rule-muted)]' : 'bg-[var(--ink)]')}
          style={{ width: `${100 / Math.max(1, pages)}%`, left: `${((page - 1) / Math.max(1, pages)) * 100}%` }}
        />
      </div>
      <span data-page-count className="w-[56px] shrink-0 text-right font-mono text-[13px] leading-[16px] font-semibold text-[var(--ink)]">
        {page} / {pages}
      </span>
      <button
        type="button"
        aria-label="Next page"
        disabled={page >= pages}
        onClick={() => onPage(page + 1)}
        className={cn(arrowBtn, page >= pages ? 'border border-[var(--rule-muted)] text-[var(--ink-3)]' : 'border-[3px] border-[var(--ink)] text-[var(--ink)]')}
      >
        <ArrowRight size={16} />
      </button>
    </div>
  );
}

export function SeatStepper({ text, onText, onCommit, onStep }: { text: string; onText: (t: string) => void; onCommit: () => void; onStep: (d: number) => void }) {
  const btn =
    'focus-halo-bordered flex size-14 shrink-0 cursor-pointer items-center justify-center border-[3px] border-[var(--ink)] bg-[var(--paper)] text-[var(--ink)] hover:bg-[var(--band)]';
  return (
    <div className="flex items-center" role="group" aria-label="Seats">
      <button type="button" aria-label="Fewer seats" className={btn} onClick={() => onStep(-1)}>
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true"><path d="M2 8h12" /></svg>
      </button>
      <input
        data-seats
        inputMode="numeric"
        autoComplete="off"
        aria-label="Number of seats"
        value={text}
        onChange={(e) => onText(e.target.value.replace(/\D/g, '').slice(0, 5))}
        onBlur={onCommit}
        onKeyDown={(e) => {
          if (e.key === 'Enter') onCommit();
          if (e.key === 'ArrowUp') { e.preventDefault(); onStep(1); }
          if (e.key === 'ArrowDown') { e.preventDefault(); onStep(-1); }
        }}
        className="focus-halo-bordered h-14 w-[140px] min-w-0 border-y-[3px] border-[var(--ink)] bg-[var(--paper)] text-center font-mono text-[24px] leading-[30px] font-bold text-[var(--ink)] tabular-nums outline-none"
      />
      <button type="button" aria-label="More seats" className={btn} onClick={() => onStep(1)}>
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true"><path d="M2 8h12M8 2v12" /></svg>
      </button>
    </div>
  );
}

export function SwapRow({ tool, cost }: { tool: CalcTool; cost: string | null }) {
  const alt = tool.alt;
  return (
    <li data-row={tool.id} className="flex flex-col gap-1.5 border-t border-[var(--rule-muted)] py-3 lg:h-[52px] lg:flex-row lg:items-center lg:gap-0 lg:py-0">
      <div className="flex items-baseline justify-between lg:contents">
        <span className="text-[14px] leading-[18px] text-[var(--ink-2)] lg:w-[140px] lg:shrink-0 lg:text-[16px] lg:leading-[20px] lg:font-semibold lg:text-[var(--ink)]">{tool.name}</span>
        <span
          data-cost
          className={cn('font-mono text-[14px] leading-[18px] font-semibold text-[var(--ink)] lg:w-[96px] lg:shrink-0 lg:text-right lg:text-[15px]', cost == null && 'text-[12px] font-medium text-[var(--ink-2)]')}
        >
          {cost ?? 'no price'}
        </span>
      </div>
      <div className="flex items-center gap-2.5 lg:contents">
        <span className="flex shrink-0 justify-center lg:w-[56px]"><ArrowRight size={16} className="text-[var(--ink)]" /></span>
        {alt ? (
          <>
            <span data-alt className="min-w-0 grow text-[16px] leading-[20px] font-bold text-[var(--ink)]">{alt.name}</span>
            <Badge variant="tier" className="size-[24px] border-2 lg:size-[26px]" title={`Paid-feature tier ${alt.tier}`}>{alt.tier}</Badge>
            <span className="w-[72px] shrink-0 text-right text-[13px] leading-[16px] text-[var(--ink-2)] lg:w-[92px] lg:text-[14px] lg:leading-[18px]">{FIT_LABEL[alt.fit]}</span>
          </>
        ) : (
          <span className="grow text-[14px] leading-[20px] text-[var(--ink-2)]">No alternative listed</span>
        )}
      </div>
    </li>
  );
}
