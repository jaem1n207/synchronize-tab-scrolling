import { useTranslation } from '~/landing/lib/i18n';
import { SectionContainer } from '~/landing/components/layout/section-container';

export function ProblemSection() {
  const t = useTranslation();

  return (
    <SectionContainer className="flex flex-col items-center justify-center">
      <div className="mx-auto text-center max-w-3xl">
        <div aria-hidden="true" className="mx-auto mb-8 bg-border h-px w-16" />
        <p className="text-xl text-foreground leading-relaxed font-medium lg:text-3xl md:text-2xl">
          {t.problem.text}
        </p>
      </div>
    </SectionContainer>
  );
}
