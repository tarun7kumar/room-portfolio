import { useState } from 'react';
import ProjectDetailsModal, {
  ArrowUpRightIcon,
  GitHubIcon,
  PlayOutlineIcon,
  WindowDots,
} from './ProjectDetailsModal.jsx';

function FolderIcon() {
  return (
    <svg
      width="17"
      height="17"
      viewBox="0 0 24 24"
      fill="#FFFFFF"
      stroke="currentColor"
      strokeWidth="2.1"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="ink-detail shrink-0"
    >
      <path d="M3.2 6.8C3.1 5.6 4 4.9 5.2 5L9.4 5.1L11.2 7.2L18.8 7.3C19.9 7.3 20.7 8.1 20.7 9.2L20.5 17.4C20.5 18.5 19.7 19.3 18.6 19.3L5.2 19.2C4.1 19.2 3.3 18.4 3.3 17.3Z" />
    </svg>
  );
}

function ExpandIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.1"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="ink-detail"
    >
      <path d="M14.5 3.8L20.4 3.6L20.1 9.4" />
      <path d="M9.5 20.2L3.6 20.4L3.9 14.6" />
      <path d="M20.1 3.9L13.9 10.1" />
      <path d="M3.9 20.1L10.1 13.9" />
    </svg>
  );
}

/**
 * Universal retro-window project card driven entirely by a project data object.
 * Structural outlines stay continuous and crisp, while icons, small arrows,
 * buttons, and background chrome carry subtle vintage ink-print character.
 */
export default function ProjectCard({ project }) {
  const [isExpanded, setIsExpanded] = useState(false);
  const {
    title,
    tagline,
    description,
    technologies = [],
    previewImage,
    previewAlt,
    liveDemoUrl,
    githubUrl,
  } = project;

  const hasLinks = Boolean(liveDemoUrl || githubUrl);

  return (
    <>
      <article className="ink-card-frame border-2 border-ink bg-surface shadow-[4px_4px_0px_#171717] overflow-hidden">
        {/* A. Retro Window Header */}
        <header className="h-11 sm:h-12 px-4 border-b-2 border-ink bg-paper/75 photocopy-grain grid grid-cols-[1fr_auto_1fr] items-center gap-2">
          <div className="flex items-center">
            <WindowDots />
          </div>

          <div className="flex items-center justify-center min-w-0">
            <h2 className="font-display font-semibold text-base sm:text-lg text-ink truncate">
              {title}
            </h2>
          </div>

          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => setIsExpanded(true)}
              aria-label={`View full details for ${title}`}
              title={`View ${title} details`}
              className="p-1 text-ink hover:text-accent transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              <ExpandIcon />
            </button>
          </div>
        </header>

        {/* B & C. Window Body: Sidebar + Main Content */}
        <div className="grid grid-cols-1 md:grid-cols-[205px_1fr] lg:grid-cols-[220px_1fr]">
          {/* Left Sidebar: Active Overview + Naturally Wrapping Tech Pills */}
          <aside className="p-4 sm:p-5 bg-paper/55 photocopy-grain border-b-2 md:border-b-0 md:border-r-2 border-ink flex flex-col gap-3.5">
            <div className="w-full inline-flex items-center justify-between gap-2 rounded-lg border-[1.75px] border-ink bg-accent text-ink px-3 py-2 shadow-[2px_2px_0px_#171717]">
              <span className="inline-flex items-center gap-2 font-sans text-xs sm:text-sm font-medium text-ink">
                <FolderIcon />
                <span>Overview</span>
              </span>
              <svg
                width="9"
                height="10"
                viewBox="0 0 10 12"
                fill="currentColor"
                aria-hidden="true"
                className="text-ink ink-detail shrink-0"
              >
                <path d="M1.6 1.4L8.6 6L1.6 10.6Z" />
              </svg>
            </div>

            {technologies.length > 0 && (
              <ul
                aria-label={`${title} technologies`}
                className="flex flex-wrap items-start gap-2"
              >
                {technologies.map((tech) => (
                  <li
                    key={tech}
                    className="ink-pill inline-flex items-center border-[1.5px] border-ink bg-surface px-3 py-1 font-mono text-[11px] sm:text-xs text-ink leading-tight"
                  >
                    {tech}
                  </li>
                ))}
              </ul>
            )}
          </aside>

          {/* Main Content Area: Tagline, Description + Printed-Paper Framed Preview */}
          <div className="p-4 sm:p-6 bg-surface flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              {tagline && (
                <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-accent">
                  {tagline}
                </p>
              )}
              <p className="font-sans text-sm sm:text-[15px] text-ink leading-relaxed">
                {description}
              </p>
            </div>

            <div className="p-1.5 rounded-xl border-[1.75px] border-ink bg-paper/70 photocopy-grain">
              <div className="w-full aspect-[16/10] rounded-lg overflow-hidden bg-paper border border-ink/20">
                {previewImage ? (
                  <img
                    src={previewImage}
                    alt={previewAlt || `${title} preview`}
                    loading="lazy"
                    style={{
                      transform:
                        'translate3d(0, var(--preview-parallax-y, 0px), 0) scale(1.04)',
                    }}
                    className="block w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full halftone-surface flex flex-col items-center justify-center p-6 text-center">
                    <span className="font-mono text-xs uppercase tracking-widest text-muted bg-paper/95 border border-ink/30 px-3 py-1.5">
                      Preview screenshot pending — {title}
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* D. Bottom Action Bar */}
        {hasLinks && (
          <footer className="border-t-2 border-ink px-4 sm:px-6 py-2.5 bg-paper/65 photocopy-grain flex items-center justify-end gap-5 min-h-[42px]">
            <div className="flex items-center gap-5 border-l-[1.5px] border-ink/45 pl-5">
              {liveDemoUrl && (
                <a
                  href={liveDemoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 font-sans text-xs sm:text-sm font-medium text-ink hover:text-accent transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                >
                  <PlayOutlineIcon />
                  <span>Live Demo</span>
                  <ArrowUpRightIcon />
                </a>
              )}
              {githubUrl && (
                <a
                  href={githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 font-sans text-xs sm:text-sm font-medium text-ink hover:text-accent transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                >
                  <GitHubIcon />
                  <span>GitHub</span>
                </a>
              )}
            </div>
          </footer>
        )}
      </article>

      <ProjectDetailsModal
        project={isExpanded ? project : null}
        onClose={() => setIsExpanded(false)}
      />
    </>
  );
}
