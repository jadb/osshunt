import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { Slot } from '@radix-ui/react-slot';
import { cn } from '@/lib/utils';

const badgeVariants = cva(
  [
    'inline-flex w-fit shrink-0 items-center justify-center gap-1 overflow-hidden rounded-none border whitespace-nowrap tabular-nums shadow-none outline-none',
    'text-[12px] leading-[16px] font-bold',
    'focus-visible:relative focus-visible:z-20 focus-visible:outline-none focus-visible:shadow-[0_0_0_3px_var(--paper),0_0_0_9px_var(--band)]',
    'aria-[invalid=true]:border-[var(--error)]',
    '[&>svg]:pointer-events-none [&>svg]:size-3',
  ].join(' '),
  {
    variants: {
      variant: {
        default:
          'border-[3px] border-[var(--ink)] bg-[var(--paper)] px-2 py-0.5 font-black text-[var(--ink)]',
        tier:
          'size-6 min-w-6 h-6 border-[3px] border-[var(--ink)] bg-[var(--paper)] p-0 text-[13px] leading-[14px] font-black text-[var(--ink)]',
        band:
          'border-[3px] border-[var(--ink)] bg-[var(--band)] px-2 py-0.5 font-black text-[var(--ink)]',
        ink:
          'border-[3px] border-[var(--ink)] bg-[var(--ink)] px-2 py-0.5 font-black text-[var(--paper)]',
        secondary:
          'border border-[var(--ink)] bg-[var(--paper-2)] px-2 py-0.5 text-[var(--ink)]',
        outline:
          'border border-[var(--ink)] bg-[var(--paper)] px-2 py-0.5 text-[var(--ink)]',
        destructive:
          'border-2 border-[var(--error)] bg-[var(--paper)] px-2 py-0.5 font-bold text-[var(--error)]',
        ghost:
          'border-transparent bg-transparent px-2 py-0.5 text-[var(--ink)]',
        link:
          'border-transparent bg-transparent px-0 py-0 text-[var(--ink)] underline underline-offset-[0.2em] decoration-2 [a&]:hover:bg-[var(--band)]',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  }
);

function Badge({
  className,
  variant = 'default',
  asChild = false,
  ...props
}: React.ComponentProps<'span'> &
  VariantProps<typeof badgeVariants> & { asChild?: boolean }) {
  const Comp = asChild ? Slot : 'span';

  return (
    <Comp
      data-slot="badge"
      data-variant={variant}
      className={cn(badgeVariants({ variant }), className)}
      {...props}
    />
  );
}

export { Badge, badgeVariants };
