/** His mela island on a page. */
import { useEffect, useRef } from 'react';
import type { RideId } from '../state/melaRules';
import { createMelaView, type MelaView } from './mela';
import { useView } from './useView';

interface Props {
  rides: RideId[];
  extras: number;
  still: boolean;
  dusk?: boolean;
  arriving?: RideId | null;
  focus?: RideId | null;
  speed?: number;
  /** Tapped a ride (or the grass: null). */
  onPick?: (id: RideId | null) => void;
}

export default function MelaStage({
  rides,
  extras,
  still,
  dusk,
  arriving,
  focus,
  speed,
  onPick,
}: Props) {
  const { ref, view } = useView<MelaView>(
    (el) => createMelaView(el, { rides, extras, still, dusk, arriving }),
    `${rides.join()}|${extras}|${still}|${!!dusk}`,
  );
  const finger = useRef<{ x: number; t: number; v: number; far: number } | null>(null);
  useEffect(() => {
    if (focus !== undefined) view.current?.focus(focus);
  }, [focus, view]);
  useEffect(() => {
    if (speed !== undefined && focus) view.current?.setSpeed(speed);
  }, [speed, focus, view]);

  return (
    <div
      className="stage3d"
      ref={ref}
      onPointerDown={(e) => {
        if (!onPick) return;
        e.currentTarget.setPointerCapture?.(e.pointerId);
        finger.current = { x: e.clientX, t: e.timeStamp, v: 0, far: 0 };
      }}
      onPointerMove={(e) => {
        const f = finger.current;
        if (!f) return;
        const dx = e.clientX - f.x;
        f.far += Math.abs(dx);
        if (f.far > 8) view.current?.drag(dx);
        f.v = f.v * 0.6 + (dx / Math.max(8, e.timeStamp - f.t)) * 400;
        f.x = e.clientX;
        f.t = e.timeStamp;
      }}
      onPointerUp={(e) => {
        const f = finger.current;
        finger.current = null;
        if (!f) return;
        view.current?.release(f.far > 8 ? f.v : 0);
        if (f.far <= 8) {
          const b = e.currentTarget.getBoundingClientRect();
          onPick?.(
            view.current?.pick((e.clientX - b.left) / b.width, (e.clientY - b.top) / b.height) ??
              null,
          );
        }
      }}
      onPointerCancel={() => {
        finger.current = null;
        view.current?.release(0);
      }}
    />
  );
}
