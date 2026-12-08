import { ROOM_DIMENSIONS, ROOM_HOTSPOTS } from '../data/roomHotspots.js';

/**
 * Interactive SVG layer aligned 1:1 with the 2717x1529 room illustration.
 * Renders isolated burnt-orange (#D95B35) ink overlays beneath invisible hit paths
 * so hover transitions preserve every original line, hatch, and halftone detail.
 */
export default function RoomHotspots({
  activeId,
  onActivate,
  onDeactivate,
  onSelect,
}) {
  return (
    <svg
      viewBox={`0 0 ${ROOM_DIMENSIONS.width} ${ROOM_DIMENSIONS.height}`}
      preserveAspectRatio="none"
      aria-label="Room interactive navigation areas"
      className="absolute inset-0 w-full h-full pointer-events-none"
    >
      {/* Burnt-orange recolored object overlays (never intercept pointer events) */}
      <g aria-hidden="true" className="pointer-events-none">
        {ROOM_HOTSPOTS.map((hotspot) => {
          const isActive = activeId === hotspot.id;
          const { x, y, width, height } = hotspot.overlayBox;
          return (
            <image
              key={hotspot.id}
              href={`/images/objects/${hotspot.id}.webp`}
              x={x}
              y={y}
              width={width}
              height={height}
              preserveAspectRatio="none"
              className="room-overlay-transition"
              style={{ opacity: isActive ? 1 : 0 }}
            />
          );
        })}
      </g>

      {/* Invisible interactive link polygons (ordered so small targets sit on top) */}
      {ROOM_HOTSPOTS.map((hotspot) => (
        <a
          key={hotspot.id}
          href={`/${hotspot.id}`}
          aria-label={`Open ${hotspot.label} (${hotspot.objectName})`}
          data-hotspot={hotspot.id}
          data-section={hotspot.label}
          onPointerEnter={() => onActivate(hotspot.id)}
          onPointerLeave={() => onDeactivate(hotspot.id)}
          onFocus={() => onActivate(hotspot.id)}
          onBlur={() => onDeactivate(hotspot.id)}
          onClick={(e) => {
            if (
              e.metaKey ||
              e.ctrlKey ||
              e.shiftKey ||
              e.altKey ||
              e.button !== 0
            ) {
              return;
            }
            e.preventDefault();
            onSelect(`/${hotspot.id}`);
          }}
          onKeyDown={(e) => {
            if (e.key === ' ') {
              e.preventDefault();
              onSelect(`/${hotspot.id}`);
            }
          }}
          className="hotspot-trigger pointer-events-auto cursor-pointer focus:outline-none"
        >
          <path
            d={hotspot.hitPath}
            fill="transparent"
            stroke="none"
            pointerEvents="all"
          />
          <path
            d={hotspot.visualPath}
            fill="none"
            stroke="#D95B35"
            strokeWidth="3"
            strokeDasharray="10 7"
            className="hotspot-focus-ring pointer-events-none opacity-0"
          />
        </a>
      ))}
    </svg>
  );
}
