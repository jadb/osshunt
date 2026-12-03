import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import * as TabsPrimitive from '@radix-ui/react-tabs';
import { cn } from '@/lib/utils';

function Tabs({
  className,
  orientation = 'horizontal',
  ...props
}: React.ComponentProps<typeof TabsPrimitive.Root>) {
  return (
    <TabsPrimitive.Root
      data-slot="tabs"
      data-orientation={orientation}
      orientation={orientation}
      className={cn(
        'group/tabs flex gap-0 data-[orientation=horizontal]:flex-col',
        className
      )}
      {...props}
    />
  );
}

const tabsListVariants = cva(
  'group/tabs-list inline-flex w-full items-stretch rounded-none border-[3px] border-[var(--ink)] bg-[var(--paper)] p-0 text-[var(--ink-2)] shadow-none group-data-[orientation=horizontal]/tabs:min-h-11 group-data-[orientation=vertical]/tabs:h-fit group-data-[orientation=vertical]/tabs:flex-col',
  {
    variants: {
      variant: {
        default: 'divide-x divide-[var(--ink)] group-data-[orientation=vertical]/tabs:divide-x-0 group-data-[orientation=vertical]/tabs:divide-y',
        line: 'divide-x divide-[var(--ink)] bg-[var(--paper)]',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  }
);

function TabsList({
  className,
  variant = 'default',
  ...props
}: React.ComponentProps<typeof TabsPrimitive.List> &
  VariantProps<typeof tabsListVariants>) {
  return (
    <TabsPrimitive.List
      data-slot="tabs-list"
      data-variant={variant}
      className={cn(tabsListVariants({ variant }), className)}
      {...props}
    />
  );
}

function TabsTrigger({
  className,
  ...props
}: React.ComponentProps<typeof TabsPrimitive.Trigger>) {
  return (
    <TabsPrimitive.Trigger
      data-slot="tabs-trigger"
      className={cn(
        'relative inline-flex min-h-11 shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-none bg-[var(--paper)] px-4 py-2 text-[14px] leading-[20px] font-semibold whitespace-nowrap tabular-nums text-[var(--ink-2)] shadow-none outline-none',
        'group-data-[orientation=vertical]/tabs:w-full group-data-[orientation=vertical]/tabs:justify-start',
        'hover:bg-[var(--band-soft)] hover:text-[var(--ink)]',
        'data-[state=active]:bg-[var(--paper)] data-[state=active]:font-black data-[state=active]:text-[var(--ink)]',
        "data-[state=active]:before:absolute data-[state=active]:before:inset-x-0 data-[state=active]:before:top-0 data-[state=active]:before:h-[4px] data-[state=active]:before:bg-[var(--band)] data-[state=active]:before:content-['']",
        'focus-visible:z-10 focus-visible:outline-none focus-visible:shadow-[inset_0_0_0_3px_var(--ink),0_0_0_3px_var(--paper),0_0_0_9px_var(--band)]',
        'disabled:pointer-events-none disabled:opacity-60',
        "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        className
      )}
      {...props}
    />
  );
}

function TabsContent({
  className,
  ...props
}: React.ComponentProps<typeof TabsPrimitive.Content>) {
  return (
    <TabsPrimitive.Content
      data-slot="tabs-content"
      className={cn(
        'flex-1 rounded-none border-x-[3px] border-b-[3px] border-[var(--ink)] bg-[var(--paper)] outline-none',
        'focus-visible:relative focus-visible:z-10 focus-visible:outline-none focus-visible:shadow-[0_0_0_3px_var(--paper),0_0_0_9px_var(--band)]',
        className
      )}
      {...props}
    />
  );
}

export { Tabs, TabsList, TabsTrigger, TabsContent, tabsListVariants };
