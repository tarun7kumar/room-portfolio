import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import ProjectCard from './ProjectCard.jsx';

/** Piecewise-linear curve with smoothstep easing inside each ramp segment. */
function evalStops(v, ins, outs) {
  if (v <= ins[0]) return outs[0];
  for (let i = 1; i < ins.length; i++) {
    if (v <= ins[i]) {
      const span = ins[i] - ins[i - 1];
      if (span <= 0) return outs[i];
      const t = (v - ins[i - 1]) / span;
      const eased = t * t * (3 - 2 * t);
      return outs[i - 1] + (outs[i] - outs[i - 1]) * eased;
    }
  }
  return outs[outs.length - 1];
}

function smoothstep(edge0, edge1, x) {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

/**
 * Generates plateau dwell zones and ramp segments dynamically for any number
 * of projects so adding entries to `src/data/projects.js` works automatically.
 */
function buildPlateauStops(count) {
  if (count <= 1) {
    return { ins: [0, 1], outs: [0, 0], targets: [0] };
  }

  const startDwell = 0.35;
  const midDwell = 0.45;
  const endDwell = 0.35;
  const ramp = 1.0;

  const totalUnits =
    startDwell + (count - 1) * ramp + Math.max(0, count - 2) * midDwell + endDwell;

  const ins = [0];
  const outs = [0];
  const targets = [0];

  let cursor = startDwell;
  ins.push(cursor / totalUnits);
  outs.push(0);

  for (let i = 0; i < count - 1; i++) {
    cursor += ramp;
    ins.push(cursor / totalUnits);
    outs.push(i + 1);

    if (i < count - 2) {
      const dwellStart = cursor / totalUnits;
      cursor += midDwell;
      const dwellEnd = cursor / totalUnits;
      ins.push(dwellEnd);
      outs.push(i + 1);
      targets.push((dwellStart + dwellEnd) / 2);
    } else {
      ins.push(1);
      outs.push(i + 1);
      targets.push(1);
    }
  }

  return { ins, outs, targets };
}

/**
 * Scroll-driven single-card presentation stage adapted from the Framer
 * scroll-progress + spring-interpolation pattern to the right-hand showcase
 * container. Displays strictly one project card at a time on tablet/desktop,
 * and falls back cleanly to natural document flow on mobile or reduced motion.
 */
export default function ScrollProjectShowcase({ projects, scrollContainerRef }) {
  const count = projects.length;
  const stops = useMemo(() => buildPlateauStops(count), [count]);

  const [stageHeight, setStageHeight] = useState(0);
  const [activeIndex, setActiveIndex] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  const slideRefs = useRef([]);
  const progressBarRef = useRef(null);
  const springRef = useRef({
    current: 0,
    velocity: 0,
    target: 0,
    rafId: null,
    lastTime: 0,
  });

  // Track viewport breakpoint (< 768px -> mobile single-column) and reduced motion
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;

    const motionMq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const mobileMq = window.matchMedia('(max-width: 767px)');

    const updateFlags = () => {
      setReducedMotion(motionMq.matches);
      setIsMobile(mobileMq.matches);
    };

    updateFlags();
    motionMq.addEventListener?.('change', updateFlags);
    mobileMq.addEventListener?.('change', updateFlags);
    return () => {
      motionMq.removeEventListener?.('change', updateFlags);
      mobileMq.removeEventListener?.('change', updateFlags);
    };
  }, []);

  // Measure the right-pane scroll viewport height so sticky stage matches 1:1
  useEffect(() => {
    const container = scrollContainerRef.current;
    if (!container || typeof ResizeObserver === 'undefined') return;

    const measure = () => {
      setStageHeight(container.clientHeight);
    };
    measure();

    const ro = new ResizeObserver((entries) => {
      for (const entry of entries) {
        setStageHeight(entry.contentRect.height);
      }
    });
    ro.observe(container);
    return () => ro.disconnect();
  }, [scrollContainerRef]);

  /**
   * Apply interpolated slide progress directly to DOM nodes (zero React re-renders
   * during scrolling). Guarantees strictly one card visible at any instant:
   * outgoing card fades to opacity 0 before |d| = 0.48, incoming enters after 0.52.
   */
  const applyProgressToDom = useCallback(
    (p) => {
      const clampedP = Math.max(0, Math.min(count - 1, p));

      for (let i = 0; i < count; i++) {
        const el = slideRefs.current[i];
        if (!el) continue;

        const d = clampedP - i; // 0 = active centered card; + = scrolling away down; - = approaching from below
        const absD = Math.abs(d);

        let opacity = 0;
        let translateY = 0;
        let scale = 1;

        if (absD < 0.48) {
          if (absD <= 0.1) {
            opacity = 1;
            translateY = 0;
            scale = 1;
          } else {
            const t = smoothstep(0.1, 0.48, absD);
            opacity = 1 - t;
            translateY = (d > 0 ? -1 : 1) * t * 28;
            scale = 1 - t * 0.03;
          }
        }

        const visible = opacity > 0.005;
        const parallaxY = reducedMotion ? 0 : Math.max(-12, Math.min(12, -d * 14));
        el.style.opacity = opacity.toFixed(3);
        el.style.transform = `translate3d(0, ${translateY.toFixed(2)}px, 0) scale(${scale.toFixed(4)})`;
        el.style.setProperty('--preview-parallax-y', `${parallaxY.toFixed(2)}px`);
        el.style.visibility = visible ? 'visible' : 'hidden';
        el.style.pointerEvents = absD < 0.35 ? 'auto' : 'none';
      }

      if (progressBarRef.current) {
        const pct = count > 1 ? (clampedP / (count - 1)) * 100 : 100;
        progressBarRef.current.style.width = `${pct.toFixed(2)}%`;
      }

      const nextActive = Math.max(0, Math.min(count - 1, Math.round(clampedP)));
      setActiveIndex((prev) => (prev === nextActive ? prev : nextActive));
    },
    [count, reducedMotion]
  );

  // Spring integration matching Framer's stiffness: 110, damping: 30, mass: 0.5
  const startSpringLoop = useCallback(() => {
    const st = springRef.current;
    if (st.rafId !== null) return;

    st.lastTime = performance.now();

    const step = (now) => {
      const dt = Math.min(0.032, Math.max(0.001, (now - st.lastTime) / 1000));
      st.lastTime = now;

      const stiffness = 110;
      const damping = 30;
      const mass = 0.5;

      const force = -stiffness * (st.current - st.target) - damping * st.velocity;
      const accel = force / mass;
      st.velocity += accel * dt;
      st.current += st.velocity * dt;

      if (
        Math.abs(st.target - st.current) < 0.0005 &&
        Math.abs(st.velocity) < 0.0005
      ) {
        st.current = st.target;
        st.velocity = 0;
        applyProgressToDom(st.current);
        st.rafId = null;
        return;
      }

      applyProgressToDom(st.current);
      st.rafId = window.requestAnimationFrame(step);
    };

    st.rafId = window.requestAnimationFrame(step);
  }, [applyProgressToDom]);

  // Listen to scroll events on the right-hand showcase container (desktop & tablet)
  useEffect(() => {
    const container = scrollContainerRef.current;
    if (!container || isMobile) return;

    const handleScroll = () => {
      const maxScroll = container.scrollHeight - container.clientHeight;
      if (maxScroll <= 0) return;

      const rawRatio = Math.max(0, Math.min(1, container.scrollTop / maxScroll));
      const mapped = evalStops(rawRatio, stops.ins, stops.outs);

      if (reducedMotion) {
        const snapped = Math.round(mapped);
        springRef.current.current = snapped;
        springRef.current.target = snapped;
        springRef.current.velocity = 0;
        applyProgressToDom(snapped);
      } else {
        springRef.current.target = mapped;
        startSpringLoop();
      }
    };

    handleScroll();
    container.addEventListener('scroll', handleScroll, { passive: true });

    return () => {
      container.removeEventListener('scroll', handleScroll);
      if (springRef.current.rafId !== null) {
        window.cancelAnimationFrame(springRef.current.rafId);
        springRef.current.rafId = null;
      }
    };
  }, [
    scrollContainerRef,
    isMobile,
    reducedMotion,
    stops,
    applyProgressToDom,
    startSpringLoop,
  ]);

  const handleSelectProject = (index) => {
    const container = scrollContainerRef.current;
    if (!container) return;

    if (isMobile || reducedMotion) {
      setActiveIndex(index);
      if (reducedMotion) {
        springRef.current.current = index;
        springRef.current.target = index;
        applyProgressToDom(index);
      }
    }

    const maxScroll = container.scrollHeight - container.clientHeight;
    if (maxScroll > 0) {
      const targetTop = stops.targets[index] * maxScroll;
      container.scrollTo({
        top: targetTop,
        behavior: reducedMotion ? 'auto' : 'smooth',
      });
    }
  };

  // Mobile (< 768px): natural sequential document flow with no nested scrolling
  if (isMobile) {
    return (
      <div className="px-5 py-7 flex flex-col gap-8">
        {projects.map((project, idx) => (
          <div key={project.id} className="flex flex-col gap-2">
            <span className="font-mono text-[11px] tracking-[0.14em] text-muted">
              {String(idx + 1).padStart(2, '0')} — {project.title}
            </span>
            <ProjectCard project={project} />
          </div>
        ))}
      </div>
    );
  }

  // Desktop & Tablet: tall scroll track with pinned sticky single-card presentation stage
  const trackFactor = Math.max(1, count * 1.05);
  const trackHeightStyle = stageHeight
    ? `${Math.round(stageHeight * trackFactor)}px`
    : `${Math.round(trackFactor * 100)}%`;
  const stageHeightStyle = stageHeight ? `${stageHeight}px` : 'calc(100dvh - 4.5rem)';

  return (
    <div style={{ height: trackHeightStyle }} className="relative w-full">
      <div
        style={{ height: stageHeightStyle }}
        className="sticky top-0 w-full px-5 sm:px-8 lg:px-10 xl:px-12 py-3 sm:py-5 flex flex-col justify-between overflow-hidden"
      >
        {/* Presentation Stage: strictly one centered project card at a time */}
        <div className="relative flex-1 min-h-0 w-full max-w-[min(760px,calc((100dvh-14rem)*1.45))] mx-auto flex items-center justify-center">
          {projects.map((project, idx) => (
            <div
              key={project.id}
              ref={(el) => {
                slideRefs.current[idx] = el;
              }}
              style={{
                opacity: idx === 0 ? 1 : 0,
                visibility: idx === 0 ? 'visible' : 'hidden',
                pointerEvents: idx === 0 ? 'auto' : 'none',
                transform: 'translate3d(0, 0, 0) scale(1)',
                willChange: 'transform, opacity',
              }}
              className="absolute inset-x-0 w-full pr-1.5 pb-1.5"
            >
              <ProjectCard project={project} />
            </div>
          ))}
        </div>

        {/* Minimal Editorial Progress Indicator */}
        <nav
          aria-label="Project slide navigation"
          className="shrink-0 w-full max-w-[min(760px,calc((100dvh-14rem)*1.45))] mx-auto pt-3"
        >
          <div className="relative h-[2px] w-full bg-ink/15">
            <div
              ref={progressBarRef}
              style={{ width: '0%' }}
              className="absolute left-0 top-[-1px] bottom-[-1px] bg-accent border-r-2 border-ink"
            />
          </div>

          <div
            role="tablist"
            aria-label="Projects"
            className="mt-2.5 flex items-center justify-between gap-2 flex-wrap"
          >
            {projects.map((project, idx) => {
              const isActive = activeIndex === idx;
              const num = String(idx + 1).padStart(2, '0');
              return (
                <button
                  key={project.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => handleSelectProject(idx)}
                  className={`inline-flex items-center gap-1.5 font-mono text-[11px] sm:text-xs tracking-wide cursor-pointer transition-colors py-1 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent ${
                    isActive
                      ? 'text-ink font-medium'
                      : 'text-muted hover:text-ink'
                  }`}
                >
                  <span className={isActive ? 'text-accent' : 'text-muted'}>
                    {num}
                  </span>
                  <span aria-hidden="true">—</span>
                  <span>{project.title}</span>
                </button>
              );
            })}
          </div>
        </nav>
      </div>
    </div>
  );
}
