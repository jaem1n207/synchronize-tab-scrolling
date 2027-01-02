import { motion } from 'motion/react';

import { DEMO_VIDEO_URL, GITHUB_REPO_URL, SUPPORT_EMAIL } from '~/landing/lib/constants';
import { useTranslation } from '~/landing/lib/i18n';

import IconExternalLink from '~icons/lucide/external-link';

const BUG_REPORT_URL = `${GITHUB_REPO_URL}/issues/new?title=Bug%20Report&labels=bug&assignees=jaem1n207`;

export function Footer() {
  const t = useTranslation();

  return (
    <motion.footer
      className="border-t border-border bg-muted"
      initial={{ opacity: 0 }}
      transition={{ duration: 0.5 }}
      viewport={{ once: true, margin: '-40px' }}
      whileInView={{ opacity: 1 }}
    >
      <div className="mx-auto px-4 py-12 gap-10 grid max-w-6xl md:py-16 md:gap-8 md:grid-cols-3">
        <div className="space-y-2">
          <h3 className="text-base text-foreground font-bold">Synchronize Tab Scrolling</h3>
          <p className="text-sm text-muted-foreground leading-relaxed">{t.footer.tagline}</p>
        </div>

        <div className="space-y-3">
          <h4 className="text-sm text-foreground font-semibold">{t.footer.links}</h4>
          <ul className="space-y-2">
            <li>
              <ExternalLink data-umami-event="footer-github" href={GITHUB_REPO_URL}>
                {t.footer.github}
              </ExternalLink>
            </li>
            <li>
              <ExternalLink data-umami-event="footer-demo" href={DEMO_VIDEO_URL}>
                Demo
              </ExternalLink>
            </li>
          </ul>
        </div>

        <div className="space-y-3">
          <h4 className="text-sm text-foreground font-semibold">{t.footer.support}</h4>
          <ul className="space-y-2">
            <li>
              <ExternalLink data-umami-event="footer-bug-report" href={BUG_REPORT_URL}>
                {t.footer.reportBug}
              </ExternalLink>
            </li>
            <li>
              <ExternalLink data-umami-event="footer-email" href={`mailto:${SUPPORT_EMAIL}`}>
                {t.footer.email}
              </ExternalLink>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-border">
        <div className="text-xs text-muted-foreground mx-auto px-4 py-5 flex flex-col gap-2 max-w-6xl items-center justify-between sm:flex-row">
          <span>{t.footer.license}</span>
          <span>
            {t.footer.madeBy}{' '}
            <a
              className="text-foreground font-medium rounded-sm underline-offset-4 ring-offset-background focus-visible:outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              data-umami-event="footer-author"
              href="https://github.com/jaem1n207"
              rel="noopener noreferrer"
              target="_blank"
            >
              jaem1n207
            </a>
          </span>
        </div>
      </div>
    </motion.footer>
  );
}

function ExternalLink({ href, children, ...rest }: React.AnchorHTMLAttributes<HTMLAnchorElement>) {
  return (
    <a
      className="group text-sm text-muted-foreground rounded-sm inline-flex gap-1 ring-offset-background transition-colors items-center hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
      href={href}
      rel="noopener noreferrer"
      target="_blank"
      {...rest}
    >
      {children}
      <IconExternalLink className="opacity-0 size-3 transition-opacity group-hover:opacity-100" />
    </a>
  );
}
