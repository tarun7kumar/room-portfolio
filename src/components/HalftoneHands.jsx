import { useEffect, useRef } from 'react';

const LOCAL_SHEET_SRC = '/images/halftone-hands-sheet.webp';
const SHEET_CROPS = [
  [0, 0.06, 0.47, 0.4],
  [0.53, 0.06, 0.47, 0.4],
  [0, 0.55, 0.47, 0.4],
  [0.53, 0.55, 0.47, 0.4],
];

const TAU = Math.PI * 2;
const TILE_PX = 560;
const SUB_X = 2;
const SUB_Y = 3;
const INTRO_SECONDS = 1.4;

const HAND_SETTINGS = {
  width: 56,
  centerY: 59,
  bleed: 4.5,
  gap: 8.5,
  density: 142,
  rowGap: 1.85,
  maxSizePct: 92,
  levels: 6,
  minDotPct: 26,
  threshold: 14,
  softness: 44,
  contrast: 1.18,
  detail: 0.92,
  loopSeconds: 24,
  drift: 28,
  breathe: 24,
  roll: 20,
  shimmer: 18,
  lensRadius: 145,
  lensSwell: 0.52,
  lensPush: 8,
  lensReveal: 0.3,
};

const ease = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

const gate = (t, on, off, d) =>
  ease(on, on + d, t) * (1 - ease(off, off + d, t));

const noise = (a, b) => {
  const v = Math.sin(a * 91.373 + b * 263.917) * 47453.531;
  return v - Math.floor(v);
};

function loadLocalImage(src) {
  return new Promise((resolve) => {
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function cutTile(img, crop) {
  const nw = img.naturalWidth;
  const nh = img.naturalHeight;
  if (!nw || !nh) return null;
  const [fx, fy, fw, fh] = crop;
  const cw = nw * fw;
  const ch = nh * fh;
  const canvas = document.createElement('canvas');
  canvas.width = TILE_PX;
  canvas.height = Math.max(1, Math.round((TILE_PX * ch) / cw));
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(img, fx * nw, fy * nh, cw, ch, 0, 0, canvas.width, canvas.height);
  return canvas;
}

function placeHand(ctx, tile, side, angle, W, H, sx, sy, ox) {
  if (!tile) return;
  const left = side === 0;
  const phase = left ? 0 : Math.PI;
  const portrait = H > W * 1.02;
  const hw = W * (HAND_SETTINGS.width / 100) * (portrait ? 1.18 : 1);
  const hh = (hw * tile.height) / tile.width;
  const cy = (H * HAND_SETTINGS.centerY) / 100;

  const reach =
    (0.035 * Math.sin(angle + phase) +
      0.012 * Math.sin(2 * angle + 1.3 + phase)) *
    W *
    (HAND_SETTINGS.drift / 100);
  const swell =
    1 + 0.07 * (HAND_SETTINGS.breathe / 100) * Math.sin(angle + 0.9 + phase);
  const tilt =
    (left ? 1 : -1) *
    0.045 *
    (HAND_SETTINGS.roll / 100) *
    Math.sin(angle + 2.1 + phase);
  const bleed = (W * HAND_SETTINGS.bleed) / 100;

  const x = left ? reach - bleed : W - hw + bleed - reach;
  const pivot = left ? 0 : W;

  ctx.setTransform(sx, 0, 0, sy, ox, 0);
  ctx.translate(pivot, cy);
  ctx.rotate(tilt);
  ctx.scale(swell, swell);
  ctx.translate(-pivot, -cy);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(tile, x, cy - hh / 2, hw, hh);
}

/**
 * Interactive monochrome halftone hands canvas adapted from the Framer
 * HalftoneHands component for the right-side background of the About section.
 * Uses local asset `/images/halftone-hands-sheet.webp` and byT ink colors,
 * subtly attenuating dot density behind the heading/copy region for crisp readability.
 */
export default function HalftoneHands({
  src = LOCAL_SHEET_SRC,
  avoidRef = null,
  className = '',
}) {
  const rootRef = useRef(null);
  const canvasRef = useRef(null);
  const avoidRefLatest = useRef(avoidRef);
  avoidRefLatest.current = avoidRef;

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const root = rootRef.current;
    const canvas = canvasRef.current;
    if (!root || !canvas) return undefined;

    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    let alive = true;
    const motionMq = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    const finePointerMq = window.matchMedia?.(
      '(hover: hover) and (pointer: fine)'
    );

    const eng = {
      W: 0,
      H: 0,
      dpr: 1,
      step: 5,
      rowStep: 9,
      cols: 0,
      rows: 0,
      seeds: new Float32Array(0),
      inkA: new Float32Array(0),
      inkB: new Float32Array(0),
      field: null,
      fctx: null,
      tiles: null,
      reduce: !!motionMq?.matches,
      allowHoverLens: finePointerMq ? finePointerMq.matches : true,
      pointer: { x: 0, y: 0, inside: false },
      lensAmt: 0,
      lensX: 0,
      lensY: 0,
      introT: 0,
      avoidBox: null,
    };

    const updateAvoidBox = () => {
      const targetEl = avoidRefLatest.current?.current;
      if (!targetEl) {
        eng.avoidBox = null;
        return;
      }
      const rootRect = root.getBoundingClientRect();
      const targetRect = targetEl.getBoundingClientRect();
      if (!rootRect.width || !targetRect.width) {
        eng.avoidBox = null;
        return;
      }
      const padInner = 14;
      const padOuter = 48;
      eng.avoidBox = {
        innerLeft: targetRect.left - rootRect.left - padInner,
        innerTop: targetRect.top - rootRect.top - padInner,
        innerRight: targetRect.right - rootRect.left + padInner,
        innerBottom: targetRect.bottom - rootRect.top + padInner,
        outerLeft: targetRect.left - rootRect.left - padOuter,
        outerTop: targetRect.top - rootRect.top - padOuter,
        outerRight: targetRect.right - rootRect.left + padOuter,
        outerBottom: targetRect.bottom - rootRect.top + padOuter,
      };
    };

    const relayout = () => {
      const W = root.clientWidth;
      const H = root.clientHeight;
      if (!W || !H) return;

      const dpr = Math.min(2, window.devicePixelRatio || 1);
      eng.W = W;
      eng.H = H;
      eng.dpr = dpr;
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);

      const step = Math.max(3.5, W / HAND_SETTINGS.density);
      const rowStep = step * HAND_SETTINGS.rowGap;
      eng.step = step;
      eng.rowStep = rowStep;

      const cols = Math.ceil(W / step);
      const rows = Math.ceil(H / rowStep);

      if (cols !== eng.cols || rows !== eng.rows || !eng.field) {
        eng.cols = cols;
        eng.rows = rows;
        if (!eng.field) eng.field = document.createElement('canvas');
        eng.field.width = cols * 2 * SUB_X;
        eng.field.height = rows * SUB_Y;
        eng.fctx = eng.field.getContext('2d', { willReadFrequently: true });

        const seeds = new Float32Array(cols * rows);
        for (let j = 0; j < rows; j++) {
          const rowBias = noise(j * 3.7, 5.3);
          for (let i = 0; i < cols; i++) {
            seeds[j * cols + i] = 0.55 * noise(i, j) + 0.45 * rowBias;
          }
        }
        eng.seeds = seeds;
        eng.inkA = new Float32Array(cols * rows);
        eng.inkB = new Float32Array(cols * rows);
      }

      updateAvoidBox();
    };

    const sampleInk = (px) => {
      const { cols, rows, inkA, inkB } = eng;
      const FW = cols * 2 * SUB_X;
      const norm = 1 / (255 * SUB_X * SUB_Y);
      for (let j = 0; j < rows; j++) {
        const y0 = j * SUB_Y;
        for (let i = 0; i < cols; i++) {
          let sa = 0;
          let sb = 0;
          const xa = i * SUB_X;
          const xb = (cols + i) * SUB_X;
          for (let yy = 0; yy < SUB_Y; yy++) {
            const rowOff = (y0 + yy) * FW;
            for (let xx = 0; xx < SUB_X; xx++) {
              sa += px[(rowOff + xa + xx) * 4];
              sb += px[(rowOff + xb + xx) * 4];
            }
          }
          const k = j * cols + i;
          inkA[k] = 1 - sa * norm;
          inkB[k] = 1 - sb * norm;
        }
      }
    };

    const stampCircle = (path, x, y, r) => {
      path.moveTo(x + r, y);
      path.arc(x, y, r, 0, TAU);
    };

    const paint = (t, still, dt) => {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      if (!eng.tiles || !eng.W || !eng.fctx) return;

      const { W, H, cols, rows, step, rowStep, dpr, seeds, inkA, inkB } = eng;
      const L = HAND_SETTINGS.loopSeconds;
      const angle = still ? 0 : (TAU * t) / L;

      const f = eng.fctx;
      const FW = cols * 2 * SUB_X;
      const FH = rows * SUB_Y;

      f.setTransform(1, 0, 0, 1, 0, 0);
      f.fillStyle = '#ffffff';
      f.fillRect(0, 0, FW, FH);

      for (let pose = 0; pose < 2; pose++) {
        f.save();
        f.beginPath();
        f.rect(pose * cols * SUB_X, 0, cols * SUB_X, FH);
        f.clip();
        for (let side = 0; side < 2; side++) {
          placeHand(
            f,
            eng.tiles[pose * 2 + side],
            side,
            angle,
            W,
            H,
            (cols * SUB_X) / W,
            FH / H,
            pose * cols * SUB_X
          );
        }
        f.restore();
      }

      const px = f.getImageData(0, 0, FW, FH).data;
      sampleInk(px);

      const mixRight = still ? 0 : gate(t, 0.14 * L, 0.54 * L, 0.1 * L);
      const mixLeft = still ? 0 : gate(t, 0.34 * L, 0.76 * L, 0.1 * L);
      const shim = still ? 0 : (HAND_SETTINGS.shimmer / 100) * 0.08;
      const shimFreq =
        (Math.max(1, Math.round((2.6 * L) / TAU)) * TAU) / L;

      const lift = HAND_SETTINGS.threshold / 100;
      const span = HAND_SETTINGS.softness / 100;
      const gamma = 1 / HAND_SETTINGS.contrast;
      const detail = HAND_SETTINGS.detail;
      const levels = HAND_SETTINGS.levels;
      const minDot = HAND_SETTINGS.minDotPct / 100;
      const gapOut = HAND_SETTINGS.gap / 100;
      const gapIn = gapOut * 0.32;
      const R = (step * HAND_SETTINGS.maxSizePct) / 200;

      // Smooth cursor lens easing
      const lensEnabled = !still && eng.allowHoverLens && W >= 768;
      const target = lensEnabled && eng.pointer.inside ? 1 : 0;
      const k = 1 - Math.exp(-dt * 6.5);
      eng.lensAmt += (target - eng.lensAmt) * k;
      if (eng.pointer.inside) {
        const trackK = Math.min(1, k * 2.1);
        eng.lensX += (eng.pointer.x - eng.lensX) * trackK;
        eng.lensY += (eng.pointer.y - eng.lensY) * trackK;
      }

      const lensAmt = lensEnabled ? eng.lensAmt : 0;
      const lensR = HAND_SETTINGS.lensRadius;
      const lensR2 = lensR * lensR;
      const lx = eng.lensX;
      const ly = eng.lensY;

      if (!still) eng.introT += dt;
      const intro = still ? 2 : eng.introT / INTRO_SECONDS;

      const mainPath = new Path2D();
      const featherTextPath = new Path2D();
      const softTextPath = new Path2D();
      const accentPath = new Path2D();

      const half = cols / 2;
      const lastC = cols - 1;
      const lastR = rows - 1;
      const avoid = eng.avoidBox;

      for (let j = 0; j < rows; j++) {
        const yc = (j + 0.5) * rowStep;
        const up = (j > 0 ? j - 1 : 0) * cols;
        const dn = (j < lastR ? j + 1 : lastR) * cols;
        const me = j * cols;
        const dyL = yc - ly;

        for (let i = 0; i < cols; i++) {
          const seed = seeds[me + i];
          const m = i < half ? mixLeft : mixRight;
          const ink = seed < m ? inkB : inkA;
          const c0 = ink[me + i];
          const nb =
            (ink[me + (i > 0 ? i - 1 : 0)] +
              ink[me + (i < lastC ? i + 1 : lastC)] +
              ink[up + i] +
              ink[dn + i]) *
            0.25;
          let tone = c0 + detail * (c0 - nb);

          const x0 = (i + 0.5) * step;
          let lensF = 0;
          let dxL = 0;

          if (lensAmt > 0.002) {
            dxL = x0 - lx;
            const d2 = dxL * dxL + dyL * dyL;
            if (d2 < lensR2) {
              const q = 1 - Math.sqrt(d2) / lensR;
              lensF = q * q * (3 - 2 * q) * lensAmt;
              tone += HAND_SETTINGS.lensReveal * lensF * Math.min(1, c0 * 4);
            }
          }

          let v = (tone - lift) / span;
          if (v <= 0) continue;
          if (v > 1) v = 1;
          v = Math.pow(v, gamma);

          if (m > 0.001 && m < 0.999) {
            const d = Math.abs(seed - m);
            if (d < 0.12) {
              v *= d / 0.12;
            }
          }

          if (shim) {
            v *= 1 - shim + shim * Math.sin(t * shimFreq + seed * 40);
          }

          if (gapOut > 0) {
            v *= ease(gapIn, gapOut, Math.abs(x0 / W - 0.5));
          }

          if (intro < 1.6) {
            v *= ease(seed * 0.72, seed * 0.72 + 0.28, intro);
          }

          const q = Math.round(v * levels);
          if (q <= 0) continue;

          let r = R * Math.max(minDot, q / levels);
          let x = x0;
          let y = yc;

          if (lensF > 0) {
            r *= 1 + HAND_SETTINGS.lensSwell * lensF;
            const len = Math.hypot(dxL, dyL) || 1;
            x += (dxL / len) * HAND_SETTINGS.lensPush * lensF;
            y += (dyL / len) * HAND_SETTINGS.lensPush * lensF;
          }

          const insideInner =
            avoid &&
            x >= avoid.innerLeft &&
            x <= avoid.innerRight &&
            y >= avoid.innerTop &&
            y <= avoid.innerBottom;

          const insideOuter =
            !insideInner &&
            avoid &&
            x >= avoid.outerLeft &&
            x <= avoid.outerRight &&
            y >= avoid.outerTop &&
            y <= avoid.outerBottom;

          if (insideInner) {
            stampCircle(softTextPath, x, y, r * 0.82);
          } else if (insideOuter) {
            stampCircle(featherTextPath, x, y, r * 0.9);
          } else if (lensF > 0.55 && tone > 0.62) {
            stampCircle(accentPath, x, y, r);
          } else {
            stampCircle(mainPath, x, y, r);
          }
        }
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // Subtle ink directly behind text preserves crisp readability
      ctx.fillStyle = 'rgba(23, 23, 23, 0.11)';
      ctx.fill(softTextPath);

      // Smooth feather ring transitioning back into full halftone contrast
      ctx.fillStyle = 'rgba(23, 23, 23, 0.23)';
      ctx.fill(featherTextPath);

      // Primary byT ink halftone hand dots
      ctx.fillStyle = 'rgba(23, 23, 23, 0.38)';
      ctx.fill(mainPath);

      // Sparing burnt-orange nuance at active lens focal highlights
      ctx.fillStyle = 'rgba(217, 91, 53, 0.42)';
      ctx.fill(accentPath);
    };

    let inView = typeof IntersectionObserver === 'undefined';
    let tabVisible = typeof document === 'undefined' ? true : !document.hidden;
    const isMobileWidth = () => window.innerWidth < 768;
    const permit = () =>
      alive && inView && tabVisible && !eng.reduce && !isMobileWidth();

    let raf = 0;
    let last = 0;
    let clock = 0;

    const frame = (now) => {
      raf = 0;
      if (!permit()) return;
      const dt = last ? Math.min(0.1, (now - last) / 1000) : 0;
      last = now;
      clock = (clock + dt) % HAND_SETTINGS.loopSeconds;
      paint(clock, false, dt);
      raf = window.requestAnimationFrame(frame);
    };

    const park = () => {
      if (raf) window.cancelAnimationFrame(raf);
      raf = 0;
      last = 0;
    };

    const wake = () => {
      if (raf || !permit()) return;
      last = 0;
      raf = window.requestAnimationFrame(frame);
    };

    const still = () => paint(0, true, 0);
    const kick = () => {
      if (eng.reduce || isMobileWidth()) still();
      else if (!raf && permit()) wake();
    };

    relayout();

    const ro =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => {
            relayout();
            if (eng.reduce || isMobileWidth()) {
              park();
              still();
            } else {
              wake();
            }
          })
        : null;
    ro?.observe(root);
    if (avoidRefLatest.current?.current) {
      ro?.observe(avoidRefLatest.current.current);
    }

    const io =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            (entries) => {
              inView = entries.some((entry) => entry.isIntersecting);
              if (inView) wake();
              else park();
            },
            { rootMargin: '80px' }
          )
        : null;
    io?.observe(root);

    const onVis = () => {
      tabVisible = !document.hidden;
      if (tabVisible) wake();
      else park();
    };
    document.addEventListener('visibilitychange', onVis);

    const onMotion = () => {
      eng.reduce = !!motionMq?.matches;
      if (eng.reduce) {
        park();
        still();
      } else {
        wake();
      }
    };
    motionMq?.addEventListener?.('change', onMotion);

    const onPointerCap = () => {
      eng.allowHoverLens = finePointerMq ? finePointerMq.matches : true;
    };
    finePointerMq?.addEventListener?.('change', onPointerCap);

    // Track pointer via window so overlayed text never blocks the interactive lens
    const onMove = (ev) => {
      if (ev.pointerType === 'touch' || !eng.allowHoverLens || eng.reduce) {
        return;
      }
      const rect = root.getBoundingClientRect();
      if (!rect.width || !rect.height) return;

      const x = ((ev.clientX - rect.left) * eng.W) / rect.width;
      const y = ((ev.clientY - rect.top) * eng.H) / rect.height;
      const inside = x >= 0 && x <= eng.W && y >= 0 && y <= eng.H;

      if (inside) {
        if (!eng.pointer.inside && eng.lensAmt < 0.02) {
          eng.lensX = x;
          eng.lensY = y;
        }
        eng.pointer.x = x;
        eng.pointer.y = y;
        eng.pointer.inside = true;
      } else {
        eng.pointer.inside = false;
      }
    };

    const onWindowLeave = () => {
      eng.pointer.inside = false;
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('mouseleave', onWindowLeave);

    loadLocalImage(src).then((img) => {
      if (!alive || !img) return;
      eng.tiles = SHEET_CROPS.map((crop) => cutTile(img, crop));
      eng.introT = 0;
      kick();
    });

    return () => {
      alive = false;
      park();
      ro?.disconnect();
      io?.disconnect();
      document.removeEventListener('visibilitychange', onVis);
      motionMq?.removeEventListener?.('change', onMotion);
      finePointerMq?.removeEventListener?.('change', onPointerCap);
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('mouseleave', onWindowLeave);
      eng.tiles = null;
      eng.fctx = null;
      eng.field = null;
    };
  }, [src]);

  return (
    <div
      ref={rootRef}
      aria-hidden="true"
      className={`pointer-events-none select-none overflow-hidden ${className}`}
    >
      <canvas ref={canvasRef} className="block w-full h-full" />
    </div>
  );
}
