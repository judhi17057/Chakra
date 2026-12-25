/** Pictures for the home-screen tiles. Kept small: this file is part of the first load. */
import type { TileId } from '../content/types';
import { C, FanBlades, L, O, T } from './kit';
import type { Drawing } from './types';

export const tileDrawings: Record<TileId, Drawing> = {
  talk: () => (
    <g>
      <path
        d="M12 22 Q12 12 22 12 L78 12 Q88 12 88 22 L88 62 Q88 72 78 72 L40 72 L22 88 L26 72 L22 72 Q12 72 12 62 Z"
        fill={C.lavender}
        {...L}
      />
      <circle cx={34} cy={42} r={5} fill={C.purple} />
      <circle cx={50} cy={42} r={5} fill={C.purple} />
      <circle cx={66} cy={42} r={5} fill={C.purple} />
    </g>
  ),
  words: () => (
    <g>
      <rect x={18} y={10} width={64} height={80} rx={8} fill={C.white} {...L} />
      <rect x={26} y={18} width={48} height={42} rx={4} fill={C.blueLight} {...T} />
      <FanBlades x={50} y={40} len={10} />
      <circle cx={50} cy={40} r={4} fill={C.white} {...T} />
      <rect x={30} y={68} width={40} height={8} rx={4} fill={C.grey} />
    </g>
  ),
  choices: () => (
    <g>
      <rect x={6} y={22} width={40} height={56} rx={6} fill={C.white} {...L} />
      <rect x={54} y={22} width={40} height={56} rx={6} fill={C.white} {...L} />
      <path
        d="M26 34 C26 34 14 50 14 58 A12 12 0 0 0 38 58 C38 50 26 34 26 34 Z"
        fill={C.blue}
        {...T}
      />
      <path d="M62 40 L86 40 L82 70 L66 70 Z" fill={C.orange} {...T} />
    </g>
  ),
  sentences: () => (
    <g>
      <rect x={4} y={34} width={28} height={32} rx={5} fill={C.yellowLight} {...L} />
      <rect x={36} y={34} width={28} height={32} rx={5} fill={C.greenLight} {...L} />
      <rect x={68} y={34} width={28} height={32} rx={5} fill={C.peach} {...L} />
      <circle cx={18} cy={46} r={6} fill={C.skin} {...T} />
      <path d="M44 56 L56 56 M50 44 L56 50 L50 56" {...O} strokeWidth={2} />
      <circle cx={82} cy={50} r={8} fill={C.blue} {...T} />
    </g>
  ),
  play: () => (
    <g>
      <rect x={10} y={52} width={34} height={34} rx={4} fill={C.blue} {...L} />
      <rect x={18} y={16} width={34} height={34} rx={4} fill={C.orange} {...L} />
      <circle cx={70} cy={66} r={20} fill={C.yellow} {...L} />
    </g>
  ),
  trace: () => (
    <g>
      <path
        d="M14 88 L38 16 L62 88 M23 62 L53 62"
        fill="none"
        stroke={C.pink}
        strokeWidth={12}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M60 74 L84 24 L95 30 L71 79 L59 87 Z" fill={C.yellow} {...L} />
      <path d="M60 74 L71 79 L59 87 Z" fill={C.cream} {...T} />
      <path d="M84 24 L88 15 L99 21 L95 30 Z" fill={C.teal} {...T} />
    </g>
  ),
  things: () => (
    <g>
      <rect x={12} y={18} width={76} height={64} rx={6} fill={C.white} {...L} />
      <rect x={20} y={26} width={60} height={42} rx={3} fill={C.mint} {...T} />
      <circle cx={36} cy={40} r={7} fill={C.yellow} />
      <path d="M20 68 L40 50 L54 62 L64 54 L80 68 Z" fill={C.green} {...T} />
    </g>
  ),
  day: () => (
    <g>
      <rect x={14} y={22} width={72} height={66} rx={6} fill={C.white} {...L} />
      <rect x={14} y={22} width={72} height={16} rx={6} fill={C.orange} {...L} />
      <line x1={32} y1={14} x2={32} y2={28} {...L} />
      <line x1={68} y1={14} x2={68} y2={28} {...L} />
      <rect x={24} y={46} width={14} height={12} rx={2} fill={C.greenLight} {...T} />
      <rect x={43} y={46} width={14} height={12} rx={2} fill={C.blueLight} {...T} />
      <rect x={62} y={46} width={14} height={12} rx={2} fill={C.yellowLight} {...T} />
      <rect x={24} y={64} width={14} height={12} rx={2} fill={C.pink} {...T} />
    </g>
  ),
};
