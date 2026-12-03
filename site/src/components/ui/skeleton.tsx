import * as React from 'react';
import { cn } from '@/lib/utils';

function Skeleton({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="skeleton"
      aria-hidden="true"
      className={cn(
        'animate-none rounded-none bg-[var(--wash-grey)] shadow-none',
        className
      )}
      {...props}
    />
  );
}

export { Skeleton };
