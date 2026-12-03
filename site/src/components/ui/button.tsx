import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { Slot } from '@radix-ui/react-slot';
import { cn } from '@/lib/utils';

const buttonVariants = cva(
  [
    'inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-none whitespace-nowrap tabular-nums shadow-none transition-colors outline-none',
    'focus-visible:relative focus-visible:z-20 focus-visible:outline-none focus-visible:shadow-[0_0_0_3px_var(--paper),0_0_0_9px_var(--band)]',
    'disabled:pointer-events-none disabled:opacity-60',
    'aria-[invalid=true]:border-[var(--error)]',
    "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  ].join(' '),
  {
    variants: {
      variant: {
        default:
          'border-[3px] border-[var(--ink)] bg-[var(--band)] text-[var(--ink)] font-black hover:bg-[var(--ink)] hover:text-[var(--band)]',
        ink:
          'border-[3px] border-[var(--ink)] bg-[var(--ink)] text-[var(--paper)] font-black hover:bg-[var(--band)] hover:text-[var(--ink)]',
        outline:
          'border-[3px] border-[var(--ink)] bg-[var(--paper)] text-[var(--ink)] font-bold hover:bg-[var(--band)]',
        quiet:
          'border border-[var(--ink)] bg-[var(--paper)] text-[var(--ink)] font-semibold hover:bg-[var(--band)] focus-visible:shadow-[0_0_0_2px_var(--ink),0_0_0_5px_var(--paper),0_0_0_11px_var(--band)]',
        secondary:
          'border border-[var(--ink)] bg-[var(--paper-2)] text-[var(--ink)] font-bold hover:bg-[var(--band)]',
        ghost:
          'border border-transparent bg-transparent text-[var(--ink)] font-bold hover:bg-[var(--band)] focus-visible:shadow-[0_0_0_3px_var(--ink),0_0_0_6px_var(--paper),0_0_0_12px_var(--band)]',
        destructive:
          'border-[3px] border-[var(--error)] bg-[var(--paper)] text-[var(--error)] font-black hover:bg-[var(--error)] hover:text-[var(--paper)]',
        link:
          'border-0 bg-transparent p-0 text-[var(--ink)] font-semibold underline underline-offset-[0.2em] decoration-2 hover:bg-[var(--band)] focus-visible:shadow-[0_0_0_3px_var(--ink),0_0_0_6px_var(--paper),0_0_0_12px_var(--band)]',
      },
      size: {
        default: 'min-h-11 px-4 py-2 text-[15px] leading-[20px] has-[>svg]:px-3',
        sm: 'min-h-11 px-3 py-2 text-[14px] leading-[20px] has-[>svg]:px-2.5',
        lg: 'h-14 px-6 py-3 text-[16px] leading-[24px] has-[>svg]:px-4',
        icon: 'size-11 p-0',
        'icon-sm': 'size-11 p-0',
        'icon-lg': 'size-14 p-0',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  }
);

function Button({
  className,
  variant = 'default',
  size = 'default',
  asChild = false,
  type = 'button',
  ...props
}: React.ComponentProps<'button'> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean;
  }) {
  const Comp = asChild ? Slot : 'button';

  return (
    <Comp
      data-slot="button"
      data-variant={variant}
      data-size={size}
      {...(!asChild ? { type } : {})}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  );
}

export { Button, buttonVariants };
