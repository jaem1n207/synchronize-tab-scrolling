import * as React from 'react';

import * as CheckboxPrimitive from '@radix-ui/react-checkbox';

import { cn } from '~/shared/lib/utils';

import IconCheck from '~icons/lucide/check';

export interface CheckboxProps extends React.ComponentPropsWithoutRef<
  typeof CheckboxPrimitive.Root
> {
  ref?: React.Ref<React.ComponentRef<typeof CheckboxPrimitive.Root>>;
}

function Checkbox({ ref, className, ...props }: CheckboxProps) {
  return (
    <CheckboxPrimitive.Root
      ref={ref}
      className={cn(
        'peer border border-primary rounded-sm shrink-0 h-4 w-4 ring-offset-background data-[state=checked]:text-primary-foreground focus-visible:outline-none data-[state=checked]:bg-primary disabled:opacity-50 disabled:cursor-not-allowed focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2',
        className,
      )}
      {...props}
    >
      <CheckboxPrimitive.Indicator className={cn('text-current flex items-center justify-center')}>
        <IconCheck className="h-4 w-4" />
      </CheckboxPrimitive.Indicator>
    </CheckboxPrimitive.Root>
  );
}
Checkbox.displayName = CheckboxPrimitive.Root.displayName;

export { Checkbox };
