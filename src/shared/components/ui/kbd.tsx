import { cn } from '~/shared/lib/utils';

function Kbd({ className, ...props }: React.ComponentProps<'kbd'>) {
  return (
    <kbd
      className={cn(
        'text-xs text-muted-foreground font-medium font-sans px-1 rounded-sm bg-muted inline-flex gap-1 h-5 min-w-5 w-fit pointer-events-none select-none items-center justify-center',
        "[&_svg:not([class*='size-'])]:size-3",
        '[[data-slot=tooltip-content]_&]:text-background [[data-slot=tooltip-content]_&]:bg-background/20 dark:[[data-slot=tooltip-content]_&]:bg-background/10',
        className,
      )}
      data-slot="kbd"
      {...props}
    />
  );
}

function KbdGroup({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <kbd
      className={cn('inline-flex gap-1 items-center', className)}
      data-slot="kbd-group"
      {...props}
    />
  );
}

export { Kbd, KbdGroup };
