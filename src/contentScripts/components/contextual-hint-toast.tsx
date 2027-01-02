import * as React from 'react';

import { AnimatePresence, motion } from 'motion/react';

import { Button } from '~/shared/components/ui/button';
import { t } from '~/shared/i18n';
import {
  ANIMATION_DURATIONS,
  EASING_FUNCTIONS,
  getMotionTransition,
  prefersReducedMotion,
} from '~/shared/lib/animations';
import { cn } from '~/shared/lib/utils';
import type { ContextualHintId } from '~/shared/types/contextual-hints';

import IconLink2 from '~icons/lucide/link-2';
import IconMousePointer2 from '~icons/lucide/mouse-pointer-2';

const DEFAULT_CONTEXTUAL_HINT_AUTO_DISMISS_DELAY_MS = 12_000;

type WebpageOverlayHintId = Extract<
  ContextualHintId,
  'manual-scroll-adjustment' | 'page-change-synced' | 'keep-website-path-synced'
>;

interface ContextualHintToastProps {
  hintId: WebpageOverlayHintId;
  shortcutLabel?: string;
  onAutoDismiss: () => void;
  onHidePermanently: () => void | Promise<void>;
  onOpenSettings?: () => void;
  autoDismissDelayMs?: number;
  className?: string;
}

interface HintCopy {
  titleKey:
    | 'contextualHintManualScrollTitle'
    | 'contextualHintPageChangeSyncedTitle'
    | 'contextualHintKeepWebsitePathSyncedTitle';
  bodyKeys: Array<
    | 'contextualHintManualScrollDifferentLengths'
    | 'contextualHintManualScrollResume'
    | 'contextualHintPageChangeSyncedBody'
    | 'contextualHintKeepWebsitePathSyncedBody'
  >;
}

const URL_SYNC_HINT_IDS = new Set<WebpageOverlayHintId>([
  'page-change-synced',
  'keep-website-path-synced',
]);

const HINT_COPY: Record<WebpageOverlayHintId, HintCopy> = {
  'manual-scroll-adjustment': {
    titleKey: 'contextualHintManualScrollTitle',
    bodyKeys: ['contextualHintManualScrollDifferentLengths'],
  },
  'page-change-synced': {
    titleKey: 'contextualHintPageChangeSyncedTitle',
    bodyKeys: ['contextualHintPageChangeSyncedBody'],
  },
  'keep-website-path-synced': {
    titleKey: 'contextualHintKeepWebsitePathSyncedTitle',
    bodyKeys: ['contextualHintKeepWebsitePathSyncedBody'],
  },
};

export function ContextualHintToast({
  hintId,
  shortcutLabel,
  onAutoDismiss,
  onHidePermanently,
  onOpenSettings,
  autoDismissDelayMs = DEFAULT_CONTEXTUAL_HINT_AUTO_DISMISS_DELAY_MS,
  className,
}: ContextualHintToastProps) {
  const [isVisible, setIsVisible] = React.useState(true);
  const reducedMotion = prefersReducedMotion();
  const timerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const onAutoDismissRef = React.useRef(onAutoDismiss);
  const onHidePermanentlyRef = React.useRef(onHidePermanently);

  React.useEffect(() => {
    onAutoDismissRef.current = onAutoDismiss;
    onHidePermanentlyRef.current = onHidePermanently;
  }, [onAutoDismiss, onHidePermanently]);

  React.useEffect(() => {
    timerRef.current = setTimeout(() => {
      setIsVisible(false);
      setTimeout(() => onAutoDismissRef.current(), 300);
    }, autoDismissDelayMs);

    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, [autoDismissDelayMs]);

  const closeTemporarily = React.useCallback((afterClose: () => void) => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
    }

    setIsVisible(false);
    setTimeout(afterClose, 200);
  }, []);

  const handleTemporaryDismiss = React.useCallback(() => {
    closeTemporarily(() => onAutoDismissRef.current());
  }, [closeTemporarily]);

  const handleHidePermanently = React.useCallback(() => {
    closeTemporarily(() => {
      void onHidePermanentlyRef.current();
    });
  }, [closeTemporarily]);

  const handleOpenSettings = React.useCallback(() => {
    closeTemporarily(() => {
      onOpenSettings?.();
    });
  }, [closeTemporarily, onOpenSettings]);

  const isUrlSyncHint = URL_SYNC_HINT_IDS.has(hintId);
  const copy = HINT_COPY[hintId];
  const title = t(copy.titleKey);

  return (
    <AnimatePresence mode="wait">
      {isVisible && (
        <motion.aside
          animate={{ opacity: 1, y: 0, scale: 1 }}
          aria-label={title}
          className={cn(
            'bottom-6 right-6 fixed z-[2147483647]',
            'w-[min(360px,calc(100vw-32px))]',
            'overscroll-contain max-h-[90vh] overflow-y-auto',
            'border border-border/60 rounded-lg bg-background/95 shadow-2xl backdrop-blur-xl',
            'p-4',
            'pointer-events-auto',
            className,
          )}
          exit={reducedMotion ? undefined : { opacity: 0, y: 20, scale: 0.95 }}
          initial={reducedMotion ? false : { opacity: 0, y: 20, scale: 0.95 }}
          role="status"
          style={{
            fontSize: '16px',
            fontFamily:
              "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif",
            lineHeight: '1.5',
          }}
          transition={getMotionTransition(
            ANIMATION_DURATIONS.normal,
            EASING_FUNCTIONS.easeOutCubic,
          )}
          onClick={(event) => event.stopPropagation()}
        >
          <div className="flex gap-3 items-start">
            <div className="rounded-full bg-primary/10 flex flex-shrink-0 h-10 w-10 pointer-events-none items-center justify-center">
              {isUrlSyncHint ? (
                <IconLink2 className="text-primary h-5 w-5" />
              ) : (
                <IconMousePointer2 className="text-primary h-5 w-5" />
              )}
            </div>
            <div className="flex-1 min-w-0">
              <h4 className="text-sm text-foreground font-medium">{title}</h4>
              <div className="text-xs text-muted-foreground mt-2 space-y-1">
                {copy.bodyKeys.map((key) => (
                  <p key={key}>{t(key)}</p>
                ))}
                {hintId === 'manual-scroll-adjustment' && shortcutLabel && (
                  <>
                    <p>{t('contextualHintManualScrollShortcut', shortcutLabel)}</p>
                    <p>{t('contextualHintManualScrollResume')}</p>
                  </>
                )}
              </div>
            </div>
          </div>

          {isUrlSyncHint ? (
            <div className="mt-4 gap-2 grid">
              <Button className="w-full" size="sm" onClick={handleOpenSettings}>
                {t('contextualHintChangeSettingAction')}
              </Button>
              <div className="gap-2 grid grid-cols-2">
                <Button size="sm" variant="outline" onClick={handleTemporaryDismiss}>
                  {t('contextualHintShowLaterAction')}
                </Button>
                <Button size="sm" variant="ghost" onClick={handleHidePermanently}>
                  {t('contextualHintHideAction')}
                </Button>
              </div>
            </div>
          ) : (
            <div className="mt-4">
              <Button
                className="w-full"
                size="sm"
                variant="outline"
                onClick={handleHidePermanently}
              >
                {t('contextualHintManualScrollHideButton')}
              </Button>
            </div>
          )}

          <div className="mt-3 rounded-full bg-muted h-1 overflow-hidden">
            <motion.div
              animate={{ scaleX: 0 }}
              className="bg-primary/50 h-full origin-left"
              initial={{ scaleX: 1 }}
              transition={{ duration: autoDismissDelayMs / 1000, ease: 'linear' }}
            />
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}
