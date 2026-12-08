import { useEffect, useState } from 'react';
import RoomHotspots from './RoomHotspots.jsx';
import RoomLabel from './RoomLabel.jsx';
import { ROOM_DIMENSIONS, ROOM_HOTSPOTS } from '../data/roomHotspots.js';

const { width: ROOM_WIDTH, height: ROOM_HEIGHT } = ROOM_DIMENSIONS;

/**
 * Full-viewport (100vw x 100dvh) edge-to-edge room stage.
 * Uses CSS `.room-stage` sizing so desktop/laptop viewports fill 100% edge-to-edge
 * without side gaps or stretching, while keeping exact 2717:1529 coordinates aligned
 * across the base artwork, burnt-orange hover overlays, and floating labels.
 */
export default function RoomCanvas({ onNavigate }) {
  const [activeId, setActiveId] = useState(null);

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

  const handleActivate = (id) => setActiveId(id);
  const handleDeactivate = (id) =>
    setActiveId((prev) => (prev === id ? null : prev));

  return (
    <section
      aria-label="Illustrated bedroom workspace"
      className="relative w-full h-dvh overflow-hidden bg-paper flex items-center justify-center"
    >
      <div
        className="room-stage bg-paper shrink-0"
        onPointerLeave={() => setActiveId(null)}
      >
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
        <RoomHotspots
          activeId={activeId}
          onActivate={handleActivate}
          onDeactivate={handleDeactivate}
          onSelect={onNavigate}
        />
        <RoomLabel activeId={activeId} />
      </div>
    </section>
  );
}
