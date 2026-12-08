import AlloyCertificationsAccordion from './AlloyCertificationsAccordion.jsx';
import { CERTIFICATIONS } from '../data/certifications.js';

/**
 * Interactive Certifications section featuring the subtle static paper grid,
 * editorial heading, and the 5-panel horizontal Alloy Accordion gallery.
 */
export default function CertificationsPage() {
  return (
    <main className="route-enter relative min-h-dvh w-full bg-paper text-ink overflow-x-clip flex flex-col pt-[76px] sm:pt-[84px]">
      <div
        aria-hidden="true"
        className="about-grid-full pointer-events-none fixed inset-0 select-none z-0"
      />

      <section
        aria-label="Certifications Gallery"
        className="relative z-10 flex-1 w-full mx-auto max-w-[1360px] px-5 sm:px-8 lg:px-12 pb-8 sm:pb-10 flex flex-col justify-center"
      >
        <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 pb-4 sm:pb-5 border-b border-concrete/80 mb-5 sm:mb-6">
          <h1 className="font-display font-extrabold uppercase tracking-[-0.04em] leading-[0.88] text-[2.25rem] sm:text-[3.1rem] lg:text-[3.65rem] text-ink">
            CERTIFICATIONS
            <span
              aria-hidden="true"
              className="inline-block w-2.5 h-2.5 sm:w-3 sm:h-3 bg-accent ml-1.5 align-baseline"
            />
          </h1>

          <p className="font-mono text-[11px] uppercase tracking-[0.13em] text-muted">
            <span className="hidden lg:inline">
              Hover or select a panel to inspect credential
            </span>
            <span className="lg:hidden">Tap a panel to inspect credential</span>
          </p>
        </header>

        <AlloyCertificationsAccordion items={CERTIFICATIONS} />
      </section>
    </main>
  );
}
