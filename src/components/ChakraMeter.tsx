/**
 * His wheel. Every finished task lights part of a spoke; five spokes make a new ride.
 * When something is earned, a coloured bead flies to the wheel, the spoke fills, the wheel
 * turns one notch and a note plays (each spoke a little higher than the last).
 */
import { useEffect, useRef, useState } from 'react';
import { navigate } from '../app/router';
import { spokeSound } from '../audio/engine';
import { useUi } from '../i18n';
import { litSpokes, SPOKES } from '../state/melaRules';
import { useMela } from '../state/mela';
import { useSettings } from '../state/settings';

const COLOURS = ['#e0457b', '#ffb02e', '#62b75f', '#1a9aa8', '#7a57b8'];

/** One wedge of the wheel, from the hub to `fill` of the way out. */
function wedge(i: number, fill: number): string {
  const gap = 0.09;
  const a0 = (i / SPOKES) * Math.PI * 2 - Math.PI / 2 + gap;
  const a1 = ((i + 1) / SPOKES) * Math.PI * 2 - Math.PI / 2 - gap;
  const inner = 13;
  const r = inner + (40 - inner) * fill;
  const p = (a: number, d: number) =>
    `${(50 + Math.cos(a) * d).toFixed(2)} ${(50 + Math.sin(a) * d).toFixed(2)}`;
  return `M${p(a0, inner)} L${p(a0, r)} A${r} ${r} 0 0 1 ${p(a1, r)} L${p(a1, inner)} A${inner} ${inner} 0 0 0 ${p(a0, inner)} Z`;
}

export function WheelFace({ lit }: { lit: number }) {
  return (
    <svg viewBox="0 0 100 100" aria-hidden="true">
      <circle cx={50} cy={50} r={48} fill="#fff" />
      <circle cx={50} cy={50} r={45} fill="none" stroke="#c98b52" strokeWidth={6} />
      {COLOURS.map((c, i) => (
        <g key={c}>
          <path d={wedge(i, 1)} fill="#ebe4f5" />
          {lit > i && <path d={wedge(i, Math.min(1, lit - i))} fill={c} />}
        </g>
      ))}
      <circle cx={50} cy={50} r={9} fill="#ffb02e" />
      <circle cx={50} cy={50} r={3.6} fill="#fff" />
    </svg>
  );
}

export function ChakraMeter() {
  const ui = useUi();
  const mela = useMela((s) => s.shown);
  const latest = useMela((s) => s.latest);
  const still = useSettings((s) => s.settings.reduceMotion);
  const lit = litSpokes(mela);
  const [shown, setShown] = useState(lit);
  const [turns, setTurns] = useState(0);
  const el = useRef<HTMLButtonElement>(null);
  const seen = useRef(latest?.id ?? 0);

  useEffect(() => {
    if (!latest || latest.id === seen.current) {
      setShown(lit);
      return;
    }
    seen.current = latest.id;
    const before = Math.floor(litSpokes(latest.from));
    const land = () => {
      setShown(lit);
      const now = Math.floor(lit);
      if (now > before || (mela.ready > latest.from.ready && latest.from.ready === 0)) {
        setTurns((t) => t + 1);
        spokeSound(now, lit >= SPOKES);
      }
    };
    const target = el.current;
    if (still || !target?.animate) {
      land();
      return;
    }
    // The bead leaves the middle of the screen, where he was working.
    const to = target.getBoundingClientRect();
    const bead = document.createElement('div');
    bead.className = 'spoke-bead';
    bead.style.background = COLOURS[Math.min(4, Math.floor(litSpokes(latest.from)))]!;
    document.body.append(bead);
    const x0 = window.innerWidth / 2;
    const y0 = window.innerHeight * 0.45;
    const x1 = to.left + to.width / 2;
    const y1 = to.top + to.height / 2;
    const fly = bead.animate(
      [
        { transform: `translate(${x0}px, ${y0}px) scale(0.3)`, opacity: 0 },
        {
          transform: `translate(${x0}px, ${y0 - 30}px) scale(1.25)`,
          opacity: 1,
          offset: 0.35,
          easing: 'ease-in-out',
        },
        { transform: `translate(${x1}px, ${y1}px) scale(0.55)`, opacity: 1 },
      ],
      { duration: 1250, easing: 'ease-out' },
    );
    const finish = () => {
      bead.remove();
      land();
    };
    fly.onfinish = finish;
    return () => {
      fly.onfinish = null;
      fly.cancel();
      bead.remove();
      setShown(lit);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [latest?.id, lit, still]);

  const full = mela.ready > 0 && shown >= SPOKES;
  return (
    <button
      ref={el}
      type="button"
      className={`meter${full ? ' full' : ''}`}
      aria-label={full ? ui.mela.build : `${ui.mela.title}: ${Math.floor(lit)}/${SPOKES}`}
      onClick={() => navigate(mela.ready > 0 ? '/build' : '/mela')}
      data-testid="meter"
      data-lit={lit.toFixed(2)}
    >
      <span className="face" style={{ transform: `rotate(${turns * 72}deg)` }}>
        <WheelFace lit={shown} />
      </span>
    </button>
  );
}
