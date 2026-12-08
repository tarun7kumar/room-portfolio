import SkillsWall from './SkillsWall.jsx';

/**
 * Interactive Skills section featuring the subtle static paper grid background,
 * editorial heading, and the 5-category interactive SkillsWall.
 */
export default function SkillsPage() {
  return (
    <main className="route-enter relative min-h-dvh w-full bg-paper text-ink overflow-x-clip flex flex-col pt-[76px] sm:pt-[84px]">
      {/* Subtle static square paper grid across the section */}
      <div
        aria-hidden="true"
        className="about-grid-full pointer-events-none fixed inset-0 select-none z-0"
      />

      <section
        aria-label="Technical Skills"
        className="relative z-10 flex-1 w-full mx-auto max-w-[1360px] px-5 sm:px-8 lg:px-12 pb-6 sm:pb-8 flex flex-col"
      >
        <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 pb-4 sm:pb-6 border-b border-concrete/80 mb-5 sm:mb-6">
          <h1 className="font-display font-extrabold uppercase tracking-[-0.04em] leading-[0.88] text-[2.6rem] sm:text-[3.3rem] lg:text-[3.85rem] text-ink">
            SKILLS
            <span
              aria-hidden="true"
              className="inline-block w-2.5 h-2.5 sm:w-3 sm:h-3 bg-accent ml-1.5 align-baseline"
            />
          </h1>

          <p className="font-mono text-[11px] uppercase tracking-[0.13em] text-muted">
            <span className="hidden md:inline">
              Hover a category to float its skills
            </span>
            <span className="md:hidden">Tap a category to reveal skills</span>
          </p>
        </header>

        <div className="flex-1 flex flex-col justify-between">
          <SkillsWall />
        </div>
      </section>
    </main>
  );
}
