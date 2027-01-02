import * as React from 'react';

import { Switch } from '~/shared/components/ui/switch';
import { t } from '~/shared/i18n';
import { cn } from '~/shared/lib/utils';
import type { UrlSyncMode, UrlSyncNotice } from '~/shared/types/url-sync';

import IconCheck from '~icons/lucide/check';
import IconChevronDown from '~icons/lucide/chevron-down';

type UrlSyncSettingsVariant = 'card' | 'inline-collapsible' | 'panel-compact';

interface UrlSyncSettingsProps {
  enabled: boolean;
  mode: UrlSyncMode;
  notice?: UrlSyncNotice | null;
  compact?: boolean;
  variant?: UrlSyncSettingsVariant;
  expandToken?: number;
  onEnabledChange: (enabled: boolean) => void | Promise<void>;
  onModeChange: (mode: UrlSyncMode) => boolean | void | Promise<boolean | void>;
}

const URL_SYNC_MODE_OPTIONS: Array<{
  mode: UrlSyncMode;
  labelKey:
    | 'urlSyncModeFollowChangedTab'
    | 'urlSyncModeKeepEachTabsWebsite'
    | 'urlSyncModeAcrossDifferentSites';
  descriptionKey:
    | 'urlSyncModeFollowChangedTabDescription'
    | 'urlSyncModeKeepEachTabsWebsiteDescription'
    | 'urlSyncModeAcrossDifferentSitesDescription';
  exampleKey:
    | 'urlSyncModeFollowChangedTabExample'
    | 'urlSyncModeKeepEachTabsWebsiteExample'
    | 'urlSyncModeAcrossDifferentSitesExample';
}> = [
  {
    mode: 'follow-changed-tab',
    labelKey: 'urlSyncModeFollowChangedTab',
    descriptionKey: 'urlSyncModeFollowChangedTabDescription',
    exampleKey: 'urlSyncModeFollowChangedTabExample',
  },
  {
    mode: 'keep-each-tabs-website',
    labelKey: 'urlSyncModeKeepEachTabsWebsite',
    descriptionKey: 'urlSyncModeKeepEachTabsWebsiteDescription',
    exampleKey: 'urlSyncModeKeepEachTabsWebsiteExample',
  },
  {
    mode: 'sync-page-path-across-sites',
    labelKey: 'urlSyncModeAcrossDifferentSites',
    descriptionKey: 'urlSyncModeAcrossDifferentSitesDescription',
    exampleKey: 'urlSyncModeAcrossDifferentSitesExample',
  },
];

const CROSS_SITE_URL_SYNC_MODE: UrlSyncMode = 'sync-page-path-across-sites';

function getNoticeClassName(notice: UrlSyncNotice) {
  if (notice.severity === 'error') {
    return 'border-red-200 bg-red-50 text-red-800';
  }

  if (notice.severity === 'warning') {
    return 'border-yellow-200 bg-yellow-50 text-yellow-800';
  }

  return 'border-blue-200 bg-blue-50 text-blue-800';
}

export function UrlSyncSettings({
  enabled,
  mode,
  notice,
  compact = false,
  variant,
  expandToken,
  onEnabledChange,
  onModeChange,
}: UrlSyncSettingsProps) {
  const headingId = React.useId();
  const descriptionId = React.useId();
  const radioGroupName = React.useId();
  const inlineEditorId = React.useId();
  const summaryId = React.useId();
  const crossSiteWarningId = React.useId();
  const resolvedVariant: UrlSyncSettingsVariant = variant ?? (compact ? 'panel-compact' : 'card');
  const selectedOption =
    URL_SYNC_MODE_OPTIONS.find((option) => option.mode === mode) ?? URL_SYNC_MODE_OPTIONS[0];
  const showCrossSiteWarning = mode === CROSS_SITE_URL_SYNC_MODE;
  const isInlineCollapsible = resolvedVariant === 'inline-collapsible';
  const [inlineEditorExpanded, setInlineEditorExpanded] = React.useState(false);
  const pendingEnabledRef = React.useRef(false);
  const pendingModeRef = React.useRef<UrlSyncMode | null>(null);
  const [, setPendingUpdateId] = React.useState(0);

  React.useEffect(() => {
    if (!isInlineCollapsible || !expandToken || expandToken <= 0) {
      return;
    }

    setInlineEditorExpanded(true);
  }, [expandToken, isInlineCollapsible]);

  const rerenderPendingState = () => {
    setPendingUpdateId((value) => value + 1);
  };

  const handleEnabledChange = (checked: boolean) => {
    if (pendingEnabledRef.current || checked === enabled) {
      return;
    }

    pendingEnabledRef.current = true;
    rerenderPendingState();

    Promise.resolve()
      .then(() => onEnabledChange(checked))
      .catch(() => {})
      .finally(() => {
        pendingEnabledRef.current = false;
        rerenderPendingState();
      });
  };

  const handleModeChange = (nextMode: UrlSyncMode) => {
    if (
      !enabled ||
      nextMode === mode ||
      pendingEnabledRef.current ||
      pendingModeRef.current !== null
    ) {
      return;
    }

    pendingModeRef.current = nextMode;
    rerenderPendingState();

    Promise.resolve()
      .then(() => onModeChange(nextMode))
      .then((saved) => {
        if (isInlineCollapsible && saved !== false) {
          setInlineEditorExpanded(false);
        }
      })
      .catch(() => {})
      .finally(() => {
        pendingModeRef.current = null;
        rerenderPendingState();
      });
  };

  const renderCrossSiteWarning = (className?: string) => (
    <p
      className={cn(
        'px-2 py-1.5 border border-amber-200 rounded-md bg-amber-50',
        'text-xs text-amber-900 leading-snug',
        className,
      )}
      id={crossSiteWarningId}
    >
      {t('urlSyncModeAcrossDifferentSitesWarning')}
    </p>
  );

  const renderModeOption = (
    option: (typeof URL_SYNC_MODE_OPTIONS)[number],
    layout: 'card' | 'inline',
  ) => {
    const selected = option.mode === mode;
    const optionId = `${radioGroupName}-${option.mode}`;
    const enabledChangePending = pendingEnabledRef.current;
    const modeChangePending = pendingModeRef.current !== null;

    return (
      <div key={option.mode} className="relative">
        <input
          aria-describedby={
            selected && option.mode === CROSS_SITE_URL_SYNC_MODE ? crossSiteWarningId : undefined
          }
          checked={selected}
          className="peer sr-only"
          disabled={!enabled || enabledChangePending || modeChangePending}
          id={optionId}
          name={radioGroupName}
          type="radio"
          value={option.mode}
          onChange={() => {
            handleModeChange(option.mode);
          }}
        />
        <label
          className={cn(
            'text-left flex min-w-0 cursor-pointer transition-colors',
            'leading-snug border border-transparent whitespace-normal',
            'peer-focus-visible:outline-none peer-focus-visible:ring-2',
            'peer-focus-visible:ring-ring peer-focus-visible:ring-offset-2',
            'peer-disabled:opacity-50 peer-disabled:cursor-not-allowed',
            layout === 'card' && 'px-3 py-2 rounded-md flex-col gap-0.5',
            layout === 'inline' && 'px-2.5 py-2 rounded-md gap-2 items-start',
            selected && 'text-primary border-primary bg-primary/10',
            !selected && enabled && 'hover:text-accent-foreground hover:bg-accent',
          )}
          htmlFor={optionId}
        >
          {layout === 'inline' && (
            <span
              aria-hidden="true"
              className={cn(
                'mt-0.5 border rounded-full flex shrink-0 h-4 w-4 items-center justify-center',
                selected ? 'text-primary-foreground border-primary bg-primary' : 'border-input',
              )}
            >
              {selected && <IconCheck className="h-3 w-3" />}
            </span>
          )}
          <span className="min-w-0">
            <span className="text-sm font-medium block">{t(option.labelKey)}</span>
            <span className="text-xs text-muted-foreground block">{t(option.descriptionKey)}</span>
            {layout === 'inline' && (
              <span className="text-xs text-muted-foreground leading-snug mt-1 block">
                {t(option.exampleKey)}
              </span>
            )}
          </span>
        </label>
        {selected && option.mode === CROSS_SITE_URL_SYNC_MODE && renderCrossSiteWarning('mt-1')}
      </div>
    );
  };

  if (isInlineCollapsible) {
    return (
      <section
        aria-labelledby={headingId}
        className="text-sm p-2 border rounded-lg bg-muted/20"
        data-variant="inline-collapsible"
      >
        <div className="flex gap-2 min-w-0 items-center">
          <button
            aria-controls={inlineEditorId}
            aria-describedby={
              !inlineEditorExpanded && showCrossSiteWarning
                ? `${summaryId} ${crossSiteWarningId}`
                : summaryId
            }
            aria-expanded={inlineEditorExpanded}
            aria-label={t(
              inlineEditorExpanded ? 'urlSyncCollapseSettings' : 'urlSyncExpandSettings',
            )}
            className={cn(
              'px-1.5 py-1 text-left rounded-md flex flex-1 gap-2 min-w-0 items-center',
              'transition-colors hover:text-accent-foreground hover:bg-accent',
              'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
              'focus-visible:ring-offset-2',
            )}
            type="button"
            onClick={() => {
              setInlineEditorExpanded((value) => !value);
            }}
          >
            <span className="flex-1 min-w-0">
              <span className="text-sm font-medium block" id={headingId}>
                {t('urlSyncNavigation')}
              </span>
              <span
                className="text-xs text-muted-foreground flex gap-1 min-w-0 items-center"
                id={summaryId}
              >
                <span>{t(enabled ? 'urlSyncStateOn' : 'urlSyncStateOff')}</span>
                <span aria-hidden="true">·</span>
                <span className="min-w-0 truncate">{t(selectedOption.labelKey)}</span>
              </span>
            </span>
            <IconChevronDown
              aria-hidden="true"
              className={cn(
                'text-muted-foreground shrink-0 h-4 w-4 transition-transform',
                inlineEditorExpanded && 'rotate-180',
              )}
            />
          </button>
          <Switch
            aria-label={t('urlSyncNavigation')}
            checked={enabled}
            disabled={pendingEnabledRef.current}
            onCheckedChange={handleEnabledChange}
          />
        </div>

        {inlineEditorExpanded && (
          <fieldset className="mt-2 gap-1 grid grid-cols-1" id={inlineEditorId}>
            <legend className="sr-only">{t('urlSyncNavigation')}</legend>
            {URL_SYNC_MODE_OPTIONS.map((option) => renderModeOption(option, 'inline'))}
          </fieldset>
        )}

        {!inlineEditorExpanded && showCrossSiteWarning && renderCrossSiteWarning('mt-2')}

        {notice && (
          <p
            aria-live="polite"
            className={cn('text-xs px-2 py-1.5 border rounded-md', getNoticeClassName(notice))}
            role="status"
          >
            {t(notice.key)}
          </p>
        )}
      </section>
    );
  }

  return (
    <section
      aria-labelledby={headingId}
      className={cn(
        'space-y-2',
        resolvedVariant === 'panel-compact' ? 'text-sm' : 'p-3 border rounded-lg bg-card/60',
      )}
      data-variant={resolvedVariant}
    >
      <div className="flex gap-3 items-start justify-between">
        <div className="min-w-0">
          <h2 className="text-sm font-medium" id={headingId}>
            {t('urlSyncNavigation')}
          </h2>
          <p className="text-xs text-muted-foreground mt-0.5" id={descriptionId}>
            {t('urlSyncModeDescription')}
          </p>
        </div>
        <Switch
          aria-label={t('urlSyncNavigation')}
          checked={enabled}
          disabled={pendingEnabledRef.current}
          onCheckedChange={handleEnabledChange}
        />
      </div>

      <fieldset className="gap-1.5 grid grid-cols-1">
        <legend className="sr-only">{t('urlSyncNavigation')}</legend>
        {URL_SYNC_MODE_OPTIONS.map((option) => renderModeOption(option, 'card'))}
      </fieldset>

      {notice && (
        <p
          aria-live="polite"
          className={cn('text-xs px-2 py-1.5 border rounded-md', getNoticeClassName(notice))}
          role="status"
        >
          {t(notice.key)}
        </p>
      )}
    </section>
  );
}
