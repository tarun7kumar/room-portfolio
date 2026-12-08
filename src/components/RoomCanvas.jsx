import { useEffect, useState } from 'react';
import RoomGuide from './RoomGuide.jsx';
import RoomHotspots from './RoomHotspots.jsx';
import RoomLabel from './RoomLabel.jsx';
import { ROOM_DIMENSIONS, ROOM_HOTSPOTS } from '../data/roomHotspots.js';

const { width: ROOM_WIDTH, height: ROOM_HEIGHT } = ROOM_DIMENSIONS;

function RotatePhoneIcon({ className = 'w-4 h-4' }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <rect x="6" y="3" width="10" height="16" rx="2" />
      <path d="M10 16h2" />
      <path d="M19 7a7 7 0 0 1 1 7.5" />
      <path d="M21.5 12.5 20 14.5l-2-1.2" />
    </svg>
  );
}

function PortraitRotateNotice({ onDismiss }) {
  return (
    <div
      role="status"
      className="w-full rounded-xl bg-paper border border-ink/20 px-3.5 py-2.5 flex items-center justify-between gap-3"
    >
      <div className="flex items-center gap-2.5 min-w-0">
        <RotatePhoneIcon className="w-4 h-4 text-accent shrink-0" />
        <div className="min-w-0">
          <p className="font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-ink leading-tight">
            TURN YOUR PHONE
          </p>
          <p className="font-sans text-[11px] text-muted leading-snug mt-0.5">
            For the best room experience, rotate your device.
          </p>
        </div>
      </div>

      <button
        type="button"
        onClick={onDismiss}
        aria-label="Dismiss rotation suggestion"
        className="shrink-0 w-6 h-6 rounded-md flex items-center justify-center font-mono text-xs text-muted hover:text-ink hover:bg-ink/5 transition-colors cursor-pointer"
      >
        ×
      </button>
    </div>
  );
}

/**
 * Full-viewport (100vw x 100dvh) edge-to-edge room stage on desktop & mobile landscape,
 * with a non-blocking portrait layout containing the full 16:9 illustration, rotate suggestion,
 * and Room Guide fallback on mobile portrait screens.
 */
export default function RoomCanvas({
  onNavigate,
  visitedList = [],
  hintDismissed = false,
  onHintDone,
}) {
  const [activeId, setActiveId] = useState(null);
  const [guideOpen, setGuideOpen] = useState(true);
  const [isCoarsePointer, setIsCoarsePointer] = useState(false);
  const [isPortraitMobile, setIsPortraitMobile] = useState(false);
  const [rotateNoticeDismissed, setRotateNoticeDismissed] = useState(false);
  const [hintFading, setHintFading] = useState(false);

  // Quietly warm object overlay cache after initial paint so first hover is instant
  useEffect(() => {
    const timer = window.setTimeout(() => {
      ROOM_HOTSPOTS.forEach((hotspot) => {
        const img = new Image();
        img.src = `/images/objects/${hotspot.id}.webp`;
      });
    }, 150);
    return () => window.clearTimeout(timer);
  }, []);

  // Track pointer modality (hover vs tap instruction) & mobile portrait layout
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return undefined;
    const coarseMq = window.matchMedia('(pointer: coarse)');
    const portraitMq = window.matchMedia(
      '(max-width: 767px) and (orientation: portrait)'
    );

    const sync = () => {
      setIsCoarsePointer(coarseMq.matches);
      setIsPortraitMobile(portraitMq.matches);
    };
    sync();

    coarseMq.addEventListener?.('change', sync);
    portraitMq.addEventListener?.('change', sync);
    return () => {
      coarseMq.removeEventListener?.('change', sync);
      portraitMq.removeEventListener?.('change', sync);
    };
  }, []);

  // Display hint once on initial room entry, fade out after ~3.5s,
  // and mark consumed at root level so returning from sections never replays it.
  useEffect(() => {
    if (hintDismissed) return undefined;

    const fadeTimer = window.setTimeout(() => {
      setHintFading(true);
    }, 3500);

    const doneTimer = window.setTimeout(() => {
      onHintDone?.();
    }, 4200);

    return () => {
      window.clearTimeout(fadeTimer);
      window.clearTimeout(doneTimer);
    };
  }, [hintDismissed, onHintDone]);

  const handleActivate = (id) => setActiveId(id);
  const handleDeactivate = (id) =>
    setActiveId((prev) => (prev === id ? null : prev));

  const stagePicture = (
    <picture className="block w-full h-full">
      <source
        type="image/avif"
        srcSet="/images/room-1280.avif 1280w, /images/room-1920.avif 1920w, /images/room-2717.avif 2717w"
        sizes="100vw"
      />
      <source
        type="image/webp"
        srcSet="/images/room-1280.webp 1280w, /images/room-1920.webp 1920w, /images/room-2717.webp 2717w"
        sizes="100vw"
      />
      <img
        src="/images/room-1920.webp"
        width={ROOM_WIDTH}
        height={ROOM_HEIGHT}
        alt="Monochrome top-down manga illustration of a developer's bedroom"
        fetchPriority="high"
        decoding="sync"
        draggable={false}
        className="block w-full h-full object-cover select-none mix-blend-multiply"
      />
    </picture>
  );

  const showHint = !hintDismissed;
  const hintText = isCoarsePointer ? 'TAP TO EXPLORE' : 'HOVER TO EXPLORE';

  if (isPortraitMobile) {
    return (
      <section
        aria-label="Illustrated bedroom workspace"
        className="relative w-full h-dvh overflow-y-auto bg-paper flex flex-col"
      >
        <div className="shrink-0 w-full pt-3 px-2 flex flex-col items-center">
          <div
            className="relative w-full aspect-[2717/1529] bg-paper shrink-0"
            onPointerLeave={() => setActiveId(null)}
          >
            {stagePicture}
            <RoomHotspots
              activeId={activeId}
              onActivate={handleActivate}
              onDeactivate={handleDeactivate}
              onSelect={onNavigate}
            />
            <RoomLabel activeId={activeId} />
          </div>
        </div>

        <div className="flex-1 px-4 pt-3 pb-20 flex flex-col gap-3">
          {!rotateNoticeDismissed && (
            <PortraitRotateNotice
              onDismiss={() => setRotateNoticeDismissed(true)}
            />
          )}

          <RoomGuide
            variant="portrait"
            activeId={activeId}
            visitedList={visitedList}
            isOpen={true}
            onToggleOpen={setGuideOpen}
            onActivate={handleActivate}
            onDeactivate={handleDeactivate}
            onSelect={onNavigate}
            showHint={showHint}
            hintFading={hintFading}
            hintText={hintText}
          />
        </div>
      </section>
    );
  }

  return (
    <section
      aria-label="Illustrated bedroom workspace"
      className="relative w-full h-dvh overflow-hidden bg-paper flex items-center justify-center"
    >
      <div
        className="room-stage bg-paper shrink-0"
        onPointerLeave={() => setActiveId(null)}
      >
        {stagePicture}
        <RoomHotspots
          activeId={activeId}
          onActivate={handleActivate}
          onDeactivate={handleDeactivate}
          onSelect={onNavigate}
        />
        <RoomLabel activeId={activeId} />
      </div>

      {/* Synchronized collapsible Room Guide */}
      <RoomGuide
        variant="floating"
        activeId={activeId}
        visitedList={visitedList}
        isOpen={guideOpen}
        onToggleOpen={setGuideOpen}
        onActivate={handleActivate}
        onDeactivate={handleDeactivate}
        onSelect={onNavigate}
        showHint={showHint}
        hintFading={hintFading}
        hintText={hintText}
      />
    </section>
  );
}
