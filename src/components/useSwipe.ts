/** Horizontal swipe detection with pointer events (finger, stylus or mouse). */
import { useRef } from 'react';

export function useSwipe(onLeft: () => void, onRight: () => void, threshold = 60) {
  const start = useRef<{ x: number; y: number } | null>(null);
  return {
    onPointerDown: (e: React.PointerEvent) => {
      start.current = { x: e.clientX, y: e.clientY };
    },
    onPointerUp: (e: React.PointerEvent) => {
      const s = start.current;
      start.current = null;
      if (!s) return;
      const dx = e.clientX - s.x;
      const dy = e.clientY - s.y;
      if (Math.abs(dx) < threshold || Math.abs(dx) < Math.abs(dy) * 1.5) return;
      if (dx < 0) onLeft();
      else onRight();
    },
    onPointerCancel: () => {
      start.current = null;
    },
  };
}

/** True when the last pointer-up was the end of a swipe (so the tap handler can ignore it). */
export function movedFar(
  a: { x: number; y: number } | null,
  e: { clientX: number; clientY: number },
  px = 20,
): boolean {
  if (!a) return false;
  return Math.abs(e.clientX - a.x) > px || Math.abs(e.clientY - a.y) > px;
}
