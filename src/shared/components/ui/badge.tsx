import * as React from 'react';

import { cva, type VariantProps } from 'class-variance-authority';

import { cn } from '~/shared/lib/utils';

const badgeVariants = cva(
  'text-xs font-semibold px-2.5 py-0.5 border rounded-full inline-flex transition-colors items-center focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2',
  {
    variants: {
      variant: {
        default: 'text-primary-foreground border-transparent bg-primary hover:bg-primary/80',
        secondary:
          'text-secondary-foreground border-transparent bg-secondary hover:bg-secondary/80',
        destructive:
          'text-destructive-foreground border-transparent bg-destructive hover:bg-destructive/80',
        outline: 'text-foreground',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  },
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>, VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return <div className={cn(badgeVariants({ variant }), className)} {...props} />;
}

export { Badge, badgeVariants };
