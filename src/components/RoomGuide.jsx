import LiquidMorphButton from './LiquidMorphButton.jsx';

const GUIDE_ENTRIES = [
  { id: 'projects', section: 'Projects', object: 'Laptop' },
  { id: 'skills', section: 'Skills', object: 'Circuit board' },
  { id: 'about', section: 'About Me', object: 'Bed / sleeping character' },
  { id: 'certifications', section: 'Certifications', object: 'Certificates' },
  {
    id: 'education-experience',
    section: 'Education & Experience',
    object: 'Notebook',
  },
  { id: 'contact', section: 'Connect', object: 'Phone' },
  { id: 'music', section: 'Music', object: 'iPod' },
];

function GridIcon({ className = 'w-3.5 h-3.5' }) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      aria-hidden="true"
      className={className}
    >
      <rect x="2" y="2" width="4.5" height="4.5" rx="0.8" />
      <rect x="9.5" y="2" width="4.5" height="4.5" rx="0.8" />
      <rect x="2" y="9.5" width="4.5" height="4.5" rx="0.8" />
      <rect x="9.5" y="9.5" width="4.5" height="4.5" rx="0.8" />
    </svg>
  );
}

function MinusIcon({ className = 'w-3 h-3' }) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      aria-hidden="true"
      className={className}
    >
      <path d="M3.5 8h9" />
    </svg>
  );
}

/**
 * Editorial floating Room Guide listing all 7 interactive bedroom objects.
 * Synchronizes hover/focus state bidirectionally with RoomHotspots and
 * marks previously explored sections subtly without gamification.
 */
export default function RoomGuide({
  activeId,
  visitedList = [],
  isOpen,
  onToggleOpen,
  onActivate,
  onDeactivate,
  onSelect,
  showHint = false,
  hintFading = false,
  hintText = 'HOVER TO EXPLORE',
  variant = 'floating',
}) {
  const visitedSet = new Set(visitedList);
  const isPortraitInline = variant === 'portrait';

  if (!isPortraitInline && !isOpen) {
    return (
      <div className="fixed bottom-4 left-4 z-30">
        <LiquidMorphButton
          onClick={() => onToggleOpen(true)}
          aria-expanded={false}
          aria-label="Open Room Guide"
          padding="8px 14px"
          radius="999px"
          border="1px solid rgba(23, 23, 23, 0.25)"
          backgroundColor="#F5F3EE"
          textColor="#171717"
          blobColor="#D95B35"
          hoverTextColor="#FFFFFF"
          blobSize={20}
          blobSpacing={32}
          blobBottomOffset={22}
          blobRise={155}
          blobScale={3.2}
          hoverDelayStep={50}
          transitionDuration={500}
          blobTransitionDuration={700}
          className="group backdrop-blur-[4px]"
          font={{
            fontFamily: 'var(--font-mono)',
            fontSize: '10.5px',
            fontWeight: 500,
            letterSpacing: '0.12em',
            textTransform: 'uppercase',
          }}
        >
          <GridIcon className="w-3.5 h-3.5 text-accent group-hover:text-white group-focus-visible:text-white transition-colors duration-500" />
          <span>EXPLORE</span>
        </LiquidMorphButton>
      </div>
    );
  }

  const containerClasses = isPortraitInline
    ? 'w-full bg-paper border border-ink/20 rounded-xl overflow-hidden'
    : 'fixed bottom-4 left-4 z-30 w-[252px] sm:w-[272px] max-w-[calc(100vw-2rem)] max-h-[calc(100dvh-2rem)] flex flex-col bg-paper/95 backdrop-blur-[4px] border border-ink/20 rounded-xl overflow-hidden';

  return (
    <aside aria-label="Room Guide" className={containerClasses}>
      <div className="shrink-0 px-3.5 py-2.5 border-b border-ink/12 flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <GridIcon className="w-3.5 h-3.5 text-accent shrink-0" />
            <span className="font-mono text-[10px] font-medium uppercase tracking-[0.13em] text-ink truncate">
              ROOM GUIDE
            </span>
          </div>
          {showHint && (
            <p
              aria-live="polite"
              className={`room-hint-fade mt-1 pl-[22px] font-mono text-[8.5px] uppercase tracking-[0.11em] text-muted leading-none transition-opacity duration-700 ease-out ${
                hintFading ? 'opacity-0' : 'opacity-100'
              }`}
            >
              {hintText}
            </p>
          )}
        </div>

        {!isPortraitInline && (
          <button
            type="button"
            onClick={() => onToggleOpen(false)}
            aria-expanded={true}
            aria-label="Collapse Room Guide"
            className="w-6 h-6 rounded-md flex items-center justify-center text-muted hover:text-ink hover:bg-ink/5 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-accent"
          >
            <MinusIcon className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      <ul
        className={`${
          isPortraitInline ? '' : 'overflow-y-auto ipod-menu-scroll'
        } divide-y divide-ink/8`}
      >
        {GUIDE_ENTRIES.map((entry) => {
          const isActive = activeId === entry.id;
          const isVisited = visitedSet.has(entry.id);

          return (
            <li key={entry.id}>
              <a
                href={`/${entry.id}`}
                onPointerEnter={(e) => {
                  if (e.pointerType !== 'touch') onActivate?.(entry.id);
                }}
                onPointerLeave={(e) => {
                  if (e.pointerType !== 'touch') onDeactivate?.(entry.id);
                }}
                onFocus={() => onActivate?.(entry.id)}
                onBlur={() => onDeactivate?.(entry.id)}
                onClick={(e) => {
                  if (
                    e.metaKey ||
                    e.ctrlKey ||
                    e.shiftKey ||
                    e.altKey ||
                    e.button !== 0
                  ) {
                    return;
                  }
                  e.preventDefault();
                  onSelect?.(`/${entry.id}`);
                }}
                className={`flex items-center justify-between gap-3 px-3.5 py-2.5 transition-colors focus-visible:outline-none focus-visible:bg-accent/10 ${
                  isActive ? 'bg-accent/10' : 'hover:bg-ink/[0.03]'
                }`}
              >
                <span className="flex items-center gap-2 min-w-0">
                  <span
                    aria-hidden="true"
                    className={`w-1.5 h-1.5 rounded-full shrink-0 transition-colors ${
                      isActive
                        ? 'bg-accent'
                        : isVisited
                          ? 'bg-ink/45'
                          : 'border border-ink/35 bg-transparent'
                    }`}
                  />
                  <span
                    className={`font-sans text-[12px] leading-tight truncate transition-colors ${
                      isActive
                        ? 'text-accent font-medium'
                        : isVisited
                          ? 'text-ink/70 font-normal'
                          : 'text-ink font-medium'
                    }`}
                  >
                    {entry.section}
                  </span>
                </span>

                <span
                  className={`font-mono text-[9.5px] leading-tight shrink-0 transition-colors ${
                    isActive ? 'text-accent/85' : 'text-muted'
                  }`}
                >
                  {entry.object}
                </span>
              </a>
            </li>
          );
        })}
      </ul>
    </aside>
  );
}
