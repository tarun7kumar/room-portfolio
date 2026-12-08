import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ROOM_DIMENSIONS, ROOM_HOTSPOTS } from '../data/roomHotspots.js';

const { width: ROOM_W, height: ROOM_H } = ROOM_DIMENSIONS;

/** Parse an SVG path string (`M x y L x y Z ...`) into an array of point sub-paths. */
function parsePathToSubpaths(d) {
  if (!d) return [];
  const subpaths = [];
  const segments = d
    .split(/(?=M)/i)
    .map((s) => s.trim())
    .filter(Boolean);

  for (const seg of segments) {
    const nums = seg.match(/-?\d+(\.\d+)?/g);
    if (!nums || nums.length < 4) continue;
    const pts = [];
    for (let i = 0; i + 1 < nums.length; i += 2) {
      pts.push({ x: Math.round(Number(nums[i])), y: Math.round(Number(nums[i + 1])) });
    }
    if (pts.length >= 2) subpaths.push(pts);
  }
  return subpaths;
}

/** Ramer-Douglas-Peucker simplification so freehand strokes yield clean SVG paths. */
function simplifyPoints(points, epsilon = 1.8) {
  if (points.length <= 2) return points;
  let maxDist = 0;
  let index = 0;
  const start = points[0];
  const end = points[points.length - 1];
  const dx = end.x - start.x;
  const dy = end.y - start.y;
  const lenSq = dx * dx + dy * dy;

  for (let i = 1; i < points.length - 1; i++) {
    const p = points[i];
    let dist;
    if (lenSq === 0) {
      dist = Math.hypot(p.x - start.x, p.y - start.y);
    } else {
      const t = Math.max(0, Math.min(1, ((p.x - start.x) * dx + (p.y - start.y) * dy) / lenSq));
      dist = Math.hypot(p.x - (start.x + t * dx), p.y - (start.y + t * dy));
    }
    if (dist > maxDist) {
      maxDist = dist;
      index = i;
    }
  }

  if (maxDist > epsilon) {
    const left = simplifyPoints(points.slice(0, index + 1), epsilon);
    const right = simplifyPoints(points.slice(index), epsilon);
    return [...left.slice(0, -1), ...right];
  }
  return [start, end];
}

function subpathsToSvgD(subpaths) {
  return subpaths
    .filter((pts) => pts.length >= 3)
    .map(
      (pts) =>
        `M ${pts.map((p, idx) => `${idx === 0 ? '' : 'L '}${Math.round(p.x)} ${Math.round(p.y)}`).join(' ')} Z`
    )
    .join(' ');
}

function computeOverlayBox(subpaths, pad = 6) {
  let minX = ROOM_W;
  let minY = ROOM_H;
  let maxX = 0;
  let maxY = 0;
  for (const pts of subpaths) {
    for (const p of pts) {
      if (p.x < minX) minX = p.x;
      if (p.y < minY) minY = p.y;
      if (p.x > maxX) maxX = p.x;
      if (p.y > maxY) maxY = p.y;
    }
  }
  const x = Math.max(0, Math.floor(minX - pad));
  const y = Math.max(0, Math.floor(minY - pad));
  const width = Math.min(ROOM_W - x, Math.ceil(maxX - minX + pad * 2));
  const height = Math.min(ROOM_H - y, Math.ceil(maxY - minY + pad * 2));
  return { x, y, width, height };
}

export default function DevBoundaryTracer() {
  const [selectedId, setSelectedId] = useState('about');
  const activeHotspot = useMemo(
    () => ROOM_HOTSPOTS.find((h) => h.id === selectedId) || ROOM_HOTSPOTS[0],
    [selectedId]
  );

  // Completed closed subpaths + currently active open/freehand points
  const [subpaths, setSubpaths] = useState(() =>
    parsePathToSubpaths(activeHotspot.visualPath)
  );
  const [draftPts, setDraftPts] = useState([]);
  const [mode, setMode] = useState('freehand'); // 'freehand' | 'polygon' | 'pan'
  const [previewTint, setPreviewTint] = useState(true);
  const [syncHitPath, setSyncHitPath] = useState(true);
  const [statusMsg, setStatusMsg] = useState('');
  const [saving, setSaving] = useState(false);

  // Viewport transform: scale & translate in screen px
  const containerRef = useRef(null);
  const [view, setView] = useState({ scale: 1, tx: 0, ty: 0 });
  const interactionRef = useRef({
    type: null, // 'freehand' | 'pan' | 'drag-vertex'
    startX: 0,
    startY: 0,
    origTx: 0,
    origTy: 0,
    subIdx: -1,
    ptIdx: -1,
  });

  // Fit and zoom comfortably around the selected object when switching tabs
  const focusOnHotspot = useCallback((hotspot) => {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const box = hotspot.overlayBox;
    const baseScale = Math.min(rect.width / ROOM_W, rect.height / ROOM_H);
    const targetZoom = Math.min(
      5,
      Math.max(1.5, Math.min((rect.width * 0.55) / (box.width * baseScale), (rect.height * 0.65) / (box.height * baseScale)))
    );
    const cx = box.x + box.width / 2;
    const cy = box.y + box.height / 2;
    const renderedW = ROOM_W * baseScale * targetZoom;
    const renderedH = ROOM_H * baseScale * targetZoom;
    const tx = rect.width / 2 - (cx / ROOM_W) * renderedW;
    const ty = rect.height / 2 - (cy / ROOM_H) * renderedH;
    setView({ scale: targetZoom, tx, ty });
  }, []);

  useEffect(() => {
    setSubpaths(parsePathToSubpaths(activeHotspot.visualPath));
    setDraftPts([]);
    setStatusMsg('');
    focusOnHotspot(activeHotspot);
  }, [activeHotspot, focusOnHotspot]);

  // Convert client mouse event to exact 2717x1529 image coordinates
  const clientToRoom = useCallback(
    (clientX, clientY) => {
      const el = containerRef.current;
      if (!el) return { x: 0, y: 0 };
      const rect = el.getBoundingClientRect();
      const baseScale = Math.min(rect.width / ROOM_W, rect.height / ROOM_H);
      const totalScale = baseScale * view.scale;
      const x = (clientX - rect.left - view.tx) / totalScale;
      const y = (clientY - rect.top - view.ty) / totalScale;
      return {
        x: Math.max(0, Math.min(ROOM_W, Math.round(x))),
        y: Math.max(0, Math.min(ROOM_H, Math.round(y))),
      };
    },
    [view]
  );

  // Wheel zoom centered on cursor
  const handleWheel = (e) => {
    e.preventDefault();
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;
    const factor = e.deltaY < 0 ? 1.18 : 1 / 1.18;
    setView((prev) => {
      const nextScale = Math.max(0.75, Math.min(8, prev.scale * factor));
      const ratio = nextScale / prev.scale;
      return {
        scale: nextScale,
        tx: mx - (mx - prev.tx) * ratio,
        ty: my - (my - prev.ty) * ratio,
      };
    });
  };

  const handlePointerDown = (e) => {
    // Middle-click or Alt+Click or Pan mode -> Pan
    if (e.button === 1 || e.button === 2 || e.altKey || mode === 'pan') {
      e.preventDefault();
      interactionRef.current = {
        type: 'pan',
        startX: e.clientX,
        startY: e.clientY,
        origTx: view.tx,
        origTy: view.ty,
      };
      return;
    }
    if (e.button !== 0) return;

    const pt = clientToRoom(e.clientX, e.clientY);

    if (mode === 'freehand') {
      interactionRef.current = { type: 'freehand' };
      setDraftPts([pt]);
    } else if (mode === 'polygon') {
      // Close polygon if clicking near first draft vertex
      if (draftPts.length >= 3) {
        const first = draftPts[0];
        if (Math.hypot(pt.x - first.x, pt.y - first.y) < 14 / view.scale) {
          setSubpaths((prev) => [...prev, draftPts]);
          setDraftPts([]);
          return;
        }
      }
      setDraftPts((prev) => [...prev, pt]);
    }
  };

  const handlePointerMove = (e) => {
    const st = interactionRef.current;
    if (!st.type) return;

    if (st.type === 'pan') {
      setView((prev) => ({
        ...prev,
        tx: st.origTx + (e.clientX - st.startX),
        ty: st.origTy + (e.clientY - st.startY),
      }));
    } else if (st.type === 'freehand') {
      const pt = clientToRoom(e.clientX, e.clientY);
      setDraftPts((prev) => {
        const last = prev[prev.length - 1];
        if (last && Math.hypot(pt.x - last.x, pt.y - last.y) < 3) return prev;
        return [...prev, pt];
      });
    } else if (st.type === 'drag-vertex') {
      const pt = clientToRoom(e.clientX, e.clientY);
      setSubpaths((prev) =>
        prev.map((sp, sIdx) =>
          sIdx === st.subIdx
            ? sp.map((p, pIdx) => (pIdx === st.ptIdx ? pt : p))
            : sp
        )
      );
    }
  };

  const handlePointerUp = () => {
    const st = interactionRef.current;
    if (st.type === 'freehand') {
      setDraftPts((prev) => {
        if (prev.length >= 4) {
          const simplified = simplifyPoints(prev, 2.0);
          if (simplified.length >= 3) {
            setSubpaths((sp) => [...sp, simplified]);
          }
        }
        return [];
      });
    }
    interactionRef.current = { type: null };
  };

  // Keyboard shortcuts: Ctrl+Z / Z undo, Enter close polygon
  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        if (draftPts.length > 0) {
          setDraftPts((prev) => prev.slice(0, -1));
        } else {
          setSubpaths((prev) => prev.slice(0, -1));
        }
      } else if (e.key === 'Enter' && draftPts.length >= 3) {
        setSubpaths((prev) => [...prev, draftPts]);
        setDraftPts([]);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [draftPts]);

  const currentD = useMemo(() => subpathsToSvgD(subpaths), [subpaths]);
  const draftD = useMemo(() => {
    if (draftPts.length === 0) return '';
    return `M ${draftPts.map((p, idx) => `${idx === 0 ? '' : 'L '}${p.x} ${p.y}`).join(' ')}`;
  }, [draftPts]);

  const handleCopyPath = async () => {
    if (!currentD) return;
    await navigator.clipboard.writeText(currentD);
    setStatusMsg('Copied SVG path to clipboard.');
  };

  const handleSaveToProject = async () => {
    if (!currentD || subpaths.length === 0) {
      setStatusMsg('Draw at least one closed shape first.');
      return;
    }
    setSaving(true);
    setStatusMsg('Saving path & regenerating overlay...');
    try {
      const overlayBox = computeOverlayBox(subpaths, 6);
      const res = await fetch('/api/dev/update-hotspot', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: activeHotspot.id,
          visualPath: currentD,
          hitPath: syncHitPath ? currentD : undefined,
          overlayBox,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to save');
      setStatusMsg(`Saved ${activeHotspot.label} & regenerated overlay (${data.sizeKb} KB).`);
    } catch (err) {
      setStatusMsg(`Error: ${err.message}`);
    } finally {
      setSaving(false);
    }
  };

  // Compute rendered image transform inside viewport container
  const rect = containerRef.current?.getBoundingClientRect();
  const baseScale = rect
    ? Math.min(rect.width / ROOM_W, rect.height / ROOM_H)
    : 0.45;
  const displayW = ROOM_W * baseScale * view.scale;
  const displayH = ROOM_H * baseScale * view.scale;

  return (
    <div className="h-dvh w-screen overflow-hidden bg-paper text-ink flex flex-col select-none">
      {/* Top Dev Toolbar */}
      <header className="shrink-0 bg-surface border-b border-concrete px-3 py-2 flex flex-wrap items-center justify-between gap-2 z-20">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="font-mono text-xs text-accent font-medium mr-1">
            TRACE MODE
          </span>
          {ROOM_HOTSPOTS.map((h) => (
            <button
              key={h.id}
              type="button"
              onClick={() => setSelectedId(h.id)}
              className={`px-2 py-1 text-xs font-sans border cursor-pointer transition-colors ${
                selectedId === h.id
                  ? 'bg-ink text-surface border-ink'
                  : 'bg-paper text-ink border-concrete hover:border-ink/40'
              }`}
            >
              <span className="font-mono text-accent mr-1">{h.index}</span>
              {h.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-1.5 text-xs">
          <button
            type="button"
            onClick={() => setMode('freehand')}
            className={`px-2.5 py-1 border cursor-pointer ${
              mode === 'freehand'
                ? 'bg-accent text-surface border-accent'
                : 'bg-paper border-concrete'
            }`}
          >
            Freehand Pen
          </button>
          <button
            type="button"
            onClick={() => setMode('polygon')}
            className={`px-2.5 py-1 border cursor-pointer ${
              mode === 'polygon'
                ? 'bg-accent text-surface border-accent'
                : 'bg-paper border-concrete'
            }`}
          >
            Click Points
          </button>
          <button
            type="button"
            onClick={() => setMode('pan')}
            className={`px-2.5 py-1 border cursor-pointer ${
              mode === 'pan'
                ? 'bg-ink text-surface border-ink'
                : 'bg-paper border-concrete'
            }`}
          >
            Pan (or Alt+Drag)
          </button>

          <span className="mx-1 text-concrete">|</span>

          <button
            type="button"
            onClick={() => {
              setSubpaths([]);
              setDraftPts([]);
            }}
            className="px-2 py-1 border border-concrete bg-paper hover:border-ink cursor-pointer"
          >
            Clear Shape
          </button>
          <button
            type="button"
            onClick={() => setSubpaths((prev) => prev.slice(0, -1))}
            className="px-2 py-1 border border-concrete bg-paper hover:border-ink cursor-pointer"
          >
            Undo Shape
          </button>
          <button
            type="button"
            onClick={() => focusOnHotspot(activeHotspot)}
            className="px-2 py-1 border border-concrete bg-paper hover:border-ink cursor-pointer"
          >
            Zoom Fit
          </button>

          <label className="inline-flex items-center gap-1 px-2 cursor-pointer">
            <input
              type="checkbox"
              checked={previewTint}
              onChange={(e) => setPreviewTint(e.target.checked)}
            />
            <span>#D95B35 Preview</span>
          </label>
          <label className="inline-flex items-center gap-1 px-2 cursor-pointer">
            <input
              type="checkbox"
              checked={syncHitPath}
              onChange={(e) => setSyncHitPath(e.target.checked)}
            />
            <span>Update Hit Area</span>
          </label>

          <button
            type="button"
            onClick={handleCopyPath}
            className="px-2.5 py-1 border border-ink bg-paper hover:bg-concrete/40 cursor-pointer font-mono"
          >
            Copy Path
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={handleSaveToProject}
            className="px-3 py-1 bg-accent text-surface border border-accent hover:opacity-90 disabled:opacity-50 cursor-pointer font-medium"
          >
            {saving ? 'Saving...' : 'Save & Apply'}
          </button>
          <a
            href="/"
            className="px-2.5 py-1 border border-ink text-ink hover:bg-ink hover:text-surface transition-colors font-mono"
          >
            View Live →
          </a>
        </div>
      </header>

      {/* Interactive Drawing Canvas */}
      <div
        ref={containerRef}
        onWheel={handleWheel}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onContextMenu={(e) => e.preventDefault()}
        className={`relative flex-1 overflow-hidden bg-paper ${
          mode === 'pan' ? 'cursor-grab active:cursor-grabbing' : 'cursor-crosshair'
        }`}
      >
        <div
          style={{
            position: 'absolute',
            left: view.tx,
            top: view.ty,
            width: displayW,
            height: displayH,
          }}
        >
          <img
            src="/images/room-2717.webp"
            alt="Room trace canvas"
            draggable={false}
            className="block w-full h-full select-none mix-blend-multiply"
          />

          <svg
            viewBox={`0 0 ${ROOM_W} ${ROOM_H}`}
            preserveAspectRatio="none"
            className="absolute inset-0 w-full h-full"
          >
            {/* Completed closed paths */}
            {currentD && (
              <path
                d={currentD}
                fill={previewTint ? '#D95B35' : 'rgba(217, 91, 53, 0.2)'}
                fillOpacity={previewTint ? 0.88 : 1}
                style={previewTint ? { mixBlendMode: 'multiply' } : undefined}
                stroke="#D95B35"
                strokeWidth={2 / view.scale}
              />
            )}

            {/* In-progress stroke / polygon */}
            {draftD && (
              <path
                d={draftD}
                fill="none"
                stroke="#171717"
                strokeWidth={2.5 / view.scale}
                strokeDasharray={`${6 / view.scale} ${4 / view.scale}`}
              />
            )}

            {/* Draggable vertex handles in polygon mode */}
            {mode === 'polygon' &&
              subpaths.map((sp, sIdx) =>
                sp.map((pt, pIdx) => (
                  <circle
                    key={`${sIdx}-${pIdx}`}
                    cx={pt.x}
                    cy={pt.y}
                    r={5 / view.scale}
                    fill="#FFFFFF"
                    stroke="#D95B35"
                    strokeWidth={2 / view.scale}
                    className="cursor-move"
                    onPointerDown={(e) => {
                      e.stopPropagation();
                      interactionRef.current = {
                        type: 'drag-vertex',
                        subIdx: sIdx,
                        ptIdx: pIdx,
                      };
                    }}
                  />
                ))
              )}
          </svg>
        </div>
      </div>

      {/* Footer Hints */}
      <footer className="shrink-0 bg-surface border-t border-concrete px-3 py-1.5 flex items-center justify-between text-xs font-mono text-muted">
        <span>
          Scroll to zoom ({view.scale.toFixed(1)}×) • Alt+Drag or Middle-Drag to pan •
          Freehand Pen traces and simplifies automatically • Ctrl+Z to undo
        </span>
        <span className="text-ink font-medium">{statusMsg}</span>
      </footer>
    </div>
  );
}
