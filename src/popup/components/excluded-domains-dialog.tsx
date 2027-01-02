import { useState, useCallback, useMemo, useRef, useEffect } from 'react';

import { AnimatePresence, motion } from 'motion/react';

import { Button } from '~/shared/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '~/shared/components/ui/dialog';
import { t } from '~/shared/i18n';
import {
  ANIMATION_DURATIONS,
  EASING_FUNCTIONS,
  getMotionTransition,
} from '~/shared/lib/animations';
import { cn } from '~/shared/lib/utils';

import IconArrowRight from '~icons/lucide/arrow-right';
import IconGlobe from '~icons/lucide/globe';
import IconPlus from '~icons/lucide/plus';
import IconX from '~icons/lucide/x';

type DomainErrorKey = 'invalidDomain' | 'domainAlreadyExcluded';

function domainToId(domain: string): string {
  return `excluded-domain-${domain.replace(/\./g, '-')}`;
}

interface ExcludedDomainsDialogProps {
  excludedDomains: Array<string>;
  onAddDomain: (input: string) => { success: boolean; domain?: string; error?: DomainErrorKey };
  onOpenChange: (open: boolean) => void;
  onPreviewDomain: (input: string) => { domain: string; isDuplicate: boolean } | null;
  onRemoveDomain: (domain: string) => void;
  open: boolean;
}

export function ExcludedDomainsDialog({
  excludedDomains,
  onAddDomain,
  onOpenChange,
  onPreviewDomain,
  onRemoveDomain,
  open,
}: ExcludedDomainsDialogProps) {
  const [inputValue, setInputValue] = useState('');
  const [error, setError] = useState<DomainErrorKey | null>(null);
  const [selectedDomain, setSelectedDomain] = useState<string | null>(null);
  const [pendingRemoveDomain, setPendingRemoveDomain] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const preview = useMemo(() => onPreviewDomain(inputValue), [inputValue, onPreviewDomain]);

  const selectedItemId =
    selectedDomain && excludedDomains.includes(selectedDomain)
      ? domainToId(selectedDomain)
      : undefined;

  useEffect(() => {
    if (!open) {
      setSelectedDomain(null);
      setPendingRemoveDomain(null);
      setInputValue('');
      setError(null);
    }
  }, [open]);

  useEffect(() => {
    if (selectedDomain && !excludedDomains.includes(selectedDomain)) {
      setSelectedDomain(null);
      setPendingRemoveDomain(null);
    }
  }, [excludedDomains, selectedDomain]);

  useEffect(() => {
    if (selectedItemId) {
      const element = document.getElementById(selectedItemId);
      element?.scrollIntoView({ block: 'nearest' });
    }
  }, [selectedItemId]);

  const handleAdd = useCallback(() => {
    if (!inputValue.trim()) return;

    const result = onAddDomain(inputValue);
    if (result.success) {
      setInputValue('');
      setError(null);
    } else if (result.error) {
      setError(result.error);
    }
  }, [inputValue, onAddDomain]);

  const handleInputKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLInputElement>) => {
      // Guard: skip during IME composition (CJK input)
      if (e.nativeEvent.isComposing || e.keyCode === 229) return;

      switch (e.key) {
        case 'Enter': {
          e.preventDefault();
          if (selectedDomain) {
            if (pendingRemoveDomain === selectedDomain) {
              const currentIndex = excludedDomains.indexOf(selectedDomain);
              onRemoveDomain(selectedDomain);
              setPendingRemoveDomain(null);
              const remaining = excludedDomains.filter((d) => d !== selectedDomain);
              setSelectedDomain(
                remaining.length === 0
                  ? null
                  : remaining[Math.min(currentIndex, remaining.length - 1)],
              );
            } else {
              setPendingRemoveDomain(selectedDomain);
            }
            return;
          }
          handleAdd();
          return;
        }
        case 'ArrowDown': {
          if (excludedDomains.length === 0) return;
          e.preventDefault();
          setPendingRemoveDomain(null);
          if (!selectedDomain) {
            setSelectedDomain(excludedDomains[0]);
          } else {
            const currentIndex = excludedDomains.indexOf(selectedDomain);
            if (currentIndex < excludedDomains.length - 1) {
              setSelectedDomain(excludedDomains[currentIndex + 1]);
            }
          }
          return;
        }
        case 'ArrowUp': {
          if (!selectedDomain || excludedDomains.length === 0) return;
          e.preventDefault();
          setPendingRemoveDomain(null);
          const currentIndex = excludedDomains.indexOf(selectedDomain);
          if (currentIndex <= 0) {
            setSelectedDomain(null);
          } else {
            setSelectedDomain(excludedDomains[currentIndex - 1]);
          }
          return;
        }
        case 'Backspace': {
          if (selectedDomain && inputRef.current?.value === '') {
            e.preventDefault();
            const currentIndex = excludedDomains.indexOf(selectedDomain);
            onRemoveDomain(selectedDomain);
            const remaining = excludedDomains.filter((d) => d !== selectedDomain);
            setSelectedDomain(
              remaining.length === 0
                ? null
                : remaining[Math.min(currentIndex, remaining.length - 1)],
            );
          }
          return;
        }
        case 'Delete': {
          if (selectedDomain) {
            e.preventDefault();
            const currentIndex = excludedDomains.indexOf(selectedDomain);
            onRemoveDomain(selectedDomain);
            const remaining = excludedDomains.filter((d) => d !== selectedDomain);
            setSelectedDomain(
              remaining.length === 0
                ? null
                : remaining[Math.min(currentIndex, remaining.length - 1)],
            );
          }
          return;
        }
        case 'Escape': {
          if (pendingRemoveDomain) {
            e.preventDefault();
            e.stopPropagation();
            setPendingRemoveDomain(null);
            return;
          }
          if (selectedDomain) {
            e.preventDefault();
            e.stopPropagation();
            setSelectedDomain(null);
          }
          return;
        }
        default: {
          if (selectedDomain && e.key.length === 1) {
            setSelectedDomain(null);
            setPendingRemoveDomain(null);
          }
        }
      }
    },
    [selectedDomain, pendingRemoveDomain, excludedDomains, handleAdd, onRemoveDomain],
  );

  const handleInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    setInputValue(e.target.value);
    setError(null);
    setSelectedDomain(null);
    setPendingRemoveDomain(null);
  }, []);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="rounded-lg max-w-md">
        <DialogHeader>
          <DialogTitle>{t('manageExcludedDomains')}</DialogTitle>
          <DialogDescription>{t('excludedDomainsDescription')}</DialogDescription>
        </DialogHeader>

        <div className="min-w-0 space-y-4">
          <div className="space-y-2">
            <div className="flex gap-2 items-center">
              <input
                ref={inputRef}
                aria-activedescendant={selectedItemId}
                aria-controls={excludedDomains.length > 0 ? 'excluded-domains-list' : undefined}
                aria-expanded={excludedDomains.length > 0}
                className="text-sm px-3 border border-input rounded-md bg-transparent flex h-9 w-full shadow-sm transition-colors placeholder:text-muted-foreground focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed focus:ring-2 focus:ring-ring"
                placeholder={t('addDomainPlaceholder')}
                role="combobox"
                type="text"
                value={inputValue}
                onChange={handleInputChange}
                onKeyDown={handleInputKeyDown}
              />
              <Button
                className="shrink-0"
                disabled={!inputValue.trim() || (preview?.isDuplicate ?? false)}
                size="sm"
                tabIndex={-1}
                variant="outline"
                onClick={handleAdd}
              >
                <IconPlus aria-hidden="true" className="h-4 w-4" />
                <span>{t('addDomain')}</span>
              </Button>
            </div>
            <AnimatePresence mode="wait">
              {error ? (
                <motion.p
                  key="error"
                  animate={{ opacity: 1, y: 0 }}
                  className="text-sm text-destructive"
                  exit={{ opacity: 0, y: -4 }}
                  initial={{ opacity: 0, y: -4 }}
                  transition={getMotionTransition(
                    ANIMATION_DURATIONS.fast,
                    EASING_FUNCTIONS.easeOut,
                  )}
                >
                  {t(error)}
                </motion.p>
              ) : preview ? (
                <motion.div
                  key="preview"
                  animate={{ opacity: 1, y: 0 }}
                  className="text-xs flex gap-1.5 items-center"
                  exit={{ opacity: 0, y: -4 }}
                  initial={{ opacity: 0, y: -4 }}
                  transition={getMotionTransition(
                    ANIMATION_DURATIONS.fast,
                    EASING_FUNCTIONS.easeOut,
                  )}
                >
                  <IconArrowRight
                    aria-hidden="true"
                    className="text-muted-foreground shrink-0 h-3 w-3"
                  />
                  <span
                    className={
                      preview.isDuplicate ? 'text-destructive font-medium' : 'text-muted-foreground'
                    }
                  >
                    {preview.domain}
                  </span>
                  {preview.isDuplicate && (
                    <span className="text-destructive">&mdash; {t('domainAlreadyExcluded')}</span>
                  )}
                </motion.div>
              ) : null}
            </AnimatePresence>
          </div>

          {excludedDomains.length === 0 ? (
            <div className="py-8 text-center flex flex-col items-center justify-center">
              <IconGlobe aria-hidden="true" className="text-muted-foreground/50 mb-3 h-8 w-8" />
              <p className="text-sm text-muted-foreground font-medium">{t('noExcludedDomains')}</p>
              <p className="text-xs text-muted-foreground/70 mt-1">
                {t('noExcludedDomainsDescription')}
              </p>
            </div>
          ) : (
            <div
              className="overscroll-contain max-h-[240px] overflow-y-auto"
              data-testid="scroll-container"
            >
              <div
                aria-label={t('excludedDomainsDescription')}
                className="space-y-1.5"
                id="excluded-domains-list"
                role="listbox"
                tabIndex={-1}
              >
                <AnimatePresence initial={false}>
                  {excludedDomains.map((domain) => {
                    const isSelected = domain === selectedDomain;
                    const isPendingRemove = domain === pendingRemoveDomain;
                    return (
                      <motion.div
                        key={domain}
                        layout
                        animate={{ opacity: 1, height: 'auto' }}
                        aria-selected={isSelected}
                        className={cn(
                          'px-3 py-2 border rounded-md flex gap-2 transition-colors items-center justify-between',
                          isPendingRemove
                            ? 'border-destructive bg-destructive/10'
                            : isSelected
                              ? 'border-ring bg-accent'
                              : 'border-border/50 hover:bg-muted/50',
                        )}
                        data-value={domain}
                        exit={{ opacity: 0, height: 0 }}
                        id={domainToId(domain)}
                        initial={{ opacity: 0, height: 0 }}
                        role="option"
                        transition={getMotionTransition(
                          ANIMATION_DURATIONS.fast,
                          EASING_FUNCTIONS.easeOut,
                        )}
                        onClick={() => {
                          setSelectedDomain(isSelected ? null : domain);
                          setPendingRemoveDomain(null);
                          inputRef.current?.focus();
                        }}
                        onPointerMove={() => {
                          if (!isSelected) {
                            setSelectedDomain(domain);
                            setPendingRemoveDomain(null);
                          }
                        }}
                      >
                        <div className="flex gap-2 min-w-0 items-center">
                          <IconGlobe
                            aria-hidden="true"
                            className={cn(
                              'shrink-0 h-3.5 w-3.5',
                              isPendingRemove ? 'text-destructive' : 'text-muted-foreground',
                            )}
                          />
                          <span
                            className={cn(
                              'text-sm truncate',
                              isPendingRemove && 'text-destructive',
                            )}
                            title={domain}
                          >
                            {domain}
                          </span>
                          {isPendingRemove && (
                            <span className="text-xs text-destructive shrink-0">
                              {t('confirmRemoveDomain')}
                            </span>
                          )}
                        </div>
                        <Button
                          aria-label={t('removeDomainAriaLabel', domain)}
                          className="shrink-0 h-7 w-7"
                          size="icon"
                          tabIndex={-1}
                          variant="ghost"
                          onClick={(e) => {
                            e.stopPropagation();
                            onRemoveDomain(domain);
                          }}
                        >
                          <IconX aria-hidden="true" className="h-3.5 w-3.5" />
                        </Button>
                      </motion.div>
                    );
                  })}
                </AnimatePresence>
              </div>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
