import { InstallButtons } from '~/landing/components/install-buttons';
import { SectionContainer } from '~/landing/components/layout/section-container';
import { useTranslation } from '~/landing/lib/i18n';

export function CtaSection() {
  const t = useTranslation();

  return (
    <SectionContainer className="relative overflow-hidden">
      <div
        aria-hidden="true"
        className="bg-[radial-gradient(ellipse_at_center,hsl(var(--primary)/0.05)_0%,transparent_70%)] pointer-events-none inset-0 absolute"
      />

      <div className="text-center relative">
        <h2 className="text-3xl text-foreground font-bold mb-4 md:text-4xl">{t.cta.title}</h2>
        <p className="text-lg text-muted-foreground mb-8">{t.cta.subtitle}</p>
        <InstallButtons position="cta" variant="hero" />
      </div>
    </SectionContainer>
  );
}
