import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const tableVariants = cva(
  'w-full caption-bottom border-collapse rounded-none bg-[var(--paper)] text-[14px] leading-[20px] text-[var(--ink)] tabular-nums',
  {
    variants: {
      topRule: {
        none: 'border-t-0',
        '1': 'border-t border-[var(--ink)]',
        '3': 'border-t-[3px] border-[var(--ink)]',
        '8': 'border-t-[8px] border-[var(--ink)]',
      },
    },
    defaultVariants: {
      topRule: '3',
    },
  }
);

function Table({
  className,
  topRule = '3',
  ...props
}: React.ComponentProps<'table'> & VariantProps<typeof tableVariants>) {
  return (
    <div
      data-slot="table-container"
      className="relative w-full overflow-x-auto rounded-none"
    >
      <table
        data-slot="table"
        data-top-rule={topRule}
        className={cn(tableVariants({ topRule, className }))}
        {...props}
      />
    </div>
  );
}

function TableHeader({ className, ...props }: React.ComponentProps<'thead'>) {
  return (
    <thead
      data-slot="table-header"
      className={cn(
        '[&_tr]:border-b [&_tr]:border-[var(--ink)] [&_tr]:hover:bg-transparent',
        className
      )}
      {...props}
    />
  );
}

function TableBody({ className, ...props }: React.ComponentProps<'tbody'>) {
  return (
    <tbody
      data-slot="table-body"
      className={cn('[&_tr:last-child]:border-b-0', className)}
      {...props}
    />
  );
}

function TableFooter({ className, ...props }: React.ComponentProps<'tfoot'>) {
  return (
    <tfoot
      data-slot="table-footer"
      className={cn(
        'border-t-[3px] border-[var(--ink)] bg-[var(--paper-2)] font-bold [&>tr]:last:border-b-0',
        className
      )}
      {...props}
    />
  );
}

function TableRow({ className, ...props }: React.ComponentProps<'tr'>) {
  return (
    <tr
      data-slot="table-row"
      className={cn(
        'border-b border-[var(--ink)] transition-colors hover:bg-[var(--band-soft)] has-aria-expanded:bg-[var(--band-soft)] data-[state=selected]:bg-[var(--band-soft)]',
        className
      )}
      {...props}
    />
  );
}

function TableHead({ className, ...props }: React.ComponentProps<'th'>) {
  return (
    <th
      data-slot="table-head"
      className={cn(
        'h-10 px-3 py-2.5 first:pl-4 last:pr-4 text-left align-middle text-[12px] leading-[16px] font-bold tracking-[0.04em] whitespace-nowrap uppercase tabular-nums text-[var(--ink-2)] [&:has([role=checkbox])]:pr-0 [&>[role=checkbox]]:translate-y-[2px]',
        className
      )}
      {...props}
    />
  );
}

function TableCell({ className, ...props }: React.ComponentProps<'td'>) {
  return (
    <td
      data-slot="table-cell"
      className={cn(
        'px-3 py-4 first:pl-4 last:pr-4 align-middle text-[14px] leading-[20px] text-[var(--ink)] tabular-nums [&:has([role=checkbox])]:pr-0 [&>[role=checkbox]]:translate-y-[2px]',
        className
      )}
      {...props}
    />
  );
}

function TableCaption({
  className,
  ...props
}: React.ComponentProps<'caption'>) {
  return (
    <caption
      data-slot="table-caption"
      className={cn(
        'mt-3 text-left text-[12px] leading-[16px] text-[var(--ink-2)] tabular-nums',
        className
      )}
      {...props}
    />
  );
}

export {
  Table,
  TableHeader,
  TableBody,
  TableFooter,
  TableHead,
  TableRow,
  TableCell,
  TableCaption,
  tableVariants,
};
