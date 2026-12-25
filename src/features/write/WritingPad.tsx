/**
 * The writing board. A little wheel follows his finger and paints the letter as it rolls.
 * Paint only shows on the letter, so whatever his hand does, the letter comes out right.
 */
import { useEffect, useRef } from 'react';
import type { Lang } from '../../content/types';
import { createTrace, space, type Pt, type Trace } from '../../learning/writing';
import { letterGuide, type Guide } from './letterGuide';

interface Props {
  letter: string;
  lang: Lang;
  colour: string;
  guide: 'strong' | 'faint';
  tolerance: number;
  still: boolean;
  /** Change this number to let the wheel show the way once. */
  show: number;
  /** The wheel writes this letter for him. */
  auto: boolean;
  onTouch: () => void;
  onDone: () => void;
}

const WHEEL = 9;

export function WritingPad(props: Props) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const latest = useRef(props);
  const showWay = useRef<() => void>(() => undefined);
  useEffect(() => {
    latest.current = props;
  });
  const { letter, lang, colour, guide: strength, tolerance, still, show, auto } = props;

  useEffect(() => {
    const el = canvas.current;
    const g = el?.getContext('2d');
    if (!el || !g) return;
    const paint = document.createElement('canvas');
    const pg = paint.getContext('2d')!;
    let guide: Guide | null = null;
    let trace: Trace | null = null;
    let gone = false;
    let finished = false;
    let frame = 0;
    /** Board units (0–100) → pixels. */
    let k = 1;
    let ox = 0;
    let oy = 0;
    let wheel: (Pt & { turn: number }) | null = null;
    let trail: Pt[] = [];
    let finger: number | null = null;
    let last: Pt | null = null;
    let swell = 0;

    const draw = () => {
      frame = 0;
      if (!guide || !trace) return;
      const { width, height } = el;
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.clearRect(0, 0, width, height);
      g.setTransform(k, 0, 0, k, ox, oy);
      guide.paint(g, finished ? colour : strength === 'strong' ? '#e6dcf6' : '#f3eefa');
      if (!finished) {
        g.setTransform(1, 0, 0, 1, 0, 0);
        g.drawImage(paint, 0, 0);
        g.setTransform(k, 0, 0, k, ox, oy);
        trace.dots.forEach((d, i) => {
          if (trace!.covered[i]) return;
          g.fillStyle = strength === 'strong' ? '#5d5180' : '#a99cc9';
          g.beginPath();
          g.arc(d.x, d.y, (strength === 'strong' ? 1.7 : 1.2) * (1 + swell), 0, 7);
          g.fill();
        });
        // Where to begin (English only, where the order of the lines is known).
        const line = guide.lines?.[trace.nextStroke()];
        if (
          line &&
          !wheel &&
          !trace.covered[trace.dots.findIndex((d) => d.stroke === trace!.nextStroke())]
        ) {
          g.fillStyle = '#3f9140';
          g.beginPath();
          g.arc(line[0]!.x, line[0]!.y, 5.4, 0, 7);
          g.fill();
        }
      }
      if (trail.length > 1) {
        g.strokeStyle = 'rgba(46, 35, 80, 0.1)';
        g.lineWidth = 5;
        g.lineCap = g.lineJoin = 'round';
        g.beginPath();
        trail.forEach((p, i) => (i ? g.lineTo(p.x, p.y) : g.moveTo(p.x, p.y)));
        g.stroke();
      }
      if (wheel) drawWheel(g, wheel);
    };
    const redraw = () => {
      if (!frame) frame = requestAnimationFrame(draw);
    };

    const size = () => {
      const box = el.getBoundingClientRect();
      if (!box.width || !box.height) return;
      const ratio = Math.min(2, window.devicePixelRatio || 1);
      const kept = document.createElement('canvas');
      const before = { k, ox, oy, w: paint.width };
      kept.width = Math.max(1, paint.width);
      kept.height = Math.max(1, paint.height);
      kept.getContext('2d')!.drawImage(paint, 0, 0);
      el.width = paint.width = Math.round(box.width * ratio);
      el.height = paint.height = Math.round(box.height * ratio);
      k = Math.min(el.width, el.height) / 100;
      ox = (el.width - 100 * k) / 2;
      oy = (el.height - 100 * k) / 2;
      if (before.w) {
        // The phone was turned: keep what he has written.
        const s = k / before.k;
        pg.setTransform(s, 0, 0, s, ox - before.ox * s, oy - before.oy * s);
        pg.drawImage(kept, 0, 0);
      }
      redraw();
    };

    /** Paint along a → b, but only where the letter is. */
    const roll = (a: Pt, b: Pt) => {
      if (!guide || !trace || finished) return;
      const stamp = document.createElement('canvas');
      stamp.width = paint.width;
      stamp.height = paint.height;
      const s = stamp.getContext('2d')!;
      s.setTransform(k, 0, 0, k, ox, oy);
      guide.paint(s, colour);
      s.globalCompositeOperation = 'destination-in';
      s.strokeStyle = '#000';
      s.lineWidth = 12 + latest.current.tolerance * 4;
      s.lineCap = 'round';
      s.beginPath();
      s.moveTo(a.x, a.y);
      s.lineTo(b.x + 0.01, b.y);
      s.stroke();
      pg.setTransform(1, 0, 0, 1, 0, 0);
      pg.drawImage(stamp, 0, 0);
      const d = Math.hypot(b.x - a.x, b.y - a.y);
      wheel = { ...b, turn: (wheel?.turn ?? 0) + ((b.x < a.x ? -1 : 1) * d) / WHEEL };
      trace.move(a, b);
      if (trace.done()) {
        finished = true;
        finger = null;
        wheel = null;
        trail = [];
        setTimeout(() => !gone && latest.current.onDone(), still ? 250 : 550);
      }
      redraw();
    };

    /** The wheel rolls along the next line by itself. With `write` it also paints. */
    let demo = 0;
    const drive = (path: Pt[][], write: boolean) => {
      cancelAnimationFrame(demo);
      const speed = write ? 2.6 : 1.1;
      let line = 0;
      let i = 0;
      const step = () => {
        if (gone || finished || (finger !== null && !write)) return;
        const l = path[line];
        if (!l) {
          wheel = null;
          redraw();
          return;
        }
        const from = l[Math.floor(i)]!;
        i = Math.min(l.length - 1, i + speed);
        const to = l[Math.floor(i)]!;
        if (write) roll(from, to);
        else {
          const d = Math.hypot(to.x - from.x, to.y - from.y);
          wheel = { ...to, turn: (wheel?.turn ?? 0) + d / WHEEL };
          redraw();
        }
        if (i >= l.length - 1) {
          line++;
          i = 0;
        }
        demo = requestAnimationFrame(step);
      };
      demo = requestAnimationFrame(step);
    };

    showWay.current = () => {
      if (!guide || !trace || finished) return;
      const line = guide.lines?.[trace.nextStroke()];
      if (line && !latest.current.still) {
        drive([space(line, 1)], false);
        return;
      }
      // Other scripts, or motion off: the waiting dots grow a little, then settle.
      swell = 0.8;
      redraw();
      setTimeout(() => {
        swell = 0;
        if (!gone) redraw();
      }, 1600);
    };

    const point = (e: PointerEvent): Pt => {
      const box = el.getBoundingClientRect();
      return {
        x: (((e.clientX - box.left) / box.width) * el.width - ox) / k,
        y: (((e.clientY - box.top) / box.height) * el.height - oy) / k,
      };
    };
    const down = (e: PointerEvent) => {
      if (finger !== null || finished || latest.current.auto) return; // a resting palm is ignored
      e.preventDefault();
      cancelAnimationFrame(demo);
      finger = e.pointerId;
      el.setPointerCapture?.(e.pointerId);
      last = point(e);
      trail = [last];
      latest.current.onTouch();
      roll(last, last);
    };
    const move = (e: PointerEvent) => {
      if (e.pointerId !== finger || !last) return;
      const steps = e.getCoalescedEvents?.() ?? [];
      const to = point(steps[steps.length - 1] ?? e);
      if (Math.hypot(to.x - last.x, to.y - last.y) < 0.6) return;
      trail = [...trail, to].slice(-26);
      roll(last, to);
      last = to;
    };
    const up = (e: PointerEvent) => {
      if (e.pointerId !== finger) return;
      finger = null;
      last = null;
      wheel = null;
      trail = [];
      latest.current.onTouch();
      redraw();
    };
    el.addEventListener('pointerdown', down);
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerup', up);
    el.addEventListener('pointercancel', up);
    const watch = new ResizeObserver(size);
    watch.observe(el);

    void letterGuide(letter, lang).then((made) => {
      if (gone) return;
      guide = made;
      trace = createTrace(made.dots, tolerance);
      el.dataset.dots = JSON.stringify(
        made.dots.map((d) => [Math.round(d.x), Math.round(d.y), d.stroke]),
      );
      size();
      if (!latest.current.auto) return;
      if (still || !made.lines) {
        // Fill it in one calm step.
        finished = true;
        redraw();
        setTimeout(() => !gone && latest.current.onDone(), 420);
      } else
        drive(
          made.lines.map((l) => space(l, 1.4)),
          true,
        );
    });
    return () => {
      gone = true;
      watch.disconnect();
      cancelAnimationFrame(frame);
      cancelAnimationFrame(demo);
      el.removeEventListener('pointerdown', down);
      el.removeEventListener('pointermove', move);
      el.removeEventListener('pointerup', up);
      el.removeEventListener('pointercancel', up);
    };
  }, [letter, lang, colour, strength, tolerance, still, auto]);

  useEffect(() => {
    if (show > 0) showWay.current();
  }, [show]);

  return <canvas className="pad" ref={canvas} role="img" aria-label={letter} data-testid="pad" />;
}

function drawWheel(g: CanvasRenderingContext2D, w: Pt & { turn: number }) {
  g.save();
  g.translate(w.x, w.y);
  g.rotate(w.turn);
  g.lineCap = 'round';
  g.fillStyle = '#fff';
  g.beginPath();
  g.arc(0, 0, WHEEL, 0, 7);
  g.fill();
  g.strokeStyle = '#2e2350';
  g.lineWidth = 3.4;
  g.stroke();
  ['#e0457b', '#ffb02e', '#62b75f', '#1a9aa8', '#7a57b8'].forEach((c, i) => {
    const a = (i / 5) * Math.PI * 2;
    g.strokeStyle = c;
    g.lineWidth = 2.2;
    g.beginPath();
    g.moveTo(0, 0);
    g.lineTo(Math.cos(a) * (WHEEL - 2.6), Math.sin(a) * (WHEEL - 2.6));
    g.stroke();
  });
  g.fillStyle = '#2e2350';
  g.beginPath();
  g.arc(0, 0, 2.2, 0, 7);
  g.fill();
  g.restore();
}
