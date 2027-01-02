import * as React from 'react';

import { Slot } from '@radix-ui/react-slot';
import { cva, type VariantProps } from 'class-variance-authority';

import { cn } from '~/shared/lib/utils';

const buttonVariants = cva(
  'text-sm font-medium rounded-md inline-flex gap-2 cursor-pointer whitespace-nowrap ring-offset-background transition-colors items-center justify-center focus-visible:outline-none disabled:opacity-50 [&_svg]:shrink-0 [&_svg]:size-4 [&_svg]:pointer-events-none disabled:pointer-events-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2',
  {
    variants: {
      variant: {
        default: 'text-primary-foreground bg-primary hover:bg-primary/90',
        destructive: 'text-destructive-foreground bg-destructive hover:bg-destructive/90',
        outline: 'border border-input bg-background hover:text-accent-foreground hover:bg-accent',
        secondary: 'text-secondary-foreground bg-secondary hover:bg-secondary/80',
        ghost: 'hover:text-accent-foreground hover:bg-accent',
        link: 'text-primary underline-offset-4 hover:underline',
      },
      size: {
        default: 'px-4 py-2 h-10',
        sm: 'px-3 rounded-md h-9',
        lg: 'px-8 rounded-md h-11',
        icon: 'h-10 w-10',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>, VariantProps<typeof buttonVariants> {
  asChild?: boolean;
  ref?: React.Ref<HTMLButtonElement>;
}

function Button({ className, variant, size, asChild = false, ref, ...props }: ButtonProps) {
  const Comp = asChild ? Slot : 'button';
  return <Comp ref={ref} className={cn(buttonVariants({ variant, size, className }))} {...props} />;
}
Button.displayName = 'Button';

export { Button, buttonVariants };
