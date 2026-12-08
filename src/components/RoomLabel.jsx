import { ROOM_DIMENSIONS, ROOM_HOTSPOTS } from '../data/roomHotspots.js';

/**
 * Editorial floating destination labels anchored in the 2717x1529 coordinate space.
 * All labels remain pointer-events-none to prevent stealing hover from adjacent objects.
 */
export default function RoomLabel({ activeId }) {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden"
    >
      {ROOM_HOTSPOTS.map((hotspot) => {
        const isActive = activeId === hotspot.id;
        const { x, y, placement } = hotspot.labelAnchor;
        const leftPct = `${(x / ROOM_DIMENSIONS.width) * 100}%`;
        const topPct = `${(y / ROOM_DIMENSIONS.height) * 100}%`;

        const transform =
          placement === 'right'
            ? isActive
              ? 'translate(0, -50%)'
              : 'translate(-4px, -50%)'
            : placement === 'left'
              ? isActive
                ? 'translate(-100%, -50%)'
                : 'translate(calc(-100% + 4px), -50%)'
              : isActive
                ? 'translate(-50%, -100%)'
                : 'translate(-50%, calc(-100% + 4px))';

        return (
          <div
            key={hotspot.id}
            style={{ left: leftPct, top: topPct, transform }}
            className={`room-label-transition absolute inline-flex items-center gap-2 whitespace-nowrap bg-paper/95 text-ink border border-ink/25 border-l-2 border-l-accent px-2.5 py-1.5 shadow-[0_1px_4px_rgba(23,23,23,0.08)] ${
              isActive ? 'opacity-100' : 'opacity-0'
            }`}
          >
            <span className="font-mono text-[10px] sm:text-[11px] font-medium tracking-wider text-accent leading-none">
              {hotspot.index}
            </span>
            <span className="font-sans text-[12px] sm:text-[13px] font-medium tracking-[-0.01em] text-ink leading-none">
              {hotspot.label}
            </span>
          </div>
        );
      })}
    </div>
  );
}
