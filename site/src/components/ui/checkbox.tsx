import * as React from 'react';
import * as CheckboxPrimitive from '@radix-ui/react-checkbox';
import { cn } from '@/lib/utils';

const checkboxHitTargetClass = 'inline-flex min-h-11 min-w-11 items-center gap-2.5';

function Checkbox({
  className,
  ...props
}: React.ComponentProps<typeof CheckboxPrimitive.Root>) {
  return (
    <CheckboxPrimitive.Root
      data-slot="checkbox"
      className={cn(
        'peer relative size-5 shrink-0 cursor-pointer rounded-none border-[3px] border-[var(--ink)] bg-[var(--paper)] text-[var(--paper)] shadow-none outline-none',
        "before:absolute before:-inset-3 before:content-['']",
        'data-[state=checked]:border-[var(--ink)] data-[state=checked]:bg-[var(--ink)] data-[state=checked]:text-[var(--paper)]',
        'focus-visible:relative focus-visible:z-20 focus-visible:outline-none focus-visible:shadow-[0_0_0_3px_var(--paper),0_0_0_9px_var(--band)]',
        'aria-[invalid=true]:border-[var(--error)]',
        'disabled:cursor-not-allowed disabled:opacity-60',
        className
      )}
      {...props}
    >
      <CheckboxPrimitive.Indicator
        data-slot="checkbox-indicator"
        className="grid place-content-center text-current"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="12"
          height="12"
          viewBox="0 0 16 16"
          aria-hidden="true"
          className="size-3"
        >
          <path
            d="M3 8.5 6.5 12 13 4.5"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="square"
          />
        </svg>
      </CheckboxPrimitive.Indicator>
    </CheckboxPrimitive.Root>
  );
}

export { Checkbox, checkboxHitTargetClass };
