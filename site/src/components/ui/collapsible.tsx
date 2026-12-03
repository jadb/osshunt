import * as React from 'react';
import * as CollapsiblePrimitive from '@radix-ui/react-collapsible';
import { cn } from '@/lib/utils';

function Collapsible({
  className,
  ...props
}: React.ComponentProps<typeof CollapsiblePrimitive.Root>) {
  return (
    <CollapsiblePrimitive.Root
      data-slot="collapsible"
      className={cn(
        'rounded-none border-t-[3px] border-[var(--ink)] bg-[var(--paper)] text-[var(--ink)]',
        className
      )}
      {...props}
    />
  );
}

function CollapsibleTrigger({
  className,
  ...props
}: React.ComponentProps<typeof CollapsiblePrimitive.CollapsibleTrigger>) {
  return (
    <CollapsiblePrimitive.CollapsibleTrigger
      data-slot="collapsible-trigger"
      className={cn(
        'flex min-h-11 w-full cursor-pointer items-center justify-between gap-3 rounded-none py-4 text-left font-bold text-[var(--ink)] tabular-nums outline-none',
        'hover:bg-[var(--band-soft)]',
        'focus-visible:relative focus-visible:z-20 focus-visible:outline-none focus-visible:shadow-[0_0_0_3px_var(--ink),0_0_0_6px_var(--paper),0_0_0_12px_var(--band)]',
        'disabled:pointer-events-none disabled:opacity-60',
        className
      )}
      {...props}
    />
  );
}

function CollapsibleContent({
  className,
  ...props
}: React.ComponentProps<typeof CollapsiblePrimitive.CollapsibleContent>) {
  return (
    <CollapsiblePrimitive.CollapsibleContent
      data-slot="collapsible-content"
      className={cn('rounded-none', className)}
      {...props}
    />
  );
}

export { Collapsible, CollapsibleTrigger, CollapsibleContent };
