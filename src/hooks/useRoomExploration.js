import { useCallback, useState } from 'react';
import { ROOM_HOTSPOTS } from '../data/roomHotspots.js';

const VISITED_STORAGE_KEY = 'byt_visited_sections_v1';

const VALID_HOTSPOT_IDS = new Set(ROOM_HOTSPOTS.map((item) => item.id));

function readVisitedIds() {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(VISITED_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (id) => typeof id === 'string' && VALID_HOTSPOT_IDS.has(id)
    );
  } catch {
    return [];
  }
}

export function resolveHotspotIdFromPath(path) {
  if (!path || path === '/') return null;
  if (path === '/projects/all') return 'projects';
  const cleaned = path.replace(/^\/+|\/+$/g, '');
  return VALID_HOTSPOT_IDS.has(cleaned) ? cleaned : null;
}

/**
 * Persists explored room sections in localStorage and tracks whether the temporary
 * in-room hint has been displayed this session so returning from a section never replays it.
 */
export function useRoomExploration() {
  const [visitedList, setVisitedList] = useState(readVisitedIds);
  const [hintDismissed, setHintDismissed] = useState(false);

  const markHintDone = useCallback(() => {
    setHintDismissed(true);
  }, []);

  const markVisited = useCallback((id) => {
    if (!id || !VALID_HOTSPOT_IDS.has(id)) return;
    setVisitedList((prev) => {
      if (prev.includes(id)) return prev;
      const next = [...prev, id];
      try {
        window.localStorage.setItem(VISITED_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage failures in restricted contexts
      }
      return next;
    });
  }, []);

  return {
    visitedList,
    markVisited,
    hintDismissed,
    markHintDone,
  };
}
