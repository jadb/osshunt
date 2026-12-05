import { useState } from 'react';
import { buttonVariants } from '@/components/ui/button';
import { calcHref, dollars, summarize, TEASER_SEATS, type CalcTool } from '@/lib/calculator-core';
import { cn } from '@/lib/utils';
import { ArrowRight, Check } from './calculator-parts';

export interface CalculatorTeaserProps {
  /** The five popular tools shown as chips. */
  tools: CalcTool[];
  picked: string[];
  /** Paid tools in the catalog beyond the chips ("+N more"). */
  more: number;
}

/** Mobile home teaser: toggle a few popular tools, see a live total at 10 seats, continue in the full calculator. */
export default function CalculatorTeaser({ tools, picked, more }: CalculatorTeaserProps) {
  const [on, setOn] = useState<Set<string>>(() => new Set(picked));
  const chosen = tools.filter((t) => on.has(t.id));
  const sum = summarize(chosen, TEASER_SEATS);
  const href = calcHref(chosen.map((t) => t.id), TEASER_SEATS);
  const toggle = (id: string) =>
    setOn((cur) => {
      const next = new Set(cur);
      if (!next.delete(id)) next.add(id);
      return next;
    });
  return (
    <div data-teaser className="flex flex-col border-[3px] border-[var(--ink)]">
      <div className="flex flex-col gap-2 px-4 pt-5 pb-4">
        <p className="m-0 font-mono text-[12px] leading-[16px] font-semibold tracking-[0.08em] text-[var(--ink-2)] uppercase">Licence calculator</p>
        <h2 className="font-display text-[28px] leading-[30px] font-black tracking-[-0.02em] text-[var(--ink)]">What your stack costs in seats</h2>
      </div>
      <div className="flex flex-wrap gap-2 px-4 pb-4">
        {tools.map((t) => {
          const pressed = on.has(t.id);
          return (
            <button
              key={t.id}
              type="button"
              data-chip-tool={t.id}
              aria-pressed={pressed}
              onClick={() => toggle(t.id)}
              className={cn(
                'focus-halo-bordered inline-flex h-11 cursor-pointer items-center gap-1.5 px-3 text-[15px] leading-[18px]',
                pressed ? 'border-2 border-[var(--ink)] bg-[var(--band-soft)] font-bold text-[var(--ink)]' : 'border border-[var(--rule-muted)] font-semibold text-[var(--ink-2)]',
              )}
            >
              {pressed && <Check size={12} />}
              {t.name}
            </button>
          );
        })}
        <a
          href={calcHref(chosen.map((t) => t.id), TEASER_SEATS)}
          className="focus-halo-bordered inline-flex h-11 items-center border border-dashed border-[var(--ink-3)] px-3 text-[15px] leading-[18px] font-semibold text-[var(--ink-2)] no-underline hover:bg-[var(--band)]"
        >
          +{more} more
        </a>
      </div>
      <div className="flex flex-col gap-1 border-t-[3px] border-[var(--ink)] bg-[var(--band)] p-4">
        <p className="m-0 text-[13px] leading-[16px] font-bold text-[var(--ink)]">
          {chosen.length} {chosen.length === 1 ? 'tool' : 'tools'} · {TEASER_SEATS} seats · licence spend
        </p>
        <p data-teaser-total role="status" className="m-0 font-display text-[44px] leading-[44px] font-black tracking-[-0.04em] text-[var(--ink)]">
          {dollars(sum.total)}
          <span className="text-[20px] tracking-[-0.01em]"> /year</span>
        </p>
      </div>
      <div className="flex flex-col gap-2.5 border-t-[3px] border-[var(--ink)] p-4">
        <a data-teaser-cta href={href} className={cn(buttonVariants({ variant: 'ink', size: 'lg' }), 'group h-[52px] w-full text-[16px] font-extrabold no-underline')}>
          <span>Work out your stack</span>
          <ArrowRight className="text-[var(--band)] group-hover:text-[var(--ink)]" />
        </a>
        <p className="m-0 text-center text-[13px] leading-[19px] text-[var(--ink-2)]">Opens the full calculator with these picks and seats.</p>
      </div>
    </div>
  );
}
