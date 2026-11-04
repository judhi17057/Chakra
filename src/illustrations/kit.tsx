/**
 * Drawing kit shared by all illustrations.
 * Every picture is drawn on a 100 x 100 grid in a flat, calm style:
 * soft pastel fills, one dark rounded outline, no tiny details.
 */
import type { CSSProperties, ReactNode } from 'react';

export const C = {
  ink: '#34404f',
  white: '#ffffff',
  paper: '#fffaf0',
  grey: '#c5ccd6',
  greyLight: '#e8ecf1',
  greyDark: '#8a94a3',
  steel: '#d7dde5',
  blue: '#7fb3e6',
  blueLight: '#cfe5f7',
  blueDark: '#4f86c0',
  teal: '#6cc4b8',
  mint: '#c4ebe2',
  green: '#8cc97a',
  greenLight: '#d6efcc',
  greenDark: '#5a9a4c',
  yellow: '#f6d365',
  yellowLight: '#fff1c2',
  orange: '#f2a65a',
  peach: '#fbd6b0',
  red: '#e8887b',
  redDark: '#c9655a',
  pink: '#f4b6c2',
  purple: '#b39ddb',
  lavender: '#e3dcf5',
  brown: '#a9744f',
  tan: '#e0b98b',
  cream: '#fff4d6',
  skin: '#c98e62',
  skinLight: '#d9a57a',
  skinDark: '#a8714b',
  hair: '#2f2a28',
  hairGrey: '#b9b9b9',
} as const;

/** Standard outline. Spread onto shapes: <circle {...L} /> */
export const L = {
  stroke: C.ink,
  strokeWidth: 2.5,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
} as const;

/** Thin outline for small details. */
export const T = { ...L, strokeWidth: 1.8 } as const;

/** No fill, outline only. */
export const O = { ...L, fill: 'none' } as const;

/** Rotation centre for a spinning group, in grid units. */
export const origin = (x: number, y: number): CSSProperties => ({
  transformOrigin: `${x}px ${y}px`,
});

/** A group that spins when the picture is animated. */
export function Spin({
  x,
  y,
  children,
  slow,
}: {
  x: number;
  y: number;
  children: ReactNode;
  slow?: boolean;
}) {
  return (
    <g className={slow ? 'spin spin-slow' : 'spin'} style={origin(x, y)}>
      {children}
    </g>
  );
}

/** A spoked wheel. Used by vehicles, the wheel word and rewards. */
export function Wheel({
  x,
  y,
  r,
  spokes = 5,
  rim = C.grey,
}: {
  x: number;
  y: number;
  r: number;
  spokes?: number;
  rim?: string;
}) {
  const lines = [];
  for (let i = 0; i < spokes; i++) {
    const a = (i * 2 * Math.PI) / spokes;
    lines.push(
      <line
        key={i}
        x1={x}
        y1={y}
        x2={x + Math.cos(a) * r * 0.62}
        y2={y + Math.sin(a) * r * 0.62}
        {...T}
      />,
    );
  }
  return (
    <Spin x={x} y={y}>
      <circle cx={x} cy={y} r={r} fill={C.ink} />
      <circle cx={x} cy={y} r={r * 0.68} fill={rim} {...T} />
      {lines}
      <circle cx={x} cy={y} r={r * 0.18} fill={C.white} {...T} />
    </Spin>
  );
}

/** Three fan blades around a hub (ceiling fan seen from below). */
export function FanBlades({
  x,
  y,
  len = 22,
  fill = C.blue,
}: {
  x: number;
  y: number;
  len?: number;
  fill?: string;
}) {
  return (
    <Spin x={x} y={y}>
      {[60, 180, 300].map((a) => (
        <ellipse
          key={a}
          cx={x}
          cy={y - len}
          rx={len * 0.42}
          ry={len}
          fill={fill}
          {...L}
          transform={`rotate(${a} ${x} ${y})`}
        />
      ))}
    </Spin>
  );
}

/** A water drop. */
export function Drop({
  x,
  y,
  s = 1,
  fill = C.blue,
}: {
  x: number;
  y: number;
  s?: number;
  fill?: string;
}) {
  return (
    <path
      d={`M${x} ${y - 8 * s} C ${x} ${y - 8 * s} ${x - 5.5 * s} ${y - 1 * s} ${x - 5.5 * s} ${y + 2.5 * s} A ${5.5 * s} ${5.5 * s} 0 0 0 ${x + 5.5 * s} ${y + 2.5 * s} C ${x + 5.5 * s} ${y - 1 * s} ${x} ${y - 8 * s} ${x} ${y - 8 * s} Z`}
      fill={fill}
      {...T}
    />
  );
}

/** A soap bubble with a shine. */
export function Bubble({ x, y, r }: { x: number; y: number; r: number }) {
  return (
    <g>
      <circle cx={x} cy={y} r={r} fill={C.blueLight} fillOpacity={0.7} {...T} />
      <path
        d={`M${x - r * 0.5} ${y - r * 0.2} A ${r * 0.55} ${r * 0.55} 0 0 1 ${x - r * 0.1} ${y - r * 0.55}`}
        stroke={C.white}
        strokeWidth={2}
        strokeLinecap="round"
        fill="none"
      />
    </g>
  );
}

export type Hair = 'short' | 'long' | 'bun' | 'plaits' | 'tuft' | 'bald' | 'none';

export interface FaceProps {
  x?: number;
  y?: number;
  r?: number;
  skin?: string;
  hair?: Hair;
  hairColor?: string;
  mood?:
    | 'smile'
    | 'happy'
    | 'sad'
    | 'angry'
    | 'scared'
    | 'tired'
    | 'calm'
    | 'neutral'
    | 'open'
    | 'teeth'
    | 'yum';
  bindi?: boolean;
  glasses?: boolean;
  moustache?: boolean;
  beard?: boolean;
  ears?: boolean;
  glow?: 'eyes' | 'nose' | 'mouth' | 'ears' | 'hair' | 'head';
}

/** A friendly round face. Used for people, feelings and the body. */
export function Face({
  x = 50,
  y = 50,
  r = 30,
  skin = C.skin,
  hair = 'short',
  hairColor = C.hair,
  mood = 'smile',
  bindi,
  glasses,
  moustache,
  beard,
  ears = true,
  glow,
}: FaceProps) {
  const ex = r * 0.36;
  const ey = y - r * 0.08;
  const glowSpot = (cx: number, cy: number, gr: number) => (
    <circle cx={cx} cy={cy} r={gr} fill={C.yellow} fillOpacity={0.55} />
  );
  const eye = (cx: number) => {
    switch (mood) {
      case 'tired':
      case 'calm':
        return <path d={`M${cx - 4} ${ey} Q ${cx} ${ey + 3.5} ${cx + 4} ${ey}`} {...O} />;
      case 'scared':
        return (
          <g>
            <circle cx={cx} cy={ey} r={4.2} fill={C.white} {...T} />
            <circle cx={cx} cy={ey} r={1.8} fill={C.ink} />
          </g>
        );
      case 'happy':
        return <path d={`M${cx - 4} ${ey + 1} Q ${cx} ${ey - 4} ${cx + 4} ${ey + 1}`} {...O} />;
      default:
        return <circle cx={cx} cy={ey} r={2.8} fill={C.ink} />;
    }
  };
  const my = y + r * 0.42;
  const mouth = () => {
    switch (mood) {
      case 'happy':
        return (
          <path
            d={`M${x - 10} ${my - 3} Q ${x} ${my + 9} ${x + 10} ${my - 3} Z`}
            fill={C.white}
            {...T}
          />
        );
      case 'teeth':
        return (
          <g>
            <path
              d={`M${x - 12} ${my - 4} Q ${x} ${my + 10} ${x + 12} ${my - 4} Z`}
              fill={C.white}
              {...T}
            />
            <line x1={x - 4} y1={my - 3} x2={x - 4} y2={my + 2} {...T} />
            <line x1={x + 4} y1={my - 3} x2={x + 4} y2={my + 2} {...T} />
          </g>
        );
      case 'sad':
        return <path d={`M${x - 8} ${my + 3} Q ${x} ${my - 4} ${x + 8} ${my + 3}`} {...O} />;
      case 'angry':
        return <path d={`M${x - 7} ${my + 1} L ${x + 7} ${my + 1}`} {...O} />;
      case 'scared':
      case 'open':
        return <ellipse cx={x} cy={my + 1} rx={4.5} ry={5.5} fill={C.redDark} {...T} />;
      case 'tired':
        return <ellipse cx={x} cy={my + 1} rx={3.5} ry={4.5} fill={C.redDark} {...T} />;
      case 'neutral':
        return <path d={`M${x - 6} ${my} L ${x + 6} ${my}`} {...O} />;
      case 'yum':
        return (
          <g>
            <path d={`M${x - 9} ${my - 2} Q ${x} ${my + 7} ${x + 9} ${my - 2}`} {...O} />
            <ellipse cx={x + 5} cy={my + 2.5} rx={3} ry={2.4} fill={C.pink} {...T} />
          </g>
        );
      default:
        return <path d={`M${x - 9} ${my - 2} Q ${x} ${my + 7} ${x + 9} ${my - 2}`} {...O} />;
    }
  };
  return (
    <g>
      {glow === 'head' && <circle cx={x} cy={y - 2} r={r + 9} fill={C.yellow} fillOpacity={0.4} />}
      {hair === 'long' && (
        <path
          d={`M${x - r - 2} ${y + r * 0.9} Q ${x - r - 6} ${y - r * 0.6} ${x} ${y - r - 4} Q ${x + r + 6} ${y - r * 0.6} ${x + r + 2} ${y + r * 0.9} Z`}
          fill={hairColor}
          {...L}
        />
      )}
      {hair === 'plaits' && (
        <g>
          <path
            d={`M${x - r + 2} ${y} q -6 18 -2 30`}
            stroke={hairColor}
            strokeWidth={7}
            strokeLinecap="round"
            fill="none"
          />
          <path
            d={`M${x + r - 2} ${y} q 6 18 2 30`}
            stroke={hairColor}
            strokeWidth={7}
            strokeLinecap="round"
            fill="none"
          />
        </g>
      )}
      {hair === 'bun' && <circle cx={x} cy={y - r - 4} r={r * 0.32} fill={hairColor} {...L} />}
      {ears && (
        <g>
          {glow === 'ears' && glowSpot(x - r, y + 2, 9)}
          {glow === 'ears' && glowSpot(x + r, y + 2, 9)}
          <ellipse cx={x - r} cy={y + 2} rx={5} ry={7} fill={skin} {...L} />
          <ellipse cx={x + r} cy={y + 2} rx={5} ry={7} fill={skin} {...L} />
        </g>
      )}
      <circle cx={x} cy={y} r={r} fill={skin} {...L} />
      {glow === 'hair' && (
        <ellipse
          cx={x}
          cy={y - r * 0.7}
          rx={r * 1.05}
          ry={r * 0.55}
          fill={C.yellow}
          fillOpacity={0.55}
        />
      )}
      {(hair === 'short' || hair === 'long' || hair === 'bun' || hair === 'plaits') && (
        <path
          d={`M${x - r} ${y - 2} Q ${x - r} ${y - r - 2} ${x} ${y - r} Q ${x + r} ${y - r - 2} ${x + r} ${y - 2} Q ${x + r * 0.5} ${y - r * 0.55} ${x} ${y - r * 0.62} Q ${x - r * 0.5} ${y - r * 0.55} ${x - r} ${y - 2} Z`}
          fill={hairColor}
          {...L}
        />
      )}
      {hair === 'tuft' && (
        <path d={`M${x - 4} ${y - r + 1} q 2 -9 6 -7 q -3 3 0 7`} fill={hairColor} {...T} />
      )}
      {hair === 'bald' && (
        <path
          d={`M${x - r + 1} ${y - 4} q -2 -10 5 -14 M${x + r - 1} ${y - 4} q 2 -10 -5 -14`}
          stroke={hairColor}
          strokeWidth={4}
          strokeLinecap="round"
          fill="none"
        />
      )}
      {glow === 'eyes' && glowSpot(x - ex, ey, 8)}
      {glow === 'eyes' && glowSpot(x + ex, ey, 8)}
      {glow === 'nose' && glowSpot(x, y + r * 0.15, 8)}
      {glow === 'mouth' && glowSpot(x, my + 1, 11)}
      {mood === 'angry' && (
        <g>
          <line x1={x - ex - 5} y1={ey - 8} x2={x - ex + 4} y2={ey - 5} {...L} />
          <line x1={x + ex + 5} y1={ey - 8} x2={x + ex - 4} y2={ey - 5} {...L} />
        </g>
      )}
      {mood === 'sad' && (
        <path
          d={`M${x - ex - 4} ${ey - 7} L ${x - ex + 4} ${ey - 9} M${x + ex + 4} ${ey - 7} L ${x + ex - 4} ${ey - 9}`}
          {...O}
        />
      )}
      {eye(x - ex)}
      {eye(x + ex)}
      {glasses && (
        <g>
          <circle cx={x - ex} cy={ey} r={6.5} fill="none" {...T} />
          <circle cx={x + ex} cy={ey} r={6.5} fill="none" {...T} />
          <line x1={x - ex + 6.5} y1={ey} x2={x + ex - 6.5} y2={ey} {...T} />
        </g>
      )}
      <path d={`M${x} ${y + r * 0.02} q -2.5 6 0.5 7`} {...O} strokeWidth={2} />
      {(mood === 'smile' || mood === 'happy' || mood === 'calm') && (
        <g>
          <circle cx={x - r * 0.6} cy={y + r * 0.3} r={3.6} fill={C.pink} fillOpacity={0.8} />
          <circle cx={x + r * 0.6} cy={y + r * 0.3} r={3.6} fill={C.pink} fillOpacity={0.8} />
        </g>
      )}
      {moustache && (
        <path
          d={`M${x - 9} ${my - 4} Q ${x - 4} ${my - 8} ${x} ${my - 5} Q ${x + 4} ${my - 8} ${x + 9} ${my - 4} Q ${x} ${my - 3} ${x - 9} ${my - 4} Z`}
          fill={hairColor}
          {...T}
        />
      )}
      {beard && (
        <path
          d={`M${x - r + 4} ${y + 6} Q ${x} ${y + r + 14} ${x + r - 4} ${y + 6} Q ${x} ${y + r * 0.9} ${x - r + 4} ${y + 6} Z`}
          fill={hairColor}
          {...T}
        />
      )}
      {mouth()}
      {bindi && <circle cx={x} cy={ey - 9} r={2.2} fill={C.redDark} />}
    </g>
  );
}

/** Shoulders under a face. */
export function Shoulders({
  x = 50,
  y = 84,
  w = 56,
  fill = C.teal,
}: {
  x?: number;
  y?: number;
  w?: number;
  fill?: string;
}) {
  return (
    <path
      d={`M${x - w / 2} 100 Q ${x - w / 2} ${y - 6} ${x} ${y - 8} Q ${x + w / 2} ${y - 6} ${x + w / 2} 100 Z`}
      fill={fill}
      {...L}
    />
  );
}

/** An open hand (palm facing us). */
export function Hand({
  x = 50,
  y = 55,
  s = 1,
  fill = C.skin,
  rotate = 0,
}: {
  x?: number;
  y?: number;
  s?: number;
  fill?: string;
  rotate?: number;
}) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rotate}) scale(${s})`}>
      <path
        d="M-14 6 L-14 -14 Q-14 -19 -10 -19 Q-6 -19 -6 -14 L-6 -24 Q-6 -29 -2 -29 Q2 -29 2 -24 L2 -22 Q2 -27 6 -27 Q10 -27 10 -22 L10 -16 Q10 -20 14 -20 Q18 -20 18 -15 L18 8 Q18 24 2 24 Q-8 24 -14 16 L-24 2 Q-27 -2 -23 -5 Q-19 -7 -16 -3 Z"
        fill={fill}
        {...L}
      />
    </g>
  );
}

/** Soft sparkle lines around something (used for "on", "clean", rewards). */
export function Rays({
  x,
  y,
  r,
  n = 8,
  len = 6,
}: {
  x: number;
  y: number;
  r: number;
  n?: number;
  len?: number;
}) {
  const out = [];
  for (let i = 0; i < n; i++) {
    const a = (i * 2 * Math.PI) / n;
    out.push(
      <line
        key={i}
        x1={x + Math.cos(a) * r}
        y1={y + Math.sin(a) * r}
        x2={x + Math.cos(a) * (r + len)}
        y2={y + Math.sin(a) * (r + len)}
        {...L}
        stroke={C.orange}
      />,
    );
  }
  return <g>{out}</g>;
}
