import { Button } from '~/shared/components/ui/button';
import { t } from '~/shared/i18n';
import type {
  AvailableManualSyncTab,
  PopupActiveManualSyncSnapshot,
} from '~/shared/types/sync-session';

import type { QuickSyncShortcutState } from '../hooks';

import IconAlertTriangle from '~icons/lucide/alert-triangle';
import IconFileQuestion from '~icons/lucide/file-question';
import IconRefreshCw from '~icons/lucide/refresh-cw';
import IconSquare from '~icons/lucide/square';

interface ActiveSyncSessionProps {
  snapshot: PopupActiveManualSyncSnapshot;
  shortcut: QuickSyncShortcutState;
  isStopping: boolean;
  isReconnecting: boolean;
  warning?: 'cleanup-incomplete';
  onOpenShortcutSettings: () => Promise<unknown>;
  onReconnect: () => void | Promise<void>;
  onStop: () => void | Promise<void>;
}

function getLocationLabel(location: AvailableManualSyncTab['location']): string {
  switch (location) {
    case 'current-tab':
      return t('currentTabLocation');
    case 'current-window':
      return t('currentWindowLocation');
    case 'other-window':
      return t('otherWindowLocation');
  }
}

function getConnectionLabel(
  status: PopupActiveManualSyncSnapshot['tabs'][number]['connectionStatus'],
): string {
  switch (status) {
    case 'connected':
      return t('connected');
    case 'disconnected':
      return t('disconnected');
    case 'error':
      return t('error');
  }
}

function ActiveTabRow({ tab }: { tab: PopupActiveManualSyncSnapshot['tabs'][number] }) {
  const statusTone =
    tab.connectionStatus === 'connected'
      ? 'bg-emerald-700 dark:bg-emerald-400'
      : tab.connectionStatus === 'disconnected'
        ? 'bg-slate-500 dark:bg-slate-400'
        : 'bg-destructive';

  if (tab.availability === 'unavailable') {
    return (
      <li className="px-3 py-2.5 border rounded-lg bg-muted/20 flex gap-3 min-w-0 items-center">
        <div
          aria-hidden="true"
          className="text-muted-foreground rounded-md bg-muted flex shrink-0 h-8 w-8 items-center justify-center"
        >
          <IconFileQuestion className="h-4 w-4" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium">{t('activeSyncTabUnavailable')}</p>
          <p className="text-xs text-muted-foreground mt-0.5 flex gap-1.5 items-center">
            <span aria-hidden="true" className={`rounded-full h-2 w-2 ${statusTone}`} />
            {getConnectionLabel(tab.connectionStatus)}
          </p>
        </div>
      </li>
    );
  }

  return (
    <li className="px-3 py-2.5 border rounded-lg bg-background flex gap-3 min-w-0 items-center">
      <div className="rounded-md bg-muted flex shrink-0 h-8 w-8 items-center justify-center overflow-hidden">
        {tab.favIconUrl === undefined ? (
          <span aria-hidden="true" className="text-xs text-muted-foreground font-semibold">
            ?
          </span>
        ) : (
          <img alt="" className="h-5 w-5 object-contain" src={tab.favIconUrl} />
        )}
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium truncate" title={tab.title}>
          {tab.title}
        </p>
        <div className="text-xs text-muted-foreground mt-1 flex gap-2 min-w-0 items-center">
          <span className="px-2 py-0.5 border rounded-full bg-muted/40">
            {getLocationLabel(tab.location)}
          </span>
          <span className="flex gap-1.5 min-w-0 items-center">
            <span aria-hidden="true" className={`rounded-full shrink-0 h-2 w-2 ${statusTone}`} />
            {getConnectionLabel(tab.connectionStatus)}
          </span>
        </div>
      </div>
    </li>
  );
}

function ShortcutGuidance({
  shortcut,
  onOpenShortcutSettings,
}: Pick<ActiveSyncSessionProps, 'shortcut' | 'onOpenShortcutSettings'>) {
  if (shortcut.status === 'assigned') {
    return (
      <p className="text-sm text-foreground px-3 py-2.5 border border-primary/20 rounded-lg bg-primary/5">
        {t('activeSyncAddInstruction', shortcut.label)}
      </p>
    );
  }

  const message =
    shortcut.status === 'unassigned'
      ? t('quickSyncShortcutUnassigned')
      : shortcut.status === 'unavailable'
        ? t('quickSyncShortcutUnavailable')
        : t('loading');

  return (
    <div className="text-amber-950 px-3 py-2.5 border border-amber-700/30 rounded-lg bg-amber-50 flex gap-3 items-center justify-between dark:text-amber-100 dark:border-amber-400/40 dark:bg-amber-950/30">
      <p aria-atomic="true" aria-live="polite" className="text-sm flex gap-2 min-w-0 items-start">
        {shortcut.status === 'loading' ? null : (
          <IconAlertTriangle aria-hidden="true" className="mt-0.5 shrink-0 h-4 w-4" />
        )}
        <span>{message}</span>
      </p>
      {shortcut.status === 'loading' ? null : (
        <Button
          className="text-xs px-2.5 shrink-0 h-8"
          size="sm"
          type="button"
          variant="outline"
          onClick={() => {
            void onOpenShortcutSettings();
          }}
        >
          {t('reassignQuickSyncShortcut')}
        </Button>
      )}
    </div>
  );
}

export function ActiveSyncSession({
  snapshot,
  shortcut,
  isStopping,
  isReconnecting,
  warning,
  onOpenShortcutSettings,
  onReconnect,
  onStop,
}: ActiveSyncSessionProps) {
  const hasConnectionFailure = snapshot.tabs.some(
    (tab) => tab.connectionStatus === 'disconnected' || tab.connectionStatus === 'error',
  );
  const isMutating = isStopping || isReconnecting;

  return (
    <section
      aria-labelledby="active-sync-heading"
      className="flex flex-1 flex-col gap-3 min-h-0 overflow-hidden"
    >
      <header className="space-y-1">
        <h2 className="text-base font-semibold" id="active-sync-heading">
          {t('activeSyncHeading')}
        </h2>
        <p className="text-sm text-muted-foreground">
          {t('activeSyncSummary', String(snapshot.linkedTabIds.length))}
        </p>
      </header>

      <ShortcutGuidance shortcut={shortcut} onOpenShortcutSettings={onOpenShortcutSettings} />

      {warning === 'cleanup-incomplete' ? (
        <p
          className="text-sm text-foreground px-3 py-2 border border-destructive/30 rounded-lg bg-destructive/5"
          role="alert"
        >
          {t('syncCleanupIncomplete')}
        </p>
      ) : null}

      <div className="overscroll-contain flex-1 min-h-0 overflow-y-auto">
        <h3 className="sr-only" id="active-sync-tabs-heading">
          {t('activeSyncTabsHeading')}
        </h3>
        <ul aria-labelledby="active-sync-tabs-heading" className="space-y-2">
          {snapshot.tabs.map((tab) => (
            <ActiveTabRow key={tab.tabId} tab={tab} />
          ))}
        </ul>
      </div>

      <p className="text-xs text-muted-foreground leading-relaxed">{t('activeSyncEditNotice')}</p>

      <div aria-label={t('syncControls')} className="flex shrink-0 gap-2 justify-end" role="group">
        {hasConnectionFailure ? (
          <Button
            aria-busy={isReconnecting ? true : undefined}
            aria-label={isReconnecting ? t('reconnecting') : t('resyncDisconnectedTabs')}
            disabled={isMutating}
            size="sm"
            type="button"
            variant="outline"
            onClick={() => {
              void onReconnect();
            }}
          >
            <IconRefreshCw aria-hidden="true" className="h-4 w-4" />
            {isReconnecting ? t('reconnecting') : t('resyncDisconnectedTabs')}
          </Button>
        ) : null}
        <Button
          aria-busy={isStopping ? true : undefined}
          aria-label={isStopping ? t('stoppingSynchronization') : t('stopSynchronization')}
          disabled={isMutating}
          size="sm"
          type="button"
          variant="destructive"
          onClick={() => {
            void onStop();
          }}
        >
          <IconSquare aria-hidden="true" className="h-4 w-4" />
          {isStopping ? t('stoppingSynchronization') : t('stopSync')}
        </Button>
      </div>
    </section>
  );
}
