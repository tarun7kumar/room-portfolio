import {
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { ALL_SKILLS, SKILL_CATEGORIES } from '../data/skills.js';

const TAU = Math.PI * 2;

function seededUnit(index, salt = 1) {
  const v = Math.sin((index + 1) * 78.233 + salt * 19.913) * 43758.5453;
  return v - Math.floor(v);
}

/**
 * Minimal monochrome geometric mark tailored to each of the 5 skill categories.
 */
function CategorySymbol({ type, active }) {
  const accentStroke = active ? '#D95B35' : 'currentColor';

  switch (type) {
    case 'code':
      return (
        <svg
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
          className="ink-detail"
        >
          <path
            d="M8.5 7L3.5 12L8.5 17"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M15.5 7L20.5 12L15.5 17"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M13.5 5.5L10.5 18.5"
            stroke={accentStroke}
            strokeWidth="1.75"
            strokeLinecap="round"
          />
        </svg>
      );
    case 'layers':
      return (
        <svg
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
          className="ink-detail"
        >
          <rect
            x="4"
            y="4"
            width="10"
            height="10"
            rx="1.5"
            stroke="currentColor"
            strokeWidth="1.65"
          />
          <rect
            x="10"
            y="10"
            width="10"
            height="10"
            rx="1.5"
            stroke={accentStroke}
            strokeWidth="1.65"
          />
        </svg>
      );
    case 'nodes':
      return (
        <svg
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
          className="ink-detail"
        >
          <path
            d="M6.5 7.5L12 16.5L17.5 7.5M6.5 7.5H17.5"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="6.5" cy="7.5" r="2.2" fill="currentColor" />
          <circle cx="17.5" cy="7.5" r="2.2" fill="currentColor" />
          <circle cx="12" cy="16.5" r="2.5" fill={accentStroke} />
        </svg>
      );
    case 'graph':
      return (
        <svg
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
          className="ink-detail"
        >
          <path
            d="M12 5.5L6 13.5M12 5.5L18 13.5"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          <circle
            cx="12"
            cy="5.5"
            r="2.2"
            stroke={accentStroke}
            strokeWidth="1.75"
          />
          <circle
            cx="6"
            cy="15.5"
            r="2.1"
            stroke="currentColor"
            strokeWidth="1.65"
          />
          <circle
            cx="18"
            cy="15.5"
            r="2.1"
            stroke="currentColor"
            strokeWidth="1.65"
          />
          <path
            d="M4.5 19.8H19.5"
            stroke="currentColor"
            strokeWidth="1.35"
            strokeLinecap="round"
            strokeOpacity="0.45"
          />
        </svg>
      );
    case 'circuit':
    default:
      return (
        <svg
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
          className="ink-detail"
        >
          <rect
            x="7"
            y="7"
            width="10"
            height="10"
            rx="1.5"
            stroke="currentColor"
            strokeWidth="1.65"
          />
          <circle cx="12" cy="12" r="2" fill={accentStroke} />
          <path
            d="M10 4V7M14 4V7M10 17V20M14 17V20M4 10H7M4 14H7M17 10H20M17 14H20"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </svg>
      );
  }
}

/**
 * Deterministic interleaved rest order so skills from each category are distributed
 * naturally across the lower shelf rather than clustered in one corner.
 */
const INTERLEAVED_REST_ORDER = (() => {
  const buckets = SKILL_CATEGORIES.map((cat) =>
    ALL_SKILLS.map((s, idx) => ({ s, idx })).filter(
      (item) => item.s.categoryId === cat.id
    )
  );
  const result = [];
  let round = 0;
  while (result.length < ALL_SKILLS.length) {
    for (let b = 0; b < buckets.length; b++) {
      if (buckets[b][round]) {
        result.push(buckets[b][round].idx);
      }
    }
    round++;
  }
  return result;
})();

/**
 * Packs a set of pill indices into balanced horizontal rows without overlap.
 */
function packPillRows(indices, sizes, containerWidth, gapX, gapY) {
  const usableWidth = Math.max(240, containerWidth - 40);
  const rows = [];
  let current = [];
  let currentWidth = 0;

  for (const idx of indices) {
    const w = sizes[idx]?.w || 96;
    const h = sizes[idx]?.h || 34;
    const nextWidth = current.length === 0 ? w : currentWidth + gapX + w;

    if (current.length > 0 && nextWidth > usableWidth) {
      rows.push({ items: current, width: currentWidth });
      current = [{ idx, w, h }];
      currentWidth = w;
    } else {
      current.push({ idx, w, h });
      currentWidth = nextWidth;
    }
  }

  if (current.length > 0) {
    rows.push({ items: current, width: currentWidth });
  }

  const rowHeights = rows.map((row) =>
    Math.max(...row.items.map((item) => item.h), 34)
  );
  const totalHeight =
    rowHeights.reduce((sum, h) => sum + h, 0) +
    Math.max(0, rows.length - 1) * gapY;

  return { rows, rowHeights, totalHeight };
}

/**
 * Interactive Skills Wall with 5 persistent category tiles above an open stage
 * and 27 organic rounded paper skill pills resting below that gently float up
 * on smooth spring physics when a category is hovered (or tapped on touch/mobile).
 */
export default function SkillsWall() {
  const stageRef = useRef(null);
  const gridRef = useRef(null);
  const pillRefs = useRef([]);

  const [hotCategory, setHotCategory] = useState(null);
  const [pinnedCategory, setPinnedCategory] = useState(null);
  const [hotPill, setHotPill] = useState(null);
  const [mobileCategory, setMobileCategory] = useState(
    SKILL_CATEGORIES[0].id
  );
  const [stageMinHeight, setStageMinHeight] = useState(560);

  const activeCategory =
    pinnedCategory !== null ? pinnedCategory : hotCategory;

  const activeSkillSet = useMemo(() => {
    if (activeCategory === null) return new Set();
    return new Set(
      ALL_SKILLS.map((skill, idx) =>
        skill.categoryIndex === activeCategory ? idx : -1
      ).filter((idx) => idx >= 0)
    );
  }, [activeCategory]);

  const activeCategoryRef = useRef(null);
  const activeSetRef = useRef(new Set());
  activeCategoryRef.current = activeCategory;
  activeSetRef.current = activeSkillSet;

  const wakePhysicsRef = useRef(() => {});

  // Wake spring simulation whenever hovered/pinned category changes
  useEffect(() => {
    wakePhysicsRef.current();
  }, [activeCategory]);

  // Desktop/Tablet 2D Spring Physics & Gentle Floating Engine
  useLayoutEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const stage = stageRef.current;
    const gridEl = gridRef.current;
    if (!stage || !gridEl) return undefined;

    let dead = false;
    let raf = 0;

    const motionMq = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    const touchMq = window.matchMedia?.('(hover: none)');

    const pillEls = pillRefs.current.slice(0, ALL_SKILLS.length);
    const sizes = pillEls.map((el) => ({
      w: el?.offsetWidth || 104,
      h: el?.offsetHeight || 34,
    }));

    const restTargets = ALL_SKILLS.map((_, i) => ({
      x: 0,
      y: 0,
      angle: (seededUnit(i, 3) - 0.5) * 7.5,
    }));

    const state = ALL_SKILLS.map((_, i) => ({
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      angle: restTargets[i].angle,
      va: 0,
      phase: seededUnit(i, 7) * TAU,
      stagger: 0.86 + seededUnit(i, 11) * 0.28,
      initialized: false,
    }));

    let W = stage.clientWidth;
    let H = stage.clientHeight;
    let dragState = null;

    const computeTargets = () => {
      W = stage.clientWidth;
      if (W < 200) return;

      const gridHeight = gridEl.offsetHeight || 190;
      const restLayout = packPillRows(
        INTERLEAVED_REST_ORDER,
        sizes,
        W,
        12,
        10
      );

      // Guarantee generous open float space between category shelf and resting pill pile
      const floatBandNeed = 152;
      const minNeededHeight = Math.max(
        520,
        Math.round(gridHeight + floatBandNeed + restLayout.totalHeight + 36)
      );

      setStageMinHeight((prev) =>
        Math.abs(prev - minNeededHeight) > 4 ? minNeededHeight : prev
      );

      H = Math.max(stage.clientHeight, minNeededHeight);
      const restTopStart = H - restLayout.totalHeight - 18;

      let cursorY = restTopStart;
      restLayout.rows.forEach((row, rIdx) => {
        let cursorX = (W - row.width) / 2;
        const rowH = restLayout.rowHeights[rIdx];

        row.items.forEach((item) => {
          const jitterX = (seededUnit(item.idx, 13) - 0.5) * 6;
          const jitterY = (seededUnit(item.idx, 17) - 0.5) * 6;
          restTargets[item.idx].x = Math.min(
            Math.max(12, cursorX + jitterX),
            Math.max(12, W - item.w - 12)
          );
          restTargets[item.idx].y = cursorY + (rowH - item.h) / 2 + jitterY;
          cursorX += item.w + 12;
        });

        cursorY += rowH + 10;
      });

      state.forEach((st, i) => {
        if (!st.initialized) {
          st.x = restTargets[i].x;
          st.y = restTargets[i].y;
          st.angle = restTargets[i].angle;
          st.initialized = true;
        }
      });
    };

    const getLiftedTargets = () => {
      const catIdx = activeCategoryRef.current;
      const liftedMap = new Map();
      if (catIdx === null) return liftedMap;

      const activeIndices = ALL_SKILLS.map((s, idx) =>
        s.categoryIndex === catIdx ? idx : -1
      ).filter((idx) => idx >= 0);

      if (!activeIndices.length) return liftedMap;

      const gridHeight = gridEl.offsetHeight || 190;
      const restLayout = packPillRows(
        INTERLEAVED_REST_ORDER,
        sizes,
        W,
        12,
        10
      );
      const restTopStart = H - restLayout.totalHeight - 18;
      const floatLayout = packPillRows(activeIndices, sizes, W, 16, 12);

      // Center floating pills cleanly inside the open air band between tiles and floor pile
      const bandTop = gridHeight + 22;
      const bandBottom = Math.max(bandTop + floatLayout.totalHeight + 24, restTopStart - 16);
      const floatStartY =
        bandTop + Math.max(8, (bandBottom - bandTop - floatLayout.totalHeight) / 2);

      let cursorY = floatStartY;
      floatLayout.rows.forEach((row, rIdx) => {
        let cursorX = (W - row.width) / 2;
        const rowH = floatLayout.rowHeights[rIdx];

        row.items.forEach((item) => {
          const slightJitterY = (seededUnit(item.idx, 23) - 0.5) * 5;
          const gentleAngle = (seededUnit(item.idx, 29) - 0.5) * 4.5;
          liftedMap.set(item.idx, {
            x: cursorX,
            y: cursorY + (rowH - item.h) / 2 + slightJitterY,
            angle: gentleAngle,
          });
          cursorX += item.w + 16;
        });

        cursorY += rowH + 12;
      });

      return liftedMap;
    };

    const paint = () => {
      for (let i = 0; i < state.length; i++) {
        const el = pillEls[i];
        if (!el) continue;
        const s = state[i];
        el.style.transform = `translate3d(${s.x.toFixed(2)}px, ${s.y.toFixed(
          2
        )}px, 0) rotate(${s.angle.toFixed(2)}deg)`;
      }
    };

    let lastTime = 0;
    let settledFrames = 0;

    const tick = (now) => {
      raf = 0;
      if (dead) return;

      const reduce = !!motionMq?.matches;
      const dt = Math.min(0.033, lastTime ? (now - lastTime) / 1000 : 1 / 60);
      lastTime = now;

      const liftedMap = getLiftedTargets();
      let moving = liftedMap.size > 0 || dragState !== null;

      for (let i = 0; i < state.length; i++) {
        const st = state[i];

        if (dragState && dragState.index === i) {
          moving = true;
          continue;
        }

        const isUp = liftedMap.has(i);
        const target = isUp ? liftedMap.get(i) : restTargets[i];
        const bobOffset =
          isUp && !reduce ? Math.sin(now * 0.0022 + st.phase) * 3.5 : 0;

        if (reduce) {
          st.x = target.x;
          st.y = target.y;
          st.angle = target.angle;
          st.vx = 0;
          st.vy = 0;
          st.va = 0;
          continue;
        }

        const stiffness = (isUp ? 132 : 108) * st.stagger;
        const damping = isUp ? 17.5 : 16;

        const ax = (target.x - st.x) * stiffness - st.vx * damping;
        const ay = (target.y + bobOffset - st.y) * stiffness - st.vy * damping;
        const aa = (target.angle - st.angle) * stiffness - st.va * damping;

        st.vx += ax * dt;
        st.vy += ay * dt;
        st.va += aa * dt;

        st.x += st.vx * dt;
        st.y += st.vy * dt;
        st.angle += st.va * dt;

        if (
          Math.abs(st.vx) > 0.25 ||
          Math.abs(st.vy) > 0.25 ||
          Math.abs(target.x - st.x) > 0.3 ||
          Math.abs(target.y + bobOffset - st.y) > 0.3
        ) {
          moving = true;
        }
      }

      paint();

      if (reduce) {
        return;
      }

      settledFrames = moving ? 0 : settledFrames + 1;
      if (!document.hidden && settledFrames < 12) {
        raf = window.requestAnimationFrame(tick);
      }
    };

    const wake = () => {
      if (dead || raf) return;
      settledFrames = 0;
      lastTime = 0;
      raf = window.requestAnimationFrame(tick);
    };

    wakePhysicsRef.current = wake;

    computeTargets();
    paint();
    wake();

    // Optional lightweight pointer-drag on desktop only
    const onPointerDown = (e) => {
      if (touchMq?.matches) {
        if (!e.target.closest?.('[data-category-tile]')) {
          setPinnedCategory(null);
        }
        return;
      }
      if (motionMq?.matches || e.button !== 0) return;
      const pillIdx = pillEls.findIndex(
        (el) => el && (el === e.target || el.contains(e.target))
      );
      if (pillIdx < 0) return;

      const stageRect = stage.getBoundingClientRect();
      const st = state[pillIdx];
      dragState = {
        index: pillIdx,
        offsetX: e.clientX - stageRect.left - st.x,
        offsetY: e.clientY - stageRect.top - st.y,
      };
      stage.style.cursor = 'grabbing';
      wake();
    };

    const onPointerMove = (e) => {
      if (!dragState) return;
      const stageRect = stage.getBoundingClientRect();
      const idx = dragState.index;
      const st = state[idx];
      const nextX = Math.min(
        Math.max(8, e.clientX - stageRect.left - dragState.offsetX),
        Math.max(8, W - sizes[idx].w - 8)
      );
      const nextY = Math.min(
        Math.max(8, e.clientY - stageRect.top - dragState.offsetY),
        Math.max(8, H - sizes[idx].h - 8)
      );
      st.vx = (nextX - st.x) * 14;
      st.vy = (nextY - st.y) * 14;
      st.x = nextX;
      st.y = nextY;
      wake();
    };

    const endDrag = () => {
      if (!dragState) return;
      dragState = null;
      stage.style.cursor = '';
      wake();
    };

    stage.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', endDrag);
    window.addEventListener('pointercancel', endDrag);

    const onMotionChange = () => wake();
    motionMq?.addEventListener?.('change', onMotionChange);

    const onVis = () => {
      if (!document.hidden) wake();
    };
    document.addEventListener('visibilitychange', onVis);

    const ro =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => {
            pillEls.forEach((el, idx) => {
              if (el) {
                sizes[idx] = {
                  w: el.offsetWidth || 104,
                  h: el.offsetHeight || 34,
                };
              }
            });
            computeTargets();
            wake();
          })
        : null;
    ro?.observe(stage);
    ro?.observe(gridEl);

    return () => {
      dead = true;
      if (raf) window.cancelAnimationFrame(raf);
      wakePhysicsRef.current = () => {};
      ro?.disconnect();
      motionMq?.removeEventListener?.('change', onMotionChange);
      document.removeEventListener('visibilitychange', onVis);
      stage.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', endDrag);
      window.removeEventListener('pointercancel', endDrag);
    };
  }, []);

  const relatedCategoryIndex =
    hotPill !== null ? ALL_SKILLS[hotPill]?.categoryIndex ?? null : null;

  return (
    <div className="w-full flex-1 flex flex-col">
      {/* Desktop & Tablet Interactive Physics Wall */}
      <div
        ref={stageRef}
        style={{ minHeight: `${stageMinHeight}px` }}
        onPointerLeave={() => setHotCategory(null)}
        className="hidden md:block md:flex-1 relative w-full select-none"
      >
        {/* Upper Shelf: 5 Persistent Category Tiles */}
        <div
          ref={gridRef}
          className="relative z-10 grid md:grid-cols-3 lg:grid-cols-5 gap-x-6 gap-y-6 lg:gap-x-5 pt-2"
        >
          {SKILL_CATEGORIES.map((category, index) => {
            const isHighlighted =
              activeCategory === index || relatedCategoryIndex === index;
            const isPinned = pinnedCategory === index;

            return (
              <button
                key={category.id}
                type="button"
                data-category-tile=""
                aria-pressed={isPinned}
                onPointerEnter={(e) => {
                  if (e.pointerType !== 'touch') {
                    setHotCategory(index);
                  }
                }}
                onPointerLeave={(e) => {
                  if (e.pointerType !== 'touch') {
                    setHotCategory((curr) => (curr === index ? null : curr));
                  }
                }}
                onFocus={() => setHotCategory(index)}
                onBlur={() =>
                  setHotCategory((curr) => (curr === index ? null : curr))
                }
                onClick={(e) => {
                  // Tap toggles pinned category on touch or explicit click
                  if (
                    window.matchMedia?.('(hover: none)').matches ||
                    e.detail === 0
                  ) {
                    setPinnedCategory((curr) =>
                      curr === index ? null : index
                    );
                  }
                }}
                className={`skills-motion group relative text-left flex flex-col justify-between p-4 lg:p-5 rounded-xl border transition-all duration-300 ease-out cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
                  isHighlighted
                    ? 'bg-surface border-ink -translate-y-1 shadow-[0_12px_24px_-12px_rgba(23,23,23,0.22)]'
                    : 'bg-surface/85 border-ink/20 hover:border-ink/60 shadow-[0_4px_12px_-6px_rgba(23,23,23,0.08)]'
                }`}
              >
                <div className="flex items-start justify-between gap-3 mb-5">
                  <span
                    className={`font-mono text-[11px] tracking-[0.14em] transition-colors duration-200 ${
                      isHighlighted ? 'text-accent font-medium' : 'text-muted'
                    }`}
                  >
                    {category.index}
                  </span>
                  <span className="text-ink transition-transform duration-300 group-hover:scale-105">
                    <CategorySymbol
                      type={category.symbol}
                      active={isHighlighted}
                    />
                  </span>
                </div>

                <h2 className="font-display font-bold text-[1.05rem] lg:text-[1.125rem] leading-[1.2] tracking-[-0.02em] text-ink">
                  {category.title}
                </h2>
              </button>
            );
          })}
        </div>

        {/* Lower & Floating Layer: 27 Paper Skill Pills */}
        {ALL_SKILLS.map((skill, index) => {
          const isFloating = activeSkillSet.has(index);
          const isDimmed = activeCategory !== null && !isFloating;
          const isHotPill = hotPill === index;

          return (
            <div
              key={skill.id}
              ref={(el) => {
                pillRefs.current[index] = el;
              }}
              onPointerEnter={(e) => {
                if (e.pointerType !== 'touch') setHotPill(index);
              }}
              onPointerLeave={(e) => {
                if (e.pointerType !== 'touch') {
                  setHotPill((curr) => (curr === index ? null : curr));
                }
              }}
              className={`skills-motion absolute left-0 top-0 inline-flex items-center gap-2 whitespace-nowrap rounded-full px-3.5 py-1.5 lg:px-4 lg:py-2 font-sans text-[13px] lg:text-[13.5px] font-medium border will-change-transform transition-[opacity,background-color,border-color,box-shadow] duration-300 cursor-grab active:cursor-grabbing ${
                isFloating
                  ? 'z-30 bg-surface text-ink border-ink shadow-[0_14px_26px_-8px_rgba(23,23,23,0.22),0_0_0_1px_rgba(217,91,53,0.18)] opacity-100'
                  : isDimmed
                    ? 'z-10 bg-paper/90 text-ink/70 border-ink/25 shadow-[0_2px_4px_rgba(23,23,23,0.06)] opacity-45'
                    : isHotPill
                      ? 'z-20 bg-surface text-ink border-accent shadow-[0_6px_14px_-4px_rgba(23,23,23,0.16)] opacity-100'
                      : 'z-10 bg-surface text-ink border-ink/60 shadow-[0_3px_8px_-3px_rgba(23,23,23,0.12)] opacity-95'
              }`}
            >
              <span
                aria-hidden="true"
                className={`w-1.5 h-1.5 rounded-full transition-colors duration-200 ${
                  isFloating || isHotPill ? 'bg-accent' : 'bg-ink/25'
                }`}
              />
              <span>{skill.label}</span>
            </div>
          );
        })}
      </div>

      {/* Mobile Tap-to-Reveal Experience (no dragging, natural page scrolling) */}
      <div className="md:hidden space-y-3 pb-6">
        {SKILL_CATEGORIES.map((category) => {
          const isOpen = mobileCategory === category.id;

          return (
            <div
              key={category.id}
              className={`rounded-xl border transition-colors duration-200 ${
                isOpen
                  ? 'bg-surface border-ink shadow-[0_10px_22px_-12px_rgba(23,23,23,0.18)]'
                  : 'bg-surface/85 border-ink/20'
              }`}
            >
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() =>
                  setMobileCategory((curr) =>
                    curr === category.id ? null : category.id
                  )
                }
                className="w-full text-left p-4 flex items-center justify-between gap-4 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                <div className="flex items-center gap-3.5">
                  <span
                    className={`font-mono text-xs tracking-[0.12em] ${
                      isOpen ? 'text-accent font-medium' : 'text-muted'
                    }`}
                  >
                    {category.index}
                  </span>
                  <h2 className="font-display font-bold text-[1.0625rem] tracking-[-0.02em] text-ink">
                    {category.title}
                  </h2>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <CategorySymbol type={category.symbol} active={isOpen} />
                  <span
                    aria-hidden="true"
                    className={`font-mono text-xs transition-transform duration-200 ${
                      isOpen ? 'text-accent rotate-180' : 'text-muted'
                    }`}
                  >
                    ↓
                  </span>
                </div>
              </button>

              {isOpen && (
                <div className="px-4 pb-4 pt-1 border-t border-concrete/70">
                  <div className="flex flex-wrap gap-2 pt-3">
                    {category.skills.map((skillLabel, idx) => {
                      const angle = ((seededUnit(idx, 5) - 0.5) * 3.5).toFixed(
                        1
                      );
                      return (
                        <span
                          key={skillLabel}
                          style={{
                            transform: `rotate(${angle}deg)`,
                            animationDelay: `${idx * 35}ms`,
                          }}
                          className="skills-mobile-float inline-flex items-center gap-1.5 rounded-full bg-paper border border-ink/65 px-3.5 py-1.5 font-sans text-[13px] font-medium text-ink shadow-[0_3px_8px_-3px_rgba(23,23,23,0.14)]"
                        >
                          <span
                            aria-hidden="true"
                            className="w-1.5 h-1.5 rounded-full bg-accent"
                          />
                          <span>{skillLabel}</span>
                        </span>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
