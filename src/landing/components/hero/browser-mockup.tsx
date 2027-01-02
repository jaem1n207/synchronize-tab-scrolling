import type { ReactNode, RefObject } from 'react';

import { motion } from 'motion/react';

import { ANIMATION_DURATIONS, EASING_FUNCTIONS } from '~/shared/lib/animations';
import { cn } from '~/shared/lib/utils';

import IconLock from '~icons/lucide/lock';

interface BrowserMockupProps {
  title: string;
  url: string;
  isActive?: boolean;
  children: ReactNode;
  scrollRef?: RefObject<HTMLDivElement | null>;
  className?: string;
}

export function BrowserMockup({
  title,
  url,
  isActive = false,
  children,
  scrollRef,
  className,
}: BrowserMockupProps) {
  return (
    <div className={cn('relative', className)}>
      <motion.div
        animate={{ opacity: isActive ? 0.8 : 0 }}
        aria-hidden="true"
        className="rounded-2xl bg-primary/20 pointer-events-none absolute blur-xl -inset-1"
        initial={false}
        transition={{
          duration: ANIMATION_DURATIONS.slow,
          ease: EASING_FUNCTIONS.easeOut,
        }}
      />

      <div
        className={cn(
          'border border-border rounded-xl bg-card shadow-lg transition-shadow duration-300 relative overflow-hidden',
          isActive && 'ring-2 ring-primary/50',
        )}
      >
        <div className="px-3 py-2 border-b border-border/60 bg-muted/40 flex gap-2 items-center">
          <div aria-hidden="true" className="flex gap-1.5">
            <span className="rounded-full h-2 w-2" style={{ backgroundColor: '#FF5F57' }} />
            <span className="rounded-full h-2 w-2" style={{ backgroundColor: '#FEBC2E' }} />
            <span className="rounded-full h-2 w-2" style={{ backgroundColor: '#28C840' }} />
          </div>

          <div className="ml-2 px-3 py-1 border-b-2 border-primary/50 rounded-t-md bg-background/70 inline-flex items-center">
            <span className="text-xs text-foreground/80 font-medium max-w-32 truncate">
              {title}
            </span>
          </div>
        </div>

        <div className="px-3 py-1.5 border-b border-border/60 bg-muted/20">
          <div className="px-2.5 py-1 rounded-md bg-muted/70 flex gap-1.5 items-center">
            <IconLock className="text-muted-foreground/50 shrink-0 h-3 w-3" />
            <span className="text-xs text-foreground/70 truncate">{url}</span>
          </div>
        </div>

        <div
          ref={scrollRef}
          className={cn(
            'h-[320px] overflow-y-auto md:h-[400px]',
            '[&::-webkit-scrollbar]:w-1.5',
            '[&::-webkit-scrollbar-track]:bg-transparent',
            '[&::-webkit-scrollbar-thumb]:rounded-full',
            '[&::-webkit-scrollbar-thumb]:bg-border',
            '[&::-webkit-scrollbar-thumb:hover]:bg-muted-foreground/30',
          )}
        >
          {children}
        </div>
      </div>
    </div>
  );
}
