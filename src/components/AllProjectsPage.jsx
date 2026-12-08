import { useEffect, useRef, useState } from 'react';
import ProjectDetailsModal from './ProjectDetailsModal.jsx';
import { PROJECTS } from '../data/projects.js';

function IndexArrow({ size = 16 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 20 20"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M4 10h11M10.5 5.5L15 10l-4.5 4.5"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function PreviewSurface({ project, isInitial }) {
  if (project.previewImage) {
    return (
      <img
        src={project.previewImage}
        alt={project.previewAlt || project.title}
        draggable={false}
        loading={isInitial ? 'eager' : 'lazy'}
        style={{ objectPosition: project.imagePosition || '50% 50%' }}
        className="block w-full h-full object-cover select-none"
      />
    );
  }

  return (
    <div className="w-full h-full bg-paper halftone-surface photocopy-grain flex flex-col items-center justify-center p-6 pb-24 text-center">
      <div className="border border-concrete bg-surface/90 px-4 py-2.5 flex flex-col items-center gap-1">
        <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-accent">
          {project.category || (project.featured ? 'Featured' : 'Project')}
        </span>
        <span className="font-mono text-xs uppercase tracking-[0.12em] text-muted">
          Preview screenshot pending
        </span>
      </div>
    </div>
  );
}

/**
 * All Projects Interactive Index (`/projects/all`) adapted from ImageProjectIndex
 * into the byT design system: numbered editorial index on the left with thin
 * dividers and smooth clip-path wipe preview on the right.
 */
export default function AllProjectsPage() {
  const list = PROJECTS;
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [prevIndex, setPrevIndex] = useState(null);
  const [modalProject, setModalProject] = useState(null);
  const clearPrevTimerRef = useRef(null);

  const currentIndex = Math.min(selectedIndex, Math.max(0, list.length - 1));
  const activeProject = list[currentIndex];
  const prevProject = prevIndex !== null ? list[prevIndex] : null;

  useEffect(() => {
    return () => {
      if (clearPrevTimerRef.current) {
        window.clearTimeout(clearPrevTimerRef.current);
      }
    };
  }, []);

  const selectProject = (nextIdx) => {
    if (nextIdx === currentIndex || nextIdx < 0 || nextIdx >= list.length) {
      return;
    }
    setPrevIndex(currentIndex);
    setSelectedIndex(nextIdx);

    if (clearPrevTimerRef.current) {
      window.clearTimeout(clearPrevTimerRef.current);
    }
    clearPrevTimerRef.current = window.setTimeout(() => {
      setPrevIndex(null);
    }, 660);
  };

  const handleRowClick = (idx) => {
    if (idx !== currentIndex) {
      selectProject(idx);
      return;
    }
    setModalProject(list[idx]);
  };

  const totalLabel = String(list.length).padStart(2, '0');
  const activeLabel = String(currentIndex + 1).padStart(2, '0');

  return (
    <div className="route-enter min-h-dvh w-full bg-paper text-ink flex flex-col">
      <main className="flex-1 w-full mx-auto max-w-[1440px] px-5 sm:px-8 pt-[84px] sm:pt-[92px] pb-8 lg:pb-10 flex items-stretch">
        <div className="w-full grid grid-cols-1 md:grid-cols-[minmax(0,44%)_minmax(0,1fr)] lg:grid-cols-[minmax(0,42%)_minmax(0,1fr)] gap-6 lg:gap-10 items-stretch">
          {/* Left Column — Editorial Project Index */}
          <section
            aria-label="All projects list"
            className="flex flex-col min-w-0"
          >
            <div className="flex items-center justify-between gap-3 pb-4 font-mono text-[11px] uppercase tracking-[0.14em] text-muted">
              <span className="text-ink font-medium">ALL PROJECTS</span>
              <span>{totalLabel} / INDEX</span>
            </div>

            <div className="flex-1 flex flex-col">
              {list.map((project, idx) => {
                const isActive = idx === currentIndex;
                const num = String(idx + 1).padStart(2, '0');
                const meta = [
                  project.category || (project.featured ? 'Featured' : 'Project'),
                  project.date || project.year,
                ]
                  .filter(Boolean)
                  .join(' · ');

                return (
                  <button
                    key={project.id}
                    type="button"
                    aria-current={isActive ? 'true' : undefined}
                    aria-label={`Preview ${project.title}`}
                    onMouseEnter={() => selectProject(idx)}
                    onFocus={() => selectProject(idx)}
                    onClick={() => handleRowClick(idx)}
                    className={`group relative flex items-center gap-4 w-full min-h-[76px] sm:min-h-[84px] py-4 text-left bg-transparent border-0 border-t border-concrete last:border-b cursor-pointer transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-accent ${
                      isActive ? 'text-ink' : 'text-muted hover:text-ink'
                    }`}
                  >
                    <span
                      className={`shrink-0 w-7 self-start pt-1.5 font-mono text-[11px] tabular-nums transition-colors duration-200 ${
                        isActive
                          ? 'text-accent font-medium'
                          : 'text-muted group-hover:text-accent'
                      }`}
                    >
                      {num}
                    </span>

                    <span className="flex-1 min-w-0">
                      <span className="block font-display font-semibold text-xl sm:text-2xl lg:text-[1.75rem] leading-[1.08] tracking-[-0.03em] break-words">
                        {project.title}
                      </span>
                      <span className="block font-mono text-[11px] uppercase tracking-[0.1em] text-muted mt-1.5">
                        {meta}
                      </span>
                    </span>

                    <span
                      aria-hidden="true"
                      className={`shrink-0 w-8 h-8 rounded-full border flex items-center justify-center transition-all duration-300 ${
                        isActive
                          ? 'opacity-100 translate-x-0 border-accent text-accent'
                          : 'opacity-0 -translate-x-2 border-ink/40 text-ink group-hover:opacity-100 group-hover:translate-x-0'
                      }`}
                    >
                      <IndexArrow size={15} />
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Right Column — Smooth Clip-Path Project Preview */}
          <section
            aria-label="Selected project preview"
            className="relative overflow-hidden rounded-2xl border border-ink/25 bg-paper min-h-[320px] sm:min-h-[400px] md:min-h-[480px] lg:min-h-[540px]"
          >
            {activeProject && (
              <button
                type="button"
                onClick={() => setModalProject(activeProject)}
                aria-label={`Open ${activeProject.title} details`}
                className="group absolute inset-0 w-full h-full text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-[-3px] focus-visible:outline-accent"
              >
                {/* Previous layer kept underneath during wipe transition */}
                {prevProject && (
                  <div
                    key={`prev-${prevProject.id}`}
                    aria-hidden="true"
                    className="absolute inset-0 z-0"
                  >
                    <PreviewSurface project={prevProject} isInitial={false} />
                  </div>
                )}

                {/* Active layer wiping cleanly from right to left */}
                <div
                  key={`active-${activeProject.id}`}
                  className="ipi-reveal absolute inset-0 z-10"
                >
                  <PreviewSurface
                    project={activeProject}
                    isInitial={currentIndex === 0}
                  />
                </div>

                {/* Subtle bottom dark scrim for crisp title contrast */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 z-20"
                  style={{
                    background:
                      'linear-gradient(180deg, transparent 42%, rgba(23, 23, 23, 0.76) 100%)',
                  }}
                />

                {/* Bottom overlay: project number, title, and circular arrow */}
                <div className="absolute inset-x-0 bottom-0 z-30 p-5 sm:p-7 lg:p-8 flex items-end justify-between gap-4">
                  <div className="min-w-0 max-w-[82%]">
                    <span className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.14em] text-paper/90">
                      <span
                        aria-hidden="true"
                        className="w-1.5 h-1.5 bg-accent inline-block"
                      />
                      <span>
                        PROJECT {activeLabel} / {totalLabel}
                      </span>
                    </span>
                    <h1 className="font-display font-semibold text-2xl sm:text-3xl lg:text-[2.25rem] text-surface tracking-tight leading-tight mt-1.5 truncate">
                      {activeProject.title}
                    </h1>
                  </div>

                  <span
                    aria-hidden="true"
                    className="shrink-0 w-11 h-11 rounded-full bg-surface text-ink border border-ink flex items-center justify-center transition-all duration-300 group-hover:-rotate-45 group-hover:bg-accent group-hover:text-surface group-hover:border-accent group-active:scale-95"
                  >
                    <IndexArrow size={18} />
                  </span>
                </div>
              </button>
            )}
          </section>
        </div>
      </main>

      <ProjectDetailsModal
        project={modalProject}
        onClose={() => setModalProject(null)}
      />
    </div>
  );
}
