import * as React from 'react';
import { cn } from '@/lib/utils';

function Input({ className, type, ...props }: React.ComponentProps<'input'>) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        'h-12 md:h-14 w-full min-w-0 rounded-none border-[3px] border-[var(--ink)] bg-[var(--paper)] px-3 py-2 text-base leading-[20px] text-[var(--ink)] tabular-nums caret-[var(--ink)] shadow-none outline-none',
        'selection:bg-[var(--band)] selection:text-[var(--ink)]',
        'placeholder:text-[var(--ink-2)]',
        'file:inline-flex file:h-8 file:border-0 file:bg-transparent file:text-sm file:font-bold file:text-[var(--ink)]',
        'disabled:pointer-events-none disabled:cursor-not-allowed disabled:bg-[var(--paper-2)] disabled:opacity-60',
        'focus-visible:relative focus-visible:z-20 focus-visible:outline-none focus-visible:shadow-[0_0_0_3px_var(--paper),0_0_0_9px_var(--band)]',
        'aria-[invalid=true]:border-[var(--error)]',
        className
      )}
      {...props}
    />
  );
}

export { Input };
