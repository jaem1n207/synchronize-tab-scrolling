import { motion, AnimatePresence } from 'motion/react';

import { Avatar, AvatarFallback, AvatarImage } from '~/shared/components/ui/avatar';
import { Badge } from '~/shared/components/ui/badge';
import { Button } from '~/shared/components/ui/button';
import { t } from '~/shared/i18n';
import { formatTitleWithKoreanJosa } from '~/shared/lib';
import {
  ANIMATION_DURATIONS,
  EASING_FUNCTIONS,
  getMotionTransition,
  motionVariants,
} from '~/shared/lib/animations';

import type { TabInfo } from '../types';

import IconX from '~icons/lucide/x';

interface SelectedTabsChipsProps {
  tabs: Array<TabInfo>;
  isSyncActive: boolean;
  onRemoveTab: (tabId: number) => void;
}

export function SelectedTabsChips({ tabs, isSyncActive, onRemoveTab }: SelectedTabsChipsProps) {
  return (
    <div className="p-2 border rounded-lg bg-muted/30 h-[64px] overflow-y-auto">
      {tabs.length === 0 ? (
        <div className="flex h-full items-center justify-center">
          <p className="text-xs text-muted-foreground">{t('selectTwoOrMoreTabs')}</p>
        </div>
      ) : (
        <div className="flex flex-wrap gap-2">
          <AnimatePresence mode="popLayout">
            {tabs.map((tab) => {
              const titleWithObjectJosa = formatTitleWithKoreanJosa(tab.title, '을/를');

              return (
                <motion.div
                  key={tab.id}
                  layout
                  animate={motionVariants.scale.animate}
                  exit={motionVariants.scale.exit}
                  initial={motionVariants.scale.initial}
                  transition={getMotionTransition(
                    ANIMATION_DURATIONS.fast,
                    EASING_FUNCTIONS.easeOutCubic,
                  )}
                >
                  <Badge
                    className="py-1 pr-1 flex gap-1.5 max-w-[200px] items-center"
                    variant="secondary"
                  >
                    <Avatar className="shrink-0 h-4 w-4">
                      <AvatarImage alt="" src={tab.favIconUrl} />
                      <AvatarFallback className="text-[8px] text-muted-foreground bg-muted">
                        ?
                      </AvatarFallback>
                    </Avatar>
                    <span className="text-xs flex-1 truncate">{tab.title}</span>
                    <Button
                      aria-label={
                        isSyncActive
                          ? t('cannotRemoveTabDuringSync', [titleWithObjectJosa])
                          : t('removeTab', [tab.title])
                      }
                      className="p-0 rounded-sm shrink-0 h-4 w-4 hover:bg-muted"
                      disabled={isSyncActive}
                      size="icon"
                      variant="ghost"
                      onClick={(e) => {
                        if (!isSyncActive) {
                          e.stopPropagation();
                          onRemoveTab(tab.id);
                        }
                      }}
                    >
                      <IconX aria-hidden="true" className="h-3 w-3" />
                    </Button>
                  </Badge>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}
