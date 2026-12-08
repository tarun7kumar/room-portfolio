/**
 * Minimal full-viewport placeholder page for each portfolio destination.
 * Final section-specific editorial layouts will be built in subsequent stages.
 */
export default function SectionPlaceholder({ section }) {
  return (
    <main className="route-enter min-h-dvh w-full bg-paper text-ink flex flex-col">
      <section className="flex-1 mx-auto w-full max-w-5xl px-5 sm:px-8 pt-24 sm:pt-28 pb-12 flex items-center">
        <div className="w-full bg-surface border border-concrete p-8 sm:p-12">
          <p className="font-mono text-xs uppercase tracking-[0.16em] text-accent mb-3">
            {section.objectName}
          </p>
          <h1 className="font-display text-3xl sm:text-5xl font-semibold tracking-tight text-ink mb-4">
            {section.label}
          </h1>
          <div className="h-px w-16 bg-concrete mb-6" />
          <p className="font-sans text-base sm:text-lg text-muted max-w-xl leading-relaxed">
            Placeholder view for <span className="text-ink">{section.label}</span>.
            The dedicated section layout will be designed and implemented in a
            later stage.
          </p>
        </div>
      </section>
    </main>
  );
}
