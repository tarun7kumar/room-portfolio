import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import { CERTIFICATIONS } from '../data/certifications.js';
import CertificationCardCover, {
  CARD_SHELL_STYLES,
} from './CertificationCardCover.jsx';

const SPRING_STIFFNESS = 260;
const SPRING_DAMPING = 34;
const PANEL_GAP = 10;
const HORIZONTAL_BREAKPOINT = 900;

function smoothRange(value, start, end) {
  const phase = Math.max(0, Math.min(1, (value - start) / (end - start)));
  return phase * phase * (3 - 2 * phase);
}

function ExternalArrowIcon() {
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
      className="text-accent transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
    >
      <path d="M4.5 11.5L11.7 4.3" />
      <path d="M5.6 4.3H11.7V10.4" />
    </svg>
  );
}

/**
 * Restrained typographic document-style preview used when no scanned/screenshot
 * certificate asset exists in the project. Renders actual `previewImage` if provided later.
 */
function CredentialPreview({ cert }) {
  if (cert.previewImage) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-paper border border-ink/15 p-3">
        <img
          src={cert.previewImage}
          alt={`${cert.fullTitle} certificate`}
          decoding="async"
          draggable={false}
          className="block w-full h-full object-contain"
        />
      </div>
    );
  }

  const descriptor = cert.platform || cert.credentialType || 'Credential';

  return (
    <div
      aria-hidden="true"
      className="relative w-full max-w-[320px] aspect-[4/4.35] bg-paper photocopy-grain border border-ink/18 p-5 lg:p-6 flex flex-col justify-between shadow-[0_8px_22px_-12px_rgba(23,23,23,0.14)] select-none"
    >
      {/* Subtle corner registration ticks */}
      <span className="absolute top-2.5 left-2.5 w-2 h-2 border-t border-l border-ink/25" />
      <span className="absolute top-2.5 right-2.5 w-2 h-2 border-t border-r border-ink/25" />
      <span className="absolute bottom-2.5 left-2.5 w-2 h-2 border-b border-l border-ink/25" />
      <span className="absolute bottom-2.5 right-2.5 w-2 h-2 border-b border-r border-ink/25" />

      <div className="flex items-center justify-between gap-2 pb-3 border-b border-concrete">
        <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-accent font-medium">
          RECORD · {cert.index}
        </span>
        <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-muted">
          {cert.date}
        </span>
      </div>

      <div className="my-auto py-3">
        <span className="inline-block font-mono text-[10px] uppercase tracking-[0.15em] px-2.5 py-1 border border-ink/20 text-ink/75 mb-3.5">
          {cert.monogram}
        </span>
        <p className="font-display font-bold text-[1.0625rem] lg:text-[1.1875rem] leading-[1.2] tracking-[-0.02em] text-ink mb-2">
          {cert.fullTitle}
        </p>
        <p className="font-sans text-[13px] text-muted">{cert.organization}</p>
      </div>

      <div className="flex items-center justify-between gap-2 pt-3 border-t border-concrete">
        <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-muted truncate">
          {descriptor}
        </span>
        <span className="w-2 h-2 rounded-full bg-accent shrink-0" />
      </div>
    </div>
  );
}

/**
 * Shared details panel rendered on the right side (desktop) or inside the accordion body (mobile/tablet).
 */
function CredentialDetails({ cert, open, isCompact = false }) {
  const metaParts = [
    { label: 'Issued By', value: cert.organization },
    { label: 'Completed', value: cert.date },
  ];

  if (cert.credentialType) {
    metaParts.push({ label: 'Credential', value: cert.credentialType });
  } else if (cert.platform) {
    metaParts.push({ label: 'Platform', value: cert.platform });
  }

  if (cert.duration) {
    metaParts.push({ label: 'Duration', value: cert.duration });
  }

  return (
    <div className="flex flex-col justify-center items-start text-left min-w-0">
      <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-accent mb-2">
        {cert.index} · {cert.platform || cert.credentialType || cert.organization}
      </p>

      <h4
        className={`font-display font-bold tracking-[-0.025em] text-ink leading-[1.15] mb-3.5 ${
          isCompact ? 'text-[1.25rem] sm:text-[1.4rem]' : 'text-[1.35rem] lg:text-[1.6rem] xl:text-[1.72rem]'
        }`}
      >
        {cert.fullTitle}
      </h4>

      <dl className="w-full grid grid-cols-2 gap-x-4 gap-y-2 py-3 mb-3.5 border-y border-concrete/85">
        {metaParts.map((entry) => (
          <div key={entry.label} className="min-w-0">
            <dt className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
              {entry.label}
            </dt>
            <dd className="font-sans text-[13px] lg:text-[13.5px] font-medium text-ink truncate">
              {entry.value}
            </dd>
          </div>
        ))}
      </dl>

      <p className="font-sans text-[14px] lg:text-[15px] leading-[1.64] text-ink/85 mb-5">
        {cert.description}
      </p>

      {cert.credentialUrl && (
        <a
          href={cert.credentialUrl}
          target="_blank"
          rel="noopener noreferrer"
          tabIndex={open ? 0 : -1}
          aria-label={`View Certificate for ${cert.fullTitle}`}
          className="group inline-flex items-center gap-2 rounded-full bg-ink text-surface border border-ink px-4.5 py-2 font-mono text-[11px] uppercase tracking-[0.11em] hover:border-accent hover:-translate-y-0.5 transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          <span>View Certificate</span>
          <ExternalArrowIcon />
        </a>
      )}
    </div>
  );
}

/**
 * Interactive Horizontal Certifications Accordion adapted from Framer's AlloyAccordion.
 * Starts with all 5 vertical panels collapsed, expands on hover or click via damped spring physics
 * on desktop, and gracefully stacks into tap-to-expand accordion cards on tablet/mobile.
 */
export default function AlloyCertificationsAccordion({ items = CERTIFICATIONS }) {
  const baseId = `cert-${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  const rootRef = useRef(null);
  const triggerRefs = useRef([]);
  const cardRefs = useRef([]);
  const paneRefs = useRef([]);
  const bodyRefs = useRef([]);
  const markVertRefs = useRef([]);

  // -1 = all panels collapsed initially (as requested)
  const [active, setActive] = useState(-1);
  const [containerWidth, setContainerWidth] = useState(1120);
  const [reducedMotion, setReducedMotion] = useState(false);

  const activeRef = useRef(active);
  activeRef.current = active;

  // Hover-to-open / leave-to-collapse timers + stationary pointer guard
  const hoverTimerRef = useRef(null);
  const closeTimerRef = useRef(null);
  const pendingHoverRef = useRef(-1);
  const hoverPosRef = useRef({ x: 0, y: 0 });
  const lastSwitchRef = useRef({ x: -9999, y: -9999, index: -1, time: 0 });
  const lastInputRef = useRef('mouse');

  const horizontal = containerWidth >= HORIZONTAL_BREAKPOINT;
  const desktopHeight = 520;
  const closedWidth = containerWidth >= 1200 ? 96 : 86;
  const totalGaps = Math.max(0, items.length - 1) * PANEL_GAP;
  const equalClosedWidth = items.length
    ? (containerWidth - totalGaps) / items.length
    : 200;
  const activeWidth = Math.max(
    480,
    containerWidth - Math.max(0, items.length - 1) * closedWidth - totalGaps
  );
  const openContentWidth = Math.max(360, activeWidth - closedWidth);

  // Measure available width via ResizeObserver
  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root) return undefined;

    const measure = () => {
      const nextW = Math.round(root.clientWidth);
      if (nextW > 0) {
        setContainerWidth((prev) => (Math.abs(prev - nextW) > 1 ? nextW : prev));
      }
    };
    measure();

    if (typeof ResizeObserver === 'undefined') return undefined;
    const ro = new ResizeObserver(measure);
    ro.observe(root);
    return () => ro.disconnect();
  }, []);

  // Track prefers-reduced-motion
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return undefined;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const onChange = () => setReducedMotion(mq.matches);
    mq.addEventListener?.('change', onChange);
    return () => mq.removeEventListener?.('change', onChange);
  }, []);

  const cancelHover = useCallback(() => {
    if (hoverTimerRef.current !== null) {
      window.clearTimeout(hoverTimerRef.current);
      hoverTimerRef.current = null;
    }
    pendingHoverRef.current = -1;
  }, []);

  const cancelClose = useCallback(() => {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  }, []);

  useEffect(
    () => () => {
      cancelHover();
      cancelClose();
    },
    [cancelHover, cancelClose]
  );

  const selectPanel = useCallback(
    (nextIndex) => {
      cancelHover();
      cancelClose();
      lastSwitchRef.current =
        nextIndex < 0
          ? { x: -9999, y: -9999, index: -1, time: 0 }
          : { ...hoverPosRef.current, index: -1, time: 0 };
      setActive(nextIndex);
    },
    [cancelHover, cancelClose]
  );

  // Damped spring animation driving horizontal panel widths, aperture opacity, and + / - mark
  const springStateRef = useRef(null);
  if (!springStateRef.current) {
    springStateRef.current = items.map(() => ({
      width: equalClosedWidth,
      vWidth: 0,
      openness: 0,
      vOpen: 0,
      initialized: false,
    }));
  }

  const prevLayoutWidthRef = useRef(containerWidth);
  const prevHorizontalRef = useRef(horizontal);

  useLayoutEffect(() => {
    if (!horizontal) {
      prevHorizontalRef.current = horizontal;
      prevLayoutWidthRef.current = containerWidth;
      return undefined;
    }

    const states = springStateRef.current;
    let cancelled = false;
    let raf = 0;

    const layoutChanged =
      prevHorizontalRef.current !== horizontal ||
      Math.abs(prevLayoutWidthRef.current - containerWidth) > 2;
    prevHorizontalRef.current = horizontal;
    prevLayoutWidthRef.current = containerWidth;

    const targets = items.map((_, i) => ({
      width:
        active < 0
          ? equalClosedWidth
          : active === i
            ? activeWidth
            : closedWidth,
      openness: active === i ? 1 : 0,
    }));

    const applyDOM = () => {
      for (let i = 0; i < items.length; i++) {
        const s = states[i];
        const cardEl = cardRefs.current[i];
        const paneEl = paneRefs.current[i];
        const bodyEl = bodyRefs.current[i];
        const vertEl = markVertRefs.current[i];

        if (cardEl) {
          cardEl.style.width = `${Math.max(closedWidth, s.width).toFixed(2)}px`;
        }
        if (paneEl) {
          paneEl.style.opacity = `${smoothRange(s.openness, 0, 0.85).toFixed(3)}`;
        }
        if (bodyEl) {
          bodyEl.style.opacity = `${smoothRange(s.openness, 0.3, 0.92).toFixed(
            3
          )}`;
        }
        if (vertEl) {
          vertEl.style.opacity = `${(1 - smoothRange(s.openness, 0, 1)).toFixed(
            3
          )}`;
        }
      }
    };

    // Snap immediately on mount, resize/breakpoint change, or reduced motion
    const anyUninitialized = states.some((s) => !s.initialized);
    if (reducedMotion || anyUninitialized || layoutChanged) {
      for (let i = 0; i < items.length; i++) {
        states[i].width = targets[i].width;
        states[i].openness = targets[i].openness;
        states[i].vWidth = 0;
        states[i].vOpen = 0;
        states[i].initialized = true;
      }
      applyDOM();
      return undefined;
    }

    let lastTime = 0;
    const stepFrame = (now) => {
      if (cancelled) return;
      const rawDt = lastTime ? Math.min(0.032, (now - lastTime) / 1000) : 1 / 60;
      lastTime = now;

      // Two sub-steps keep stiff springs smooth at any refresh rate
      const subSteps = 2;
      const dt = rawDt / subSteps;
      let moving = false;

      for (let step = 0; step < subSteps; step++) {
        for (let i = 0; i < items.length; i++) {
          const s = states[i];
          const t = targets[i];

          const aW = (t.width - s.width) * SPRING_STIFFNESS - s.vWidth * SPRING_DAMPING;
          s.vWidth += aW * dt;
          s.width += s.vWidth * dt;

          const aO =
            (t.openness - s.openness) * SPRING_STIFFNESS - s.vOpen * SPRING_DAMPING;
          s.vOpen += aO * dt;
          s.openness += s.vOpen * dt;

          if (
            Math.abs(t.width - s.width) > 0.25 ||
            Math.abs(s.vWidth) > 0.4 ||
            Math.abs(t.openness - s.openness) > 0.002 ||
            Math.abs(s.vOpen) > 0.005
          ) {
            moving = true;
          }
        }
      }

      if (!moving) {
        for (let i = 0; i < items.length; i++) {
          states[i].width = targets[i].width;
          states[i].openness = targets[i].openness;
          states[i].vWidth = 0;
          states[i].vOpen = 0;
        }
      }

      applyDOM();

      if (moving) {
        raf = window.requestAnimationFrame(stepFrame);
      }
    };

    raf = window.requestAnimationFrame(stepFrame);
    return () => {
      cancelled = true;
      if (raf) window.cancelAnimationFrame(raf);
    };
  }, [
    active,
    horizontal,
    equalClosedWidth,
    activeWidth,
    closedWidth,
    reducedMotion,
    items.length,
  ]);

  const canHoverExpand = (event) =>
    horizontal &&
    lastInputRef.current !== 'touch' &&
    event?.pointerType !== 'touch' &&
    !event?.buttons &&
    Boolean(window.matchMedia?.('(hover: hover) and (pointer: fine)').matches);

  const handlePanelEnter = (index, event) => {
    cancelClose();
    if (!canHoverExpand(event) || index === activeRef.current) {
      return;
    }

    const { clientX: x, clientY: y } = event;
    hoverPosRef.current = { x, y };
    const last = lastSwitchRef.current;

    // Stationary pointer guard: sliding panels shouldn't re-trigger if pointer didn't move
    if (
      Math.abs(x - last.x) + Math.abs(y - last.y) < 4 ||
      pendingHoverRef.current === index
    ) {
      return;
    }

    cancelHover();
    pendingHoverRef.current = index;
    const target = event.currentTarget;

    hoverTimerRef.current = window.setTimeout(() => {
      hoverTimerRef.current = null;
      pendingHoverRef.current = -1;
      if (!target.isConnected || !target.matches(':hover')) return;
      selectPanel(index);
      lastSwitchRef.current = {
        ...hoverPosRef.current,
        index,
        time: performance.now(),
      };
    }, 95);
  };

  const handlePanelLeave = (index) => {
    cancelHover();
    if (!horizontal || lastInputRef.current === 'touch') return;
    if (!window.matchMedia?.('(hover: hover) and (pointer: fine)').matches) {
      return;
    }

    // Brief grace allows smooth cursor travel across the 10px gap to another panel;
    // leaving the entire accordion track immediately triggers collapse in handleTrackLeave.
    cancelClose();
    closeTimerRef.current = window.setTimeout(() => {
      closeTimerRef.current = null;
      if (activeRef.current === index) {
        selectPanel(-1);
      }
    }, 70);
  };

  const handleTrackLeave = () => {
    cancelHover();
    cancelClose();
    if (!horizontal || lastInputRef.current === 'touch') return;
    if (!window.matchMedia?.('(hover: hover) and (pointer: fine)').matches) {
      return;
    }
    if (activeRef.current >= 0) {
      selectPanel(-1);
    }
  };

  const handleKeyDown = (event, index) => {
    let next = index;
    if (event.key === 'ArrowDown' || (horizontal && event.key === 'ArrowRight')) {
      next = (index + 1) % items.length;
    } else if (
      event.key === 'ArrowUp' ||
      (horizontal && event.key === 'ArrowLeft')
    ) {
      next = (index - 1 + items.length) % items.length;
    } else if (event.key === 'Home') {
      next = 0;
    } else if (event.key === 'End') {
      next = items.length - 1;
    } else {
      return;
    }
    event.preventDefault();
    triggerRefs.current[next]?.focus();
  };

  return (
    <div
      ref={rootRef}
      onPointerDownCapture={(e) => {
        lastInputRef.current = e.pointerType || 'mouse';
      }}
      onPointerMoveCapture={(e) => {
        lastInputRef.current = e.pointerType || 'mouse';
        hoverPosRef.current = { x: e.clientX, y: e.clientY };
      }}
      className="w-full"
    >
      {horizontal ? (
        <div
          onMouseLeave={handleTrackLeave}
          className="flex flex-row items-stretch"
          style={{ gap: `${PANEL_GAP}px`, height: `${desktopHeight}px` }}
        >
          {items.map((cert, index) => {
            const isOpen = active === index;
            const anyOpen = active >= 0;
            const shell = CARD_SHELL_STYLES[index % CARD_SHELL_STYLES.length];

            return (
              <article
                key={cert.id}
                ref={(el) => {
                  cardRefs.current[index] = el;
                }}
                onMouseEnter={(e) => handlePanelEnter(index, e)}
                onMouseMove={(e) => handlePanelEnter(index, e)}
                onMouseLeave={() => handlePanelLeave(index)}
                style={{
                  width: `${
                    anyOpen
                      ? isOpen
                        ? activeWidth
                        : closedWidth
                      : equalClosedWidth
                  }px`,
                }}
                className={`relative shrink-0 h-full rounded-xl overflow-hidden border transition-shadow duration-300 ${
                  isOpen
                    ? `${shell.openBorder} shadow-[0_18px_36px_-18px_rgba(23,23,23,0.28)]`
                    : `${shell.article} shadow-[0_8px_20px_-12px_rgba(23,23,23,0.18)]`
                }`}
              >
                {/* Warm white surface fading into place inside the expanding aperture */}
                <span
                  ref={(el) => {
                    paneRefs.current[index] = el;
                  }}
                  aria-hidden="true"
                  style={{ left: `${closedWidth}px`, opacity: isOpen ? 1 : 0 }}
                  className="pointer-events-none absolute top-0 right-0 bottom-0 bg-surface border-l border-concrete/70"
                />

                {/* Spine trigger: full business-card cover when collapsed, left spine when open */}
                <h3 className="m-0 p-0">
                  <button
                    ref={(el) => {
                      triggerRefs.current[index] = el;
                    }}
                    type="button"
                    id={`${baseId}-trigger-${index}`}
                    aria-label={cert.fullTitle}
                    aria-expanded={isOpen}
                    aria-controls={`${baseId}-panel-${index}`}
                    onClick={(e) => {
                      cancelHover();
                      cancelClose();
                      if (
                        e.detail > 0 &&
                        active === index &&
                        lastSwitchRef.current.index === index &&
                        performance.now() - lastSwitchRef.current.time < 650
                      ) {
                        return;
                      }
                      selectPanel(active === index ? -1 : index);
                    }}
                    onKeyDown={(e) => handleKeyDown(e, index)}
                    style={{
                      width: isOpen ? `${closedWidth}px` : '100%',
                    }}
                    className="group absolute top-0 left-0 h-full z-20 overflow-hidden bg-transparent border-0 p-0 cursor-pointer select-none focus-visible:outline-2 focus-visible:outline-offset-[-4px] focus-visible:outline-accent"
                  >
                    <CertificationCardCover
                      cert={cert}
                      index={index}
                      isOpen={isOpen}
                      anyOpen={anyOpen}
                      markVertRef={(el) => {
                        markVertRefs.current[index] = el;
                      }}
                    />
                  </button>
                </h3>

                {/* Expanded Panel Content (fixed width avoids typography reflow mid-spring) */}
                <div
                  id={`${baseId}-panel-${index}`}
                  role="region"
                  aria-labelledby={`${baseId}-trigger-${index}`}
                  aria-hidden={!isOpen}
                  style={{
                    left: `${closedWidth}px`,
                    width: `${openContentWidth}px`,
                    pointerEvents: isOpen ? 'auto' : 'none',
                  }}
                  className="absolute top-0 bottom-0 z-10 p-6 lg:p-8 flex items-center"
                >
                  <div
                    ref={(el) => {
                      bodyRefs.current[index] = el;
                    }}
                    style={{ opacity: isOpen ? 1 : 0 }}
                    className="w-full grid grid-cols-[41fr_59fr] gap-6 lg:gap-8 items-center"
                  >
                    <div className="flex items-center justify-center">
                      <CredentialPreview cert={cert} />
                    </div>
                    <CredentialDetails cert={cert} open={isOpen} />
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        /* Tablet & Mobile Stacked Tap-to-Expand Accordion */
        <div className="flex flex-col gap-3">
          {items.map((cert, index) => {
            const isOpen = active === index;
            const shell = CARD_SHELL_STYLES[index % CARD_SHELL_STYLES.length];

            return (
              <article
                key={cert.id}
                className={`rounded-xl overflow-hidden border transition-colors duration-200 ${
                  isOpen
                    ? `${shell.openBorder} shadow-[0_12px_26px_-14px_rgba(23,23,23,0.2)]`
                    : shell.article
                }`}
              >
                <h3 className="m-0 p-0">
                  <button
                    ref={(el) => {
                      triggerRefs.current[index] = el;
                    }}
                    type="button"
                    id={`${baseId}-mobile-trigger-${index}`}
                    aria-expanded={isOpen}
                    aria-controls={`${baseId}-mobile-panel-${index}`}
                    onClick={() => selectPanel(isOpen ? -1 : index)}
                    onKeyDown={(e) => handleKeyDown(e, index)}
                    className={`w-full text-left px-4 sm:px-5 py-4 flex items-center justify-between gap-4 cursor-pointer transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-[-3px] focus-visible:outline-accent ${shell.mobileBar}`}
                  >
                    <div className="min-w-0 flex items-center gap-3.5 sm:gap-4">
                      <span className="inline-flex items-center gap-1.5 font-mono text-[11px] tracking-[0.1em] shrink-0">
                        <span
                          aria-hidden="true"
                          className={`w-1.5 h-1.5 rounded-full ${shell.mobileDot}`}
                        />
                        <span>{cert.index}</span>
                      </span>

                      <div className="min-w-0">
                        <span className="block font-display font-semibold text-[1.0625rem] sm:text-[1.15rem] leading-tight truncate">
                          {cert.shortTitle}
                        </span>
                        <span
                          className={`block font-mono text-[10px] uppercase tracking-[0.1em] mt-0.5 truncate ${shell.mobileMuted}`}
                        >
                          {cert.organization} · {cert.date}
                        </span>
                      </div>
                    </div>

                    <span
                      aria-hidden="true"
                      className={`shrink-0 font-mono text-base leading-none ${shell.mobileAccent}`}
                    >
                      {isOpen ? '−' : '+'}
                    </span>
                  </button>
                </h3>

                {isOpen && (
                  <div
                    id={`${baseId}-mobile-panel-${index}`}
                    role="region"
                    aria-labelledby={`${baseId}-mobile-trigger-${index}`}
                    className="p-5 sm:p-6 bg-surface border-t border-concrete"
                  >
                    <div className="grid grid-cols-1 sm:grid-cols-[38fr_62fr] gap-5 sm:gap-6 items-start">
                      <div className="flex justify-center sm:justify-start">
                        <CredentialPreview cert={cert} />
                      </div>
                      <CredentialDetails cert={cert} open isCompact />
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
