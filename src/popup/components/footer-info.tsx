import { Kbd } from '~/shared/components/ui/kbd';
import { useModifierKey } from '~/shared/hooks/use-modifier-key';
import { t } from '~/shared/i18n';

export function FooterInfo() {
  const { modKey } = useModifierKey();

  return (
    <div className="text-xs text-muted-foreground px-2 py-1.5 border-t flex gap-4 items-center justify-center">
      <div className="flex gap-1.5 items-center">
        <span>{t('footerActions')}</span>
        <Kbd>{modKey}K</Kbd>
      </div>
      <div className="flex gap-1.5 items-center">
        <span>{t('footerStartStop')}</span>
        <Kbd>{modKey}S</Kbd>
      </div>
      <div className="flex gap-1.5 items-center">
        <span>{t('footerSelect')}</span>
        <Kbd>Enter</Kbd>
      </div>
    </div>
  );
}
