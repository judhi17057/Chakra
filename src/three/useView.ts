/** Connects a 3D scene to a page element for as long as a component is on screen. */
import { useEffect, useRef, type RefObject } from 'react';
import { addView, ready3D, type View } from './renderer';

export function useView<V extends View & { dispose(): void }>(
  make: (el: HTMLElement) => V | null,
  key: string,
  onReady?: (view: V) => void,
): { ref: RefObject<HTMLDivElement | null>; view: RefObject<V | null> } {
  const ref = useRef<HTMLDivElement>(null);
  const view = useRef<V | null>(null);
  const latest = useRef({ make, onReady });
  useEffect(() => {
    latest.current = { make, onReady };
  });
  useEffect(() => {
    const el = ref.current;
    if (!el || !ready3D()) return;
    const v = latest.current.make(el);
    if (!v) return;
    view.current = v;
    const remove = addView(v);
    latest.current.onReady?.(v);
    return () => {
      remove();
      view.current = null;
      v.dispose();
    };
  }, [key]);
  return { ref, view };
}
