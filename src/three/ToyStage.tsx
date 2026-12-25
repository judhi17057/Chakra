/** A 3D toy he can tap (it works) and push round with a finger (it spins). */
import { useEffect, useRef } from 'react';
import { createToyView, type ToyControls } from './toyView';
import { useView } from './useView';

interface Props {
  name: string;
  /** Change this number to make the toy work. */
  play: number;
  still: boolean;
  /** Stand it on the painted turntable. */
  table?: boolean;
  /** Called on a tap (not after a push). Omit when a surrounding button handles taps. */
  onTap?: () => void;
}

export default function ToyStage({ name, play, still, table = true, onTap }: Props) {
  const { ref, view } = useView<ToyControls>(
    (el) => createToyView(el, name, { still, table }),
    `${name}|${still}|${table}`,
  );
  const finger = useRef<{ x: number; t: number; v: number; far: number } | null>(null);
  useEffect(() => {
    if (play > 0) view.current?.play();
  }, [play, view]);

  return (
    <div
      className="stage3d"
      ref={ref}
      onPointerDown={(e) => {
        if (!onTap) return;
        e.stopPropagation(); // pushing the toy is not swiping to the next word
        e.currentTarget.setPointerCapture?.(e.pointerId);
        finger.current = { x: e.clientX, t: e.timeStamp, v: 0, far: 0 };
      }}
      onPointerMove={(e) => {
        const f = finger.current;
        if (!f) return;
        const dx = e.clientX - f.x;
        const dt = Math.max(8, e.timeStamp - f.t);
        f.far += Math.abs(dx);
        if (f.far > 8) {
          view.current?.hold(true);
          view.current?.turn(dx * 0.013);
        }
        f.v = f.v * 0.6 + (dx / dt) * 0.4;
        f.x = e.clientX;
        f.t = e.timeStamp;
      }}
      onPointerUp={(e) => {
        const f = finger.current;
        finger.current = null;
        if (!f) return;
        e.stopPropagation();
        view.current?.hold(false);
        if (f.far > 8) view.current?.push(f.v * 13);
        else onTap?.();
      }}
      onPointerCancel={() => {
        finger.current = null;
        view.current?.hold(false);
      }}
    />
  );
}
