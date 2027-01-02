import { motion, AnimatePresence } from 'motion/react';

import { InstallButtons } from '~/landing/components/install-buttons';
import { LanguageToggle } from '~/landing/components/language-toggle';
import { ThemeToggle } from '~/landing/components/theme-toggle';
import { useTranslation } from '~/landing/lib/i18n';
import { Button } from '~/shared/components/ui/button';
import { ANIMATION_DURATIONS } from '~/shared/lib/animations';
import { cn } from '~/shared/lib/utils';

import IconMenu from '~icons/lucide/menu';
import IconX from '~icons/lucide/x';

interface NavLink {
  label: string;
  href: string;
}

export function Header() {
  const t = useTranslation();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    function onScroll() {
      setScrolled(window.scrollY > 50);
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (mobileOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileOpen]);

  const navLinks: NavLink[] = useMemo(
    () => [
      { label: t.header.features, href: '#features' },
      { label: t.header.useCases, href: '#use-cases' },
    ],
    [t.header.features, t.header.useCases],
  );

  const closeMobile = useCallback(() => setMobileOpen(false), []);

  return (
    <header
      className={cn(
        'w-full transition-all duration-300 left-0 top-0 fixed z-50',
        scrolled ? 'border-b border-border bg-background/80 backdrop-blur-lg' : 'bg-transparent',
      )}
    >
      <div className="mx-auto px-4 flex h-16 max-w-6xl items-center justify-between">
        <button
          className="text-foreground tracking-tight font-bold p-0 rounded-md border-none bg-transparent flex gap-2 cursor-pointer ring-offset-background items-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          type="button"
          onClick={() => window.scrollTo({ top: 0 })}
        >
          <span className="text-lg md:hidden">STS</span>
          <span className="text-base hidden md:inline">Synchronize Tab Scrolling</span>
        </button>

        <nav aria-label="Main navigation" className="gap-6 hidden items-center md:flex">
          {navLinks.map((link) => (
            <a
              key={link.href}
              className="text-sm text-muted-foreground font-medium rounded-md ring-offset-background transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              href={link.href}
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="flex gap-1 items-center">
          <LanguageToggle />
          <ThemeToggle />

          <div className="ml-2 hidden md:block">
            <InstallButtons position="header" variant="compact" />
          </div>

          <Button
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            className="md:hidden"
            size="icon"
            variant="ghost"
            onClick={() => setMobileOpen((prev) => !prev)}
          >
            {mobileOpen ? <IconX className="size-5" /> : <IconMenu className="size-5" />}
          </Button>
        </div>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            animate={{ opacity: 1, height: 'auto' }}
            className="border-b border-border bg-background overflow-hidden md:hidden"
            exit={{ opacity: 0, height: 0 }}
            initial={{ opacity: 0, height: 0 }}
            transition={{ duration: ANIMATION_DURATIONS.normal }}
          >
            <nav aria-label="Mobile navigation" className="px-4 py-4 flex flex-col gap-1">
              {navLinks.map((link) => (
                <a
                  key={link.href}
                  className="text-sm text-muted-foreground font-medium px-3 py-2.5 rounded-md ring-offset-background transition-colors hover:text-foreground focus-visible:outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                  href={link.href}
                  onClick={closeMobile}
                >
                  {link.label}
                </a>
              ))}
              <div className="pb-1 pt-3">
                <InstallButtons position="header" variant="hero" />
              </div>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
