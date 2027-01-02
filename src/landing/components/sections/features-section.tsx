import type { ComponentType, SVGProps } from 'react';

import { motion } from 'motion/react';

import { SectionContainer } from '~/landing/components/layout/section-container';
import { useModifierKey } from '~/landing/hooks/use-platform';
import { useTranslation } from '~/landing/lib/i18n';
import { ANIMATION_DURATIONS, EASING_FUNCTIONS } from '~/shared/lib/animations';

import IconArrowUpDown from '~icons/lucide/arrow-up-down';
import IconLink from '~icons/lucide/link';
import IconShieldOff from '~icons/lucide/shield-off';
import IconSlidersHorizontal from '~icons/lucide/sliders-horizontal';
import IconSparkles from '~icons/lucide/sparkles';
import IconWifi from '~icons/lucide/wifi';

const FEATURE_ICONS: ComponentType<SVGProps<SVGSVGElement>>[] = [
  IconArrowUpDown,
  IconSlidersHorizontal,
  IconSparkles,
  IconLink,
  IconShieldOff,
  IconWifi,
];

export function FeaturesSection() {
  const t = useTranslation();
  const modifier = useModifierKey();

  return (
    <SectionContainer id="features">
      <h2 className="text-2xl text-foreground font-bold mb-12 text-center md:text-3xl">
        {t.features.title}
      </h2>

      <div className="gap-6 grid grid-cols-1 lg:grid-cols-3 sm:grid-cols-2">
        {t.features.items.map((feature, i) => {
          const Icon = FEATURE_ICONS[i];
          const description = feature.description.replace('{modifier}', modifier.name);
          return (
            <motion.div
              key={feature.title}
              className="p-6 border border-border rounded-xl bg-card transition-all hover:border-primary/30 hover:shadow-md"
              initial={{ opacity: 0, y: 16 }}
              transition={{
                duration: ANIMATION_DURATIONS.slow,
                ease: EASING_FUNCTIONS.easeOut,
                delay: i * 0.08,
              }}
              viewport={{ once: true, margin: '-40px' }}
              whileInView={{ opacity: 1, y: 0 }}
            >
              <Icon className="text-primary mb-3 size-8" />
              <h3 className="text-base text-card-foreground font-semibold mb-1">{feature.title}</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">{description}</p>
            </motion.div>
          );
        })}
      </div>
    </SectionContainer>
  );
}
