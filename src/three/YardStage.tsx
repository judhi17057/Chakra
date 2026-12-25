/** The building yard on a page: five pieces, one ride. */
import { useEffect, useRef } from 'react';
import type { RideId } from '../state/melaRules';
import { useView } from './useView';
import { createYardView, type YardView } from './yard';

interface Props {
  ride: RideId;
  still: boolean;
  /** How many pieces should be in place (buttons can place pieces too). */
  placed: number;
  hint: number;
  speed: number;
  /** He touched a piece lying in the yard. */
  onPiece: () => void;
}

export default function YardStage({ ride, still, placed, hint, speed, onPiece }: Props) {
  const { ref, view } = useView<YardView>(
    (el) => createYardView(el, ride, still),
    `${ride}|${still}`,
  );
  const done = useRef(0);
  const finger = useRef<{ x: number; far: number; piece: number | null } | null>(null);
  const picked = useRef<number | undefined>(undefined);

  useEffect(() => {
    while (view.current && done.current < placed) {
      done.current = view.current.place(picked.current);
      picked.current = undefined;
    }
  }, [placed, view]);
  useEffect(() => {
    if (hint > 0) view.current?.hint();
  }, [hint, view]);
  useEffect(() => view.current?.setSpeed(speed), [speed, view]);

  const spot = (e: React.PointerEvent) => {
    const b = e.currentTarget.getBoundingClientRect();
    return (
      view.current?.pick((e.clientX - b.left) / b.width, (e.clientY - b.top) / b.height) ?? null
    );
  };
  return (
    <div
      className="stage3d"
      ref={ref}
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture?.(e.pointerId);
        finger.current = { x: e.clientX, far: 0, piece: spot(e) };
      }}
      onPointerMove={(e) => {
        const f = finger.current;
        if (!f) return;
        const dx = e.clientX - f.x;
        f.far += Math.abs(dx);
        f.x = e.clientX;
        if (f.piece === null) view.current?.spinBy(dx);
      }}
      onPointerUp={() => {
        const f = finger.current;
        finger.current = null;
        if (f?.piece == null) return;
        picked.current = f.piece;
        onPiece();
      }}
      onPointerCancel={() => (finger.current = null)}
    />
  );
}
