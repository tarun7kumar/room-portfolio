import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

export function WindowDots() {
  return (
    <svg
      width="50"
      height="14"
      viewBox="0 0 50 14"
      fill="none"
      aria-hidden="true"
      className="ink-detail shrink-0"
    >
      <path
        d="M7.2 1.7C10.1 1.6 12.5 3.9 12.4 7C12.3 10 10 12.3 6.9 12.3C4 12.3 1.7 10.1 1.7 7C1.7 3.9 4.2 1.8 7.2 1.7Z"
        fill="#171717"
        stroke="#171717"
        strokeWidth="1.5"
      />
      <path
        d="M25 1.9C27.9 1.8 30.1 4.1 30.2 7C30.3 9.9 28 12.2 25.1 12.2C22.1 12.2 19.8 10 19.8 7.1C19.8 4.1 22 2 25 1.9Z"
        fill="#FFFFFF"
        stroke="#171717"
        strokeWidth="1.75"
      />
      <path
        d="M42.8 1.8C45.7 1.9 48.1 4 48.1 7.1C48.1 10 45.7 12.2 42.7 12.2C39.8 12.2 37.6 10 37.6 6.9C37.6 3.9 39.9 1.7 42.8 1.8Z"
        fill="#FFFFFF"
        stroke="#171717"
        strokeWidth="1.75"
      />
    </svg>
  );
}

export function PlayOutlineIcon() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="ink-detail"
    >
      <path d="M6.2 4.4L19.5 12L6.4 19.7Z" />
    </svg>
  );
}

export function ArrowUpRightIcon() {
  return (
    <svg
      width="12"
      height="12"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="ink-detail"
    >
      <path d="M4.5 11.5L11.7 4.3" />
      <path d="M5.6 4.3H11.7V10.4" />
    </svg>
  );
}

export function GitHubIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className="ink-detail"
    >
      <path d="M12 1.5C6.2 1.5 1.5 6.2 1.5 12c0 4.65 3.01 8.59 7.19 9.98.53.1.72-.23.72-.51v-1.8c-2.92.64-3.54-1.41-3.54-1.41-.48-1.22-1.17-1.54-1.17-1.54-.95-.65.07-.64.07-.64 1.06.07 1.61 1.09 1.61 1.09.94 1.61 2.46 1.15 3.06.88.1-.68.37-1.15.67-1.41-2.33-.27-4.78-1.17-4.78-5.19 0-1.15.41-2.08 1.09-2.82-.11-.27-.47-1.34.1-2.79 0 0 .89-.28 2.91 1.08a10.1 10.1 0 0 1 5.3 0c2.02-1.36 2.91-1.08 2.91-1.08.57 1.45.21 2.52.1 2.79.68.74 1.09 1.67 1.09 2.82 0 4.03-2.46 4.92-4.8 5.18.38.33.72.97.72 1.96v2.9c0 .28.19.62.73.51A10.51 10.51 0 0 0 22.5 12c0-5.8-4.7-10.5-10.5-10.5z" />
    </svg>
  );
}

/**
 * Full-screen portaled retro-window Project Details modal.
 * Renders onto `document.body` so it always layers cleanly above transformed
 * slide stages, floating navbars, and progress indicators, while locking all
 * background scrolling and preserving exact scroll positions on close.
 */
export default function ProjectDetailsModal({ project, onClose }) {
  const [renderedProject, setRenderedProject] = useState(project);
  const [isVisible, setIsVisible] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  const closeButtonRef = useRef(null);
  const previousFocusRef = useRef(null);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const onChange = () => setReducedMotion(mq.matches);
    mq.addEventListener?.('change', onChange);
    return () => mq.removeEventListener?.('change', onChange);
  }, []);

  // Coordinate smooth open/close transitions around mount & unmount
  useEffect(() => {
    if (project) {
      setRenderedProject(project);
      if (reducedMotion) {
        setIsVisible(true);
        return;
      }
      setIsVisible(false);
      let raf2 = 0;
      const raf1 = window.requestAnimationFrame(() => {
        raf2 = window.requestAnimationFrame(() => {
          setIsVisible(true);
        });
      });
      return () => {
        window.cancelAnimationFrame(raf1);
        if (raf2) window.cancelAnimationFrame(raf2);
      };
    }

    setIsVisible(false);
    if (!renderedProject) return;

    const timer = window.setTimeout(
      () => {
        setRenderedProject(null);
      },
      reducedMotion ? 0 : 210
    );
    return () => window.clearTimeout(timer);
  }, [project, reducedMotion]);

  // Escape key handler
  useEffect(() => {
    if (!project) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [project, onClose]);

  // Lock window & inner showcase scrolling, disable background interaction, and restore cleanly
  useEffect(() => {
    if (!renderedProject) return;

    previousFocusRef.current = document.activeElement;

    const html = document.documentElement;
    const body = document.body;
    const rootEl = document.getElementById('root');

    const prevHtmlOverflow = html.style.overflow;
    const prevBodyOverflow = body.style.overflow;
    const prevBodyPaddingRight = body.style.paddingRight;

    const docScrollbarGap =
      window.innerWidth - document.documentElement.clientWidth;

    html.style.overflow = 'hidden';
    body.style.overflow = 'hidden';
    if (docScrollbarGap > 0) {
      body.style.paddingRight = `${docScrollbarGap}px`;
    }

    const lockTargets = Array.from(
      document.querySelectorAll('[data-scroll-lock-target="true"]')
    ).map((el) => {
      const savedScrollTop = el.scrollTop;
      const savedOverflowY = el.style.overflowY;
      const savedPaddingRight = el.style.paddingRight;
      const savedOverscroll = el.style.overscrollBehavior;
      const gap = el.offsetWidth - el.clientWidth;

      el.style.overflowY = 'hidden';
      el.style.overscrollBehavior = 'none';
      if (gap > 0) {
        el.style.paddingRight = `${gap}px`;
      }

      return {
        el,
        savedScrollTop,
        savedOverflowY,
        savedPaddingRight,
        savedOverscroll,
      };
    });

    if (rootEl) {
      rootEl.setAttribute('inert', '');
      rootEl.setAttribute('aria-hidden', 'true');
    }

    const focusTimer = window.setTimeout(() => {
      closeButtonRef.current?.focus({ preventScroll: true });
    }, 20);

    return () => {
      window.clearTimeout(focusTimer);

      html.style.overflow = prevHtmlOverflow;
      body.style.overflow = prevBodyOverflow;
      body.style.paddingRight = prevBodyPaddingRight;

      for (const item of lockTargets) {
        item.el.style.overflowY = item.savedOverflowY;
        item.el.style.paddingRight = item.savedPaddingRight;
        item.el.style.overscrollBehavior = item.savedOverscroll;
        item.el.scrollTop = item.savedScrollTop;
      }

      if (rootEl) {
        rootEl.removeAttribute('inert');
        rootEl.removeAttribute('aria-hidden');
      }

      if (
        previousFocusRef.current &&
        typeof previousFocusRef.current.focus === 'function'
      ) {
        previousFocusRef.current.focus({ preventScroll: true });
      }
    };
  }, [Boolean(renderedProject)]);

  if (!renderedProject || typeof document === 'undefined') return null;

  const {
    title,
    tagline,
    category,
    role,
    date,
    year,
    awsRegion,
    description,
    technologies = [],
    highlights,
    details,
    previewImage,
    previewAlt,
    liveDemoUrl,
    githubUrl,
  } = renderedProject;

  const displayDate = date || year;
  const highlightList = highlights?.length
    ? highlights
    : details?.highlights || [];
  const hasMetadata = Boolean(category || displayDate || role || awsRegion);
  const hasLinks = Boolean(liveDemoUrl || githubUrl);

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-modal-title"
      onClick={onClose}
      className={`modal-backdrop-motion fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-6 md:p-8 transition-[opacity,backdrop-filter,background-color] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] ${
        isVisible
          ? 'opacity-100 bg-ink/55 backdrop-blur-[6px]'
          : 'opacity-0 bg-ink/0 backdrop-blur-none'
      }`}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={`modal-card-motion ink-card-frame relative z-[101] w-full max-w-[min(920px,calc(100vw-1.5rem))] max-h-[90dvh] border-2 border-ink bg-surface shadow-[6px_6px_0px_#171717] flex flex-col overflow-hidden transition-[opacity,transform] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          isVisible ? 'opacity-100 scale-100' : 'opacity-0 scale-[0.97]'
        }`}
      >
        {/* Pinned Window Header */}
        <div className="shrink-0 h-12 px-4 border-b-2 border-ink bg-paper photocopy-grain grid grid-cols-[1fr_auto_1fr] items-center gap-2">
          <div className="flex items-center">
            <WindowDots />
          </div>

          <div className="flex items-center justify-center min-w-0">
            <h2
              id="project-modal-title"
              className="font-display font-semibold text-base sm:text-lg text-ink truncate"
            >
              {title}
            </h2>
          </div>

          <div className="flex justify-end">
            <button
              ref={closeButtonRef}
              type="button"
              onClick={onClose}
              aria-label={`Close ${title} details`}
              className="inline-flex items-center gap-1.5 font-mono text-xs border-[1.5px] border-ink bg-surface px-2.5 py-1 hover:border-accent hover:text-accent cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              <span aria-hidden="true">×</span>
              <span>Close</span>
            </button>
          </div>
        </div>

        {/* Independently Scrollable Modal Content */}
        <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain p-5 sm:p-8 bg-surface flex flex-col gap-6">
          <div className="p-1.5 rounded-xl border-[1.75px] border-ink bg-paper/70 photocopy-grain">
            <div className="w-full aspect-[16/9] rounded-lg overflow-hidden bg-paper border border-ink/20">
              {previewImage ? (
                <img
                  src={previewImage}
                  alt={previewAlt || `${title} preview`}
                  className="block w-full h-full object-contain bg-paper"
                />
              ) : (
                <div className="w-full h-full halftone-surface flex items-center justify-center p-6 text-center">
                  <span className="font-mono text-xs uppercase tracking-widest text-muted bg-paper/95 border border-ink/30 px-3 py-1.5">
                    Preview screenshot pending — {title}
                  </span>
                </div>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-[220px_1fr] gap-6 pt-1">
            <div className="flex flex-col gap-4 border-b md:border-b-0 md:border-r border-concrete pb-4 md:pb-0 md:pr-6">
              {hasMetadata && (
                <dl className="flex flex-col gap-2.5">
                  {category && (
                    <div>
                      <dt className="font-mono text-[10px] uppercase tracking-wider text-muted">
                        Category
                      </dt>
                      <dd className="font-sans text-sm text-ink font-medium">
                        {category}
                      </dd>
                    </div>
                  )}
                  {role && (
                    <div>
                      <dt className="font-mono text-[10px] uppercase tracking-wider text-muted">
                        Role
                      </dt>
                      <dd className="font-sans text-sm text-ink font-medium">
                        {role}
                      </dd>
                    </div>
                  )}
                  {displayDate && (
                    <div>
                      <dt className="font-mono text-[10px] uppercase tracking-wider text-muted">
                        Date
                      </dt>
                      <dd className="font-mono text-xs text-ink">
                        {displayDate}
                      </dd>
                    </div>
                  )}
                  {awsRegion && (
                    <div>
                      <dt className="font-mono text-[10px] uppercase tracking-wider text-muted">
                        AWS Region
                      </dt>
                      <dd className="font-mono text-xs text-ink">{awsRegion}</dd>
                    </div>
                  )}
                </dl>
              )}

              {technologies.length > 0 && (
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-wider text-muted mb-2">
                    Stack
                  </p>
                  <ul className="flex flex-wrap gap-1.5">
                    {technologies.map((tech) => (
                      <li
                        key={tech}
                        className="ink-pill inline-flex items-center border-[1.5px] border-ink bg-paper px-2.5 py-0.5 font-mono text-[11px] text-ink"
                      >
                        {tech}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            <div className="flex flex-col gap-4">
              <div>
                <h3 className="font-mono text-[11px] uppercase tracking-wider text-accent mb-1">
                  {tagline || 'Project Overview'}
                </h3>
                <p className="font-sans text-sm sm:text-base text-ink leading-relaxed">
                  {details?.overview || description}
                </p>
              </div>

              {highlightList.length > 0 && (
                <div>
                  <h3 className="font-mono text-[11px] uppercase tracking-wider text-muted mb-2">
                    Key Highlights
                  </h3>
                  <ul className="flex flex-col gap-2">
                    {highlightList.map((item) => (
                      <li
                        key={item}
                        className="flex items-start gap-2.5 font-sans text-sm text-ink leading-relaxed"
                      >
                        <span
                          aria-hidden="true"
                          className="mt-2 w-1.5 h-1.5 bg-accent shrink-0"
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Pinned Footer Actions */}
        {hasLinks && (
          <div className="shrink-0 border-t-2 border-ink px-5 py-3 bg-paper/75 photocopy-grain flex items-center justify-end gap-5">
            <div className="flex items-center gap-5">
              {liveDemoUrl && (
                <a
                  href={liveDemoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 font-sans text-xs sm:text-sm font-medium text-ink hover:text-accent transition-colors"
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
                  className="inline-flex items-center gap-1.5 font-sans text-xs sm:text-sm font-medium text-ink hover:text-accent transition-colors"
                >
                  <GitHubIcon />
                  <span>GitHub</span>
                </a>
              )}
            </div>
          </div>
        )}
      </div>
    </div>,
    document.body
  );
}
