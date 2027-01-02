import { useState, useCallback, useMemo, useRef, useImperativeHandle } from 'react';

import browser from 'webextension-polyfill';

import { Badge } from '~/shared/components/ui/badge';
import { Button } from '~/shared/components/ui/button';
import { Checkbox } from '~/shared/components/ui/checkbox';
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '~/shared/components/ui/command';
import { ScrollArea } from '~/shared/components/ui/scroll-area';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '~/shared/components/ui/tooltip';
import { t } from '~/shared/i18n';
import { matchesKoreanSearch } from '~/shared/lib/korean-search';
import { ExtensionLogger } from '~/shared/lib/logger';
import { sortTabsWithDomainGrouping } from '~/shared/lib/tab-similarity';
import { cn } from '~/shared/lib/utils';

import type { TabInfo } from '../types';

import IconAlertCircle from '~icons/lucide/alert-circle';
import IconCheck from '~icons/lucide/check';
import IconFilter from '~icons/lucide/filter';

const logger = new ExtensionLogger({ scope: 'popup' });

export interface TabCommandPaletteHandle {
  focus: () => void;
}

export interface TabCommandPaletteProps {
  ref?: React.Ref<TabCommandPaletteHandle>;
  tabs: Array<TabInfo>;
  allTabs?: Array<TabInfo>;
  selectedTabIds: Array<number>;
  currentTabId?: number;
  isSyncActive: boolean;
  selectionSummary?: React.ReactNode;
  onToggleTab: (tabId: number) => void;
  totalTabCount?: number;
  sameDomainFilter?: boolean;
  onClearFilter?: () => void;
}

export function TabCommandPalette({
  ref,
  tabs,
  allTabs,
  selectedTabIds,
  currentTabId,
  isSyncActive,
  selectionSummary,
  onToggleTab,
  totalTabCount,
  sameDomainFilter,
  onClearFilter,
}: TabCommandPaletteProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  // Expose focus method to parent
  useImperativeHandle(
    ref,
    () => ({
      focus: () => {
        inputRef.current?.focus();
      },
    }),
    [],
  );

  const handleToggle = useCallback(
    (tabId: number, eligible: boolean) => {
      if (eligible && !isSyncActive) {
        onToggleTab(tabId);
      }
    },
    [onToggleTab, isSyncActive],
  );

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent, tabId: number, eligible: boolean) => {
      if (e.key === ' ') {
        e.preventDefault();
        handleToggle(tabId, eligible);
      }
    },
    [handleToggle],
  );

  const handleUnavailableAction = useCallback((url: string) => {
    browser.tabs.create({ url }).catch((error) => {
      void logger.warn('Failed to open extension settings:', error);
    });
  }, []);

  // Separate eligible and ineligible tabs, then sort with domain-based grouping
  const { eligibleTabs, ineligibleTabs } = useMemo(() => {
    const separated = tabs.reduce(
      (acc, tab) => {
        if (tab.eligible) {
          acc.eligibleTabs.push(tab);
        } else {
          acc.ineligibleTabs.push(tab);
        }
        return acc;
      },
      { eligibleTabs: [] as Array<TabInfo>, ineligibleTabs: [] as Array<TabInfo> },
    );

    // Sort both lists with domain grouping (current tab first, then grouped by domain)
    return {
      eligibleTabs: sortTabsWithDomainGrouping(separated.eligibleTabs, currentTabId),
      ineligibleTabs: sortTabsWithDomainGrouping(separated.ineligibleTabs, currentTabId),
    };
  }, [tabs, currentTabId]);

  // Count selected tabs
  const selectedCount = selectedTabIds.length;

  // Check if matching tabs exist in other domains (hidden by filter)
  const hasMatchingTabsInOtherDomains = useMemo(() => {
    if (!searchQuery || !sameDomainFilter || !allTabs) return false;

    // Only check when current domain-filtered results are empty
    const currentResults = tabs.filter(
      (tab) =>
        matchesKoreanSearch(tab.title, searchQuery) || matchesKoreanSearch(tab.url, searchQuery),
    );
    if (currentResults.length > 0) return false;

    // Check if any unfiltered tabs match the search
    return allTabs.some(
      (tab) =>
        matchesKoreanSearch(tab.title, searchQuery) || matchesKoreanSearch(tab.url, searchQuery),
    );
  }, [searchQuery, sameDomainFilter, allTabs, tabs]);

  return (
    <TooltipProvider delayDuration={300}>
      <div className="flex flex-1 flex-col gap-2 min-h-0">
        {!isSyncActive && (
          <div
            aria-live="polite"
            aria-relevant="text"
            className="px-1 flex items-center justify-between"
          >
            <h2 className="text-sm font-medium" id="tab-selection-heading">
              {t('tabSelectionHeading')}
            </h2>
            {selectedCount > 0 && (
              <Badge
                aria-label={t('tabsSelectedLabel', [String(selectedCount)])}
                className="ml-2"
                variant="default"
              >
                {t('selectedCount', [String(selectedCount)])}
              </Badge>
            )}
          </div>
        )}

        {selectionSummary}

        <Command
          aria-labelledby="tab-selection-heading"
          className="border rounded-lg flex-1 min-h-0 shadow-sm"
          shouldFilter={false}
        >
          <CommandInput
            ref={inputRef}
            aria-label={t('searchTabsLabel')}
            placeholder={t('searchTabsPlaceholder')}
            value={searchQuery}
            onValueChange={setSearchQuery}
          />
          <CommandList asChild className="flex-1 max-h-none min-h-0">
            <ScrollArea className="flex-1 min-h-0">
              <CommandEmpty>
                {sameDomainFilter &&
                !searchQuery &&
                eligibleTabs.length === 0 &&
                ineligibleTabs.length === 0 ? (
                  // Case 1: Filter ON + No search + No tabs
                  <div className="py-6 text-center">
                    <p className="text-sm text-muted-foreground mb-3">
                      {t('noTabsMatchingFilter')}
                    </p>
                    {onClearFilter && (
                      <Button size="sm" variant="outline" onClick={onClearFilter}>
                        {t('clearDomainFilter')}
                      </Button>
                    )}
                  </div>
                ) : hasMatchingTabsInOtherDomains ? (
                  // Case 2: Filter ON + Search + Matching tabs hidden by filter
                  <div className="py-6 text-center">
                    <p className="text-sm text-muted-foreground mb-3">
                      {t('tabsMatchingSearchHiddenByFilter', [searchQuery])}
                    </p>
                    {onClearFilter && (
                      <Button size="sm" variant="outline" onClick={onClearFilter}>
                        {t('clearDomainFilter')}
                      </Button>
                    )}
                  </div>
                ) : (
                  // Case 3 & 4: No matching tabs anywhere
                  <div className="text-sm text-muted-foreground py-6 text-center">
                    <p>{t('noTabsMatchingSearch', [searchQuery])}</p>
                  </div>
                )}
              </CommandEmpty>

              {eligibleTabs.length > 0 && (
                <CommandGroup heading={t('availableTabs')}>
                  {eligibleTabs
                    .filter(
                      (tab) =>
                        !searchQuery ||
                        matchesKoreanSearch(tab.title, searchQuery) ||
                        matchesKoreanSearch(tab.url, searchQuery),
                    )
                    .map((tab) => {
                      const isSelected = selectedTabIds.includes(tab.id);
                      const isCurrentTab = currentTabId === tab.id;

                      return (
                        <CommandItem
                          key={tab.id}
                          aria-disabled={isSyncActive}
                          aria-label={
                            isSyncActive
                              ? t('cannotChangeSelectionDuringSync', [tab.title])
                              : undefined
                          }
                          aria-selected={isSelected}
                          className={cn(
                            'px-3 py-3 flex gap-3 items-center',
                            isSyncActive ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer',
                            isSelected && 'bg-accent',
                          )}
                          disabled={isSyncActive}
                          role="option"
                          value={`${tab.title}-${tab.url}-${tab.id}`}
                          onKeyDown={(e) => handleKeyDown(e, tab.id, tab.eligible)}
                          onSelect={() => handleToggle(tab.id, tab.eligible)}
                        >
                          <Checkbox
                            aria-label={t('selectTab', [tab.title])}
                            checked={isSelected}
                            className="shrink-0"
                            disabled={isSyncActive}
                            onCheckedChange={() => handleToggle(tab.id, tab.eligible)}
                            onClick={(e) => e.stopPropagation()}
                          />

                          {tab.favIconUrl && (
                            <img
                              alt=""
                              aria-hidden="true"
                              className="shrink-0 h-4 w-4"
                              src={tab.favIconUrl}
                            />
                          )}

                          <div className="flex flex-1 flex-col gap-0.5 min-w-0">
                            <div className="flex gap-2 items-center">
                              <span className="text-sm font-medium truncate">{tab.title}</span>
                              {isCurrentTab && (
                                <Badge
                                  aria-label={t('currentTabLabel')}
                                  className="text-xs shrink-0"
                                  variant="outline"
                                >
                                  {t('currentTab')}
                                </Badge>
                              )}
                            </div>
                            <span
                              className="text-xs text-muted-foreground truncate"
                              title={tab.url}
                            >
                              {tab.url}
                            </span>
                            {tab.localFilePrivacyNote && (
                              <span className="text-xs text-muted-foreground/80 leading-snug">
                                {tab.localFilePrivacyNote}
                              </span>
                            )}
                          </div>

                          {isSelected && (
                            <IconCheck
                              aria-hidden="true"
                              className="text-primary shrink-0 h-4 w-4"
                            />
                          )}
                        </CommandItem>
                      );
                    })}
                </CommandGroup>
              )}

              {ineligibleTabs.length > 0 && (
                <CommandGroup heading={t('unavailableTabs')}>
                  {ineligibleTabs
                    .filter(
                      (tab) =>
                        !searchQuery ||
                        matchesKoreanSearch(tab.title, searchQuery) ||
                        matchesKoreanSearch(tab.url, searchQuery),
                    )
                    .map((tab) => {
                      const isCurrentTab = currentTabId === tab.id;
                      const unavailableAction = tab.unavailableAction;

                      return (
                        <Tooltip key={tab.id}>
                          <TooltipTrigger asChild>
                            <CommandItem
                              disabled
                              aria-disabled="true"
                              aria-label={`${tab.title} - ${tab.ineligibleReason}`}
                              className="px-3 py-3 opacity-50 flex gap-3 cursor-not-allowed items-center"
                              role="option"
                              value={`${tab.title}-${tab.url}-${tab.id}`}
                            >
                              <Checkbox
                                disabled
                                aria-label={t('cannotSelectTab', [tab.title])}
                                checked={false}
                                className="shrink-0"
                              />

                              {tab.favIconUrl && (
                                <img
                                  alt=""
                                  aria-hidden="true"
                                  className="shrink-0 h-4 w-4"
                                  src={tab.favIconUrl}
                                />
                              )}

                              <div className="flex flex-1 flex-col gap-0.5 min-w-0">
                                <div className="flex gap-2 items-center">
                                  <span className="text-sm font-medium truncate">{tab.title}</span>
                                  {isCurrentTab && (
                                    <Badge
                                      aria-label={t('currentTabLabel')}
                                      className="text-xs shrink-0"
                                      variant="outline"
                                    >
                                      {t('currentTab')}
                                    </Badge>
                                  )}
                                </div>
                                <span
                                  className="text-xs text-muted-foreground truncate"
                                  title={tab.url}
                                >
                                  {tab.url}
                                </span>
                                {tab.localFilePrivacyNote && (
                                  <span className="text-xs text-muted-foreground/80 leading-snug">
                                    {tab.localFilePrivacyNote}
                                  </span>
                                )}
                              </div>

                              {unavailableAction && (
                                <Button
                                  aria-label={unavailableAction.label}
                                  className="text-xs px-2 shrink-0 h-7"
                                  size="sm"
                                  variant="outline"
                                  onClick={(event) => {
                                    event.preventDefault();
                                    event.stopPropagation();
                                    handleUnavailableAction(unavailableAction.url);
                                  }}
                                >
                                  {unavailableAction.label}
                                </Button>
                              )}

                              <IconAlertCircle
                                aria-hidden="true"
                                className="text-destructive shrink-0 h-4 w-4"
                              />
                            </CommandItem>
                          </TooltipTrigger>
                          <TooltipContent className="max-w-[280px]" side="right">
                            <div className="flex gap-2 items-start">
                              <IconAlertCircle className="text-destructive mt-0.5 shrink-0 h-4 w-4" />
                              <div>
                                <p className="text-xs font-medium mb-1">{t('cannotSync')}</p>
                                <p className="text-xs text-muted-foreground">
                                  {tab.ineligibleReason}
                                </p>
                              </div>
                            </div>
                          </TooltipContent>
                        </Tooltip>
                      );
                    })}
                </CommandGroup>
              )}

              {sameDomainFilter && totalTabCount !== undefined && tabs.length < totalTabCount && (
                <div className="text-xs text-muted-foreground px-3 py-2 border-t flex gap-2 items-center justify-center">
                  <IconFilter className="h-3 w-3" />
                  <span>{t('hiddenByFilter', [String(totalTabCount - tabs.length)])}</span>
                </div>
              )}
            </ScrollArea>
          </CommandList>
        </Command>
      </div>
    </TooltipProvider>
  );
}

TabCommandPalette.displayName = 'TabCommandPalette';
