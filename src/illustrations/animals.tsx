/** Animals seen around an Indian home and street. */
import { C, L, O, T } from './kit';
import type { Drawings } from './types';

const Eye = ({ x, y, r = 2.6 }: { x: number; y: number; r?: number }) => (
  <circle cx={x} cy={y} r={r} fill={C.ink} />
);

export const animals: Drawings = {
  cow: () => (
    <g>
      <path
        d="M18 46 Q18 34 32 34 L62 34 Q74 34 74 46 L74 66 Q74 72 68 72 L24 72 Q18 72 18 66 Z"
        fill={C.white}
        {...L}
      />
      <path d="M30 34 Q36 22 46 34" fill={C.white} {...L} />
      <ellipse cx={58} cy={48} rx={8} ry={6} fill={C.tan} />
      {[24, 34, 60, 70].map((x) => (
        <rect key={x} x={x - 3} y={70} width={7} height={18} rx={2} fill={C.white} {...T} />
      ))}
      <path d="M18 46 Q8 52 10 64" {...O} />
      <path d="M72 30 L94 30 Q96 46 88 54 L80 56 Q72 52 72 40 Z" fill={C.white} {...L} />
      <path d="M76 30 Q72 18 78 14 M90 30 Q96 18 90 14" {...L} fill="none" />
      <ellipse cx={86} cy={50} rx={7} ry={5} fill={C.pink} {...T} />
      <Eye x={80} y={38} />
    </g>
  ),
  dog: () => (
    <g>
      <path d="M20 50 Q20 40 32 40 L64 40 Q72 40 72 50 L72 66 L20 66 Z" fill={C.tan} {...L} />
      {[24, 36, 58, 68].map((x) => (
        <rect key={x} x={x - 3} y={64} width={7} height={22} rx={3} fill={C.tan} {...T} />
      ))}
      <path d="M20 48 Q8 40 10 28" {...O} strokeWidth={4} stroke={C.brown} />
      <circle cx={74} cy={34} r={16} fill={C.tan} {...L} />
      <path d="M62 24 Q56 40 64 46 Q68 34 66 24 Z" fill={C.brown} {...T} />
      <ellipse cx={86} cy={38} rx={8} ry={6} fill={C.cream} {...T} />
      <circle cx={92} cy={36} r={2.6} fill={C.ink} />
      <Eye x={76} y={30} />
    </g>
  ),
  cat: () => (
    <g>
      <path d="M30 92 Q22 60 40 52 L60 52 Q78 60 70 92 Z" fill={C.orange} {...L} />
      <path d="M70 88 Q92 86 86 66" {...O} strokeWidth={5} stroke={C.orange} />
      <path d="M26 20 L32 40 L68 40 L74 20 L60 30 L40 30 Z" fill={C.orange} {...L} />
      <circle cx={50} cy={40} r={20} fill={C.orange} {...L} />
      <Eye x={42} y={38} />
      <Eye x={58} y={38} />
      <path d="M48 46 L52 46 L50 49 Z" fill={C.pink} {...T} />
      <path d="M34 48 L22 46 M34 52 L22 54 M66 48 L78 46 M66 52 L78 54" {...T} />
    </g>
  ),
  bird: () => (
    <g className="bob-item">
      <ellipse cx={48} cy={56} rx={28} ry={22} fill={C.tan} {...L} />
      <path d="M36 52 Q52 40 64 58 Q50 66 36 52 Z" fill={C.brown} {...T} />
      <circle cx={72} cy={38} r={14} fill={C.tan} {...L} />
      <path d="M84 36 L96 40 L84 44 Z" fill={C.orange} {...T} />
      <Eye x={76} y={35} />
      <path d="M20 56 L6 48 L8 64 Z" fill={C.brown} {...T} />
      <path d="M44 78 L42 90 M54 78 L56 90" {...L} />
    </g>
  ),
  fish: () => (
    <g className="bob-item">
      <path d="M14 50 Q40 20 70 40 L90 28 L88 72 L70 60 Q40 80 14 50 Z" fill={C.blue} {...L} />
      <path d="M40 34 Q48 50 40 66" {...O} />
      <Eye x={26} y={46} r={3} />
      <circle cx={8} cy={30} r={3} fill={C.blueLight} {...T} />
      <circle cx={4} cy={20} r={2} fill={C.blueLight} {...T} />
    </g>
  ),
  elephant: () => (
    <g>
      <path d="M16 56 Q16 34 40 32 L62 32 Q72 34 72 50 L72 70 L16 70 Z" fill={C.grey} {...L} />
      {[20, 34, 54, 66].map((x) => (
        <rect key={x} x={x - 4} y={66} width={10} height={20} rx={3} fill={C.grey} {...T} />
      ))}
      <circle cx={72} cy={42} r={18} fill={C.grey} {...L} />
      <path d="M60 30 Q44 34 48 56 Q58 60 64 50 Z" fill={C.greyLight} {...L} />
      <path d="M84 50 Q92 68 86 84 Q84 88 80 86 Q84 70 76 56" fill={C.grey} {...L} />
      <Eye x={76} y={38} />
    </g>
  ),
  monkey: () => (
    <g className="bob-item">
      <circle cx={24} cy={40} r={10} fill={C.peach} {...L} />
      <circle cx={76} cy={40} r={10} fill={C.peach} {...L} />
      <circle cx={50} cy={46} r={28} fill={C.brown} {...L} />
      <path
        d="M32 52 Q32 36 44 36 Q50 40 56 36 Q68 36 68 52 Q68 70 50 70 Q32 70 32 52 Z"
        fill={C.peach}
        {...T}
      />
      <Eye x={42} y={46} />
      <Eye x={58} y={46} />
      <path d="M42 60 Q50 66 58 60" {...O} strokeWidth={2} />
    </g>
  ),
  goat: () => (
    <g>
      <path d="M18 50 Q18 40 30 40 L62 40 Q70 40 70 50 L70 64 L18 64 Z" fill={C.cream} {...L} />
      {[22, 32, 56, 66].map((x) => (
        <rect key={x} x={x - 2.5} y={62} width={6} height={24} rx={2} fill={C.cream} {...T} />
      ))}
      <path d="M66 42 L76 22 Q86 20 88 30 L86 42 Q80 52 70 50 Z" fill={C.cream} {...L} />
      <path d="M76 22 Q70 10 62 12 M82 22 Q82 8 74 6" {...L} fill="none" stroke={C.brown} />
      <path d="M82 46 L80 56 L86 48" fill={C.cream} {...T} />
      <Eye x={80} y={30} />
    </g>
  ),
  hen: () => (
    <g>
      <path
        d="M22 50 Q20 80 50 82 Q78 80 78 56 Q78 40 64 36 L60 22 Q50 18 48 30 Q30 30 22 50 Z"
        fill={C.white}
        {...L}
      />
      <path d="M54 16 q4 -8 8 0 q4 -8 8 2 l-10 6 Z" fill={C.red} {...T} />
      <path d="M62 30 L72 33 L62 37 Z" fill={C.orange} {...T} />
      <path d="M58 40 q4 6 0 10 q-4 -6 0 -10" fill={C.red} />
      <Eye x={56} y={28} />
      <path d="M22 50 Q6 40 10 30 Q20 36 26 44" fill={C.white} {...T} />
      <path d="M44 82 L42 94 M56 82 L58 94" {...L} stroke={C.orange} />
    </g>
  ),
  parrot: () => (
    <g>
      <path
        d="M40 30 Q66 26 66 56 Q64 82 50 90 Q36 82 34 56 Q34 40 40 30 Z"
        fill={C.green}
        {...L}
      />
      <circle cx={52} cy={30} r={16} fill={C.green} {...L} />
      <path d="M64 26 Q76 28 72 42 Q66 38 62 36 Z" fill={C.red} {...T} />
      <Eye x={54} y={26} />
      <path d="M42 52 Q48 70 44 84" {...O} stroke={C.greenDark} />
      <path d="M50 90 L46 100 M54 90 L58 100" {...L} />
      <line x1={20} y1={86} x2={80} y2={86} {...L} stroke={C.brown} strokeWidth={4} />
    </g>
  ),
  horse: () => (
    <g>
      <path d="M16 50 Q16 40 28 40 L62 40 Q70 40 70 50 L70 64 L16 64 Z" fill={C.brown} {...L} />
      {[20, 30, 56, 66].map((x) => (
        <rect key={x} x={x - 3} y={62} width={7} height={26} rx={2} fill={C.brown} {...T} />
      ))}
      <path d="M62 44 L72 16 Q84 12 92 22 L94 32 Q88 36 80 30 L74 50 Z" fill={C.brown} {...L} />
      <path d="M70 18 Q60 26 62 44" {...O} stroke={C.ink} strokeWidth={5} />
      <path d="M16 46 Q4 54 8 72" {...O} strokeWidth={5} />
      <Eye x={82} y={22} />
    </g>
  ),
  peacock: () => (
    <g>
      {[-60, -40, -20, 0, 20, 40, 60].map((a) => (
        <g key={a} transform={`rotate(${a} 50 78)`}>
          <ellipse cx={50} cy={36} rx={9} ry={34} fill={C.teal} {...T} />
          <circle cx={50} cy={14} r={5} fill={C.blueDark} {...T} />
          <circle cx={50} cy={14} r={2} fill={C.yellow} />
        </g>
      ))}
      <path d="M44 90 Q40 60 48 46 Q56 42 56 52 Q54 70 58 90 Z" fill={C.blueDark} {...L} />
      <circle cx={52} cy={44} r={7} fill={C.blueDark} {...L} />
      <path d="M58 44 L64 46 L58 48 Z" fill={C.orange} />
      <path d="M50 36 l-2 -6 M53 36 l0 -7 M56 37 l2 -6" {...T} />
    </g>
  ),
};
