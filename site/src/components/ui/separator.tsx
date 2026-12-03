import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import * as SeparatorPrimitive from '@radix-ui/react-separator';
import { cn } from '@/lib/utils';

const separatorVariants = cva('shrink-0 rounded-none bg-[var(--ink)]', {
  variants: {
    weight: {
      '1': 'data-[orientation=horizontal]:h-px data-[orientation=horizontal]:w-full data-[orientation=vertical]:h-full data-[orientation=vertical]:w-px',
      '3': 'data-[orientation=horizontal]:h-[3px] data-[orientation=horizontal]:w-full data-[orientation=vertical]:h-full data-[orientation=vertical]:w-[3px]',
      '8': 'data-[orientation=horizontal]:h-2 data-[orientation=horizontal]:w-full data-[orientation=vertical]:h-full data-[orientation=vertical]:w-2',
    },
  },
  defaultVariants: {
    weight: '1',
  },
});

function Separator({
  className,
  orientation = 'horizontal',
  decorative = true,
  weight = '1',
  ...props
}: React.ComponentProps<typeof SeparatorPrimitive.Root> &
  VariantProps<typeof separatorVariants>) {
  return (
    <SeparatorPrimitive.Root
      data-slot="separator"
      data-weight={weight}
      decorative={decorative}
      orientation={orientation}
      className={cn(separatorVariants({ weight }), className)}
      {...props}
    />
  );
}

export { Separator, separatorVariants };
