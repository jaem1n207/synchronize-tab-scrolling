import type { ComponentType, SVGProps } from 'react';

import { motion } from 'motion/react';

import { SectionContainer } from '~/landing/components/layout/section-container';
import { useTranslation } from '~/landing/lib/i18n';
import { ANIMATION_DURATIONS, EASING_FUNCTIONS } from '~/shared/lib/animations';
import { cn } from '~/shared/lib/utils';

import IconDownload from '~icons/lucide/download';
import IconMousePointerClick from '~icons/lucide/mouse-pointer-click';
import IconScroll from '~icons/lucide/scroll';

interface StepConfig {
  icon: ComponentType<SVGProps<SVGSVGElement>>;
}

const STEP_ICONS: [StepConfig, StepConfig, StepConfig] = [
  { icon: IconDownload },
  { icon: IconMousePointerClick },
  { icon: IconScroll },
];

export function HowItWorksSection() {
  const t = useTranslation();

  return (
    <SectionContainer id="how-it-works">
      <h2 className="text-2xl text-foreground font-bold mb-12 text-center md:text-3xl">
        {t.howItWorks.title}
      </h2>

      <div className="gap-8 grid grid-cols-1 md:grid-cols-3">
        {t.howItWorks.steps.map((step, i) => {
          const { icon: Icon } = STEP_ICONS[i];
          return (
            <motion.div
              key={step.title}
              className="text-center relative"
              initial={{ opacity: 0, y: 20 }}
              transition={{
                duration: ANIMATION_DURATIONS.slow,
                ease: EASING_FUNCTIONS.easeOut,
                delay: i * 0.1,
              }}
              viewport={{ once: true, margin: '-60px' }}
              whileInView={{ opacity: 1, y: 0 }}
            >
              <span
                aria-hidden="true"
                className="text-5xl text-muted-foreground/30 font-bold pointer-events-none select-none left-1/2 absolute -translate-x-1/2 -top-2"
              >
                {String(i + 1).padStart(2, '0')}
              </span>
              <div className="pt-10 relative">
                <Icon className="text-primary mx-auto mb-3 size-8" />
                <h3 className="text-lg text-foreground font-semibold mb-2">{step.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{step.description}</p>
              </div>

              {i < 2 && (
                <div
                  aria-hidden="true"
                  className={cn(
                    'text-muted-foreground/30 hidden translate-x-1/2 right-0 top-1/2 absolute md:block -translate-y-1/2',
                  )}
                >
                  <svg
                    fill="none"
                    height="24"
                    role="img"
                    stroke="currentColor"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    viewBox="0 0 24 24"
                    width="24"
                  >
                    <title>Next step</title>
                    <path d="M5 12h14" />
                    <path d="m12 5 7 7-7 7" />
                  </svg>
                </div>
              )}
            </motion.div>
          );
        })}
      </div>
    </SectionContainer>
  );
}
