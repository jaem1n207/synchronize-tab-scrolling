import { motion } from 'motion/react';
import IconLanguages from '~icons/lucide/languages';
import IconCode2 from '~icons/lucide/code-2';
import IconBookOpen from '~icons/lucide/book-open';
import IconGraduationCap from '~icons/lucide/graduation-cap';

import type { ComponentType, SVGProps } from 'react';

import { useTranslation } from '~/landing/lib/i18n';
import { SectionContainer } from '~/landing/components/layout/section-container';
import { ANIMATION_DURATIONS, EASING_FUNCTIONS } from '~/shared/lib/animations';

const USE_CASE_ICONS: ComponentType<SVGProps<SVGSVGElement>>[] = [
  IconLanguages,
  IconCode2,
  IconBookOpen,
  IconGraduationCap,
];

export function UseCasesSection() {
  const t = useTranslation();

  return (
    <SectionContainer id="use-cases">
      <h2 className="text-2xl text-foreground font-bold mb-12 text-center md:text-3xl">
        {t.useCases.title}
      </h2>

      <div className="mx-auto gap-6 grid grid-cols-1 max-w-3xl sm:grid-cols-2">
        {t.useCases.items.map((useCase, i) => {
          const Icon = USE_CASE_ICONS[i];
          return (
            <motion.div
              key={useCase.role}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-40px' }}
              transition={{
                duration: ANIMATION_DURATIONS.slow,
                ease: EASING_FUNCTIONS.easeOut,
                delay: i * 0.1,
              }}
              className="p-6 border border-border rounded-xl bg-card transition-all hover:border-primary/30 hover:shadow-md"
            >
              <Icon className="text-primary mb-3 size-8" />
              <h3 className="text-lg text-card-foreground font-semibold mb-1">{useCase.role}</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">{useCase.description}</p>
            </motion.div>
          );
        })}
      </div>
    </SectionContainer>
  );
}
