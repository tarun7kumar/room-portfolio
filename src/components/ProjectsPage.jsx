import { useRef } from 'react';
import ScrollProjectShowcase from './ScrollProjectShowcase.jsx';
import { FEATURED_PROJECTS } from '../data/projects.js';

/**
 * Projects section featuring a 3-column editorial desktop layout:
 * Column 1 stays stationary with bold heading, photocopy grain, and prominent halftone
 * keyboard artwork; Columns 2 & 3 drive the pinned single-card scroll presentation.
 */
export default function ProjectsPage({ onViewAll }) {
  const showcaseScrollRef = useRef(null);

  const handleViewAllClick = (e) => {
    if (!onViewAll) return;
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
      return;
    }
    e.preventDefault();
    onViewAll();
  };

  return (
    <div className="route-enter min-h-dvh md:h-dvh md:overflow-hidden w-full bg-paper text-ink flex flex-col pt-[72px]">
      {/* Contextual View All Projects button — top-right aligned on desktop (>=1280px),
          and cleanly placed below the floating navbar on smaller viewports */}
      {onViewAll && (
        <div className="shrink-0 px-5 sm:px-8 pb-2 flex justify-end xl:p-0">
          <a
            href="/projects/all"
            onClick={handleViewAllClick}
            className="xl:fixed xl:top-[19px] xl:right-[max(2rem,calc((100vw-1440px)/2+2rem))] xl:z-40 inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-[0.08em] text-ink border border-ink/50 bg-paper px-3.5 py-2 hover:border-accent hover:text-accent transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            <span>VIEW ALL PROJECTS</span>
            <span aria-hidden="true" className="text-accent">
              →
            </span>
          </a>
        </div>
      )}

      <main className="flex-1 min-h-0 w-full mx-auto max-w-[1440px] border-t border-concrete grid grid-cols-1 md:grid-cols-[290px_1fr] lg:grid-cols-3">
        {/* Column 1 — Stationary Projects Introduction */}
        <aside className="relative lg:col-span-1 md:h-full md:overflow-hidden bg-paper photocopy-grain border-b-2 border-ink md:border-b-0 md:border-r-2 px-6 sm:px-8 lg:px-10 pt-5 sm:pt-7 pb-0 flex flex-col justify-between">
          {/* Subtle top-right halftone dot accent */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-0 right-0 w-40 h-40 halftone-corner opacity-60"
          />

          <div className="relative z-10 flex-1 flex items-center py-6 md:py-4">
            <h1 className="font-display font-extrabold uppercase tracking-[-0.045em] leading-[0.82] text-[3.75rem] sm:text-[4.4rem] md:text-[3.35rem] lg:text-[4.9rem] xl:text-[5.65rem] text-ink whitespace-nowrap">
              PROJECTS
              <span
                aria-hidden="true"
                className="inline-block w-3.5 h-3.5 xl:w-4 xl:h-4 bg-accent ml-1.5 align-baseline"
              />
            </h1>
          </div>

          <div className="relative z-10 flex items-end justify-center pt-2">
            <img
              src="/images/projects-keyboard.webp"
              width={871}
              height={909}
              alt="Monochrome halftone illustration of hands typing on a laptop keyboard"
              decoding="async"
              draggable={false}
              className="block w-full max-w-[310px] md:max-w-[260px] lg:max-w-none lg:w-[98%] max-h-[42dvh] md:max-h-[48dvh] lg:max-h-[58dvh] object-contain object-bottom select-none"
            />
          </div>
        </aside>

        {/* Columns 2 & 3 — Independently Scrollable Single-Card Project Showcase */}
        <section
          ref={showcaseScrollRef}
          data-scroll-lock-target="true"
          aria-label="Project showcase"
          className="lg:col-span-2 md:h-full md:overflow-y-auto"
        >
          <ScrollProjectShowcase
            projects={FEATURED_PROJECTS}
            scrollContainerRef={showcaseScrollRef}
          />
        </section>
      </main>
    </div>
  );
}
