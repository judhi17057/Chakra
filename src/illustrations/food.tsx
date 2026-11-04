/** Food and drink – Indian everyday staples. */
import { C, Drop, L, O, T } from './kit';
import type { Drawings } from './types';

const Bowl = ({ fill, top }: { fill: string; top?: string }) => (
  <g>
    <ellipse cx={50} cy={50} rx={36} ry={10} fill={top ?? fill} {...L} />
    <path d="M14 50 Q16 86 50 86 Q84 86 86 50" fill={C.steel} {...L} />
    <path
      d="M24 60 Q30 76 44 80"
      stroke={C.white}
      strokeWidth={3}
      strokeLinecap="round"
      fill="none"
    />
  </g>
);

const Glass = ({ fill, level = 34 }: { fill: string; level?: number }) => (
  <g>
    <path d="M28 14 L72 14 L66 90 Q50 94 34 90 Z" fill={C.white} {...L} />
    <path
      d={`M${28 + (level - 14) * 0.08} ${level} L${72 - (level - 14) * 0.08} ${level} L66 90 Q50 94 34 90 Z`}
      fill={fill}
      {...L}
    />
    <path
      d="M36 22 L39 80"
      stroke={C.white}
      strokeWidth={3.5}
      strokeLinecap="round"
      opacity={0.8}
    />
  </g>
);

export const food: Drawings = {
  water: () => (
    <g className="bob-item">
      <path
        d="M50 8 C50 8 20 46 20 64 A30 30 0 0 0 80 64 C80 46 50 8 50 8 Z"
        fill={C.blue}
        {...L}
      />
      <path
        d="M34 62 Q34 50 42 40"
        stroke={C.white}
        strokeWidth={5}
        strokeLinecap="round"
        fill="none"
      />
    </g>
  ),
  milk: () => (
    <g>
      <circle cx={50} cy={52} r={44} fill={C.blueLight} />
      <Glass fill={C.white} level={26} />
      <path d="M31 26 Q40 32 50 26 Q60 20 69 26" {...O} strokeWidth={1.8} />
    </g>
  ),
  juice: () => (
    <g>
      <line x1={56} y1={30} x2={70} y2={4} stroke={C.red} strokeWidth={4} strokeLinecap="round" />
      <Glass fill={C.orange} level={30} />
      <circle cx={30} cy={22} r={12} fill={C.yellow} {...L} />
      <path
        d="M30 10 L30 34 M18 22 L42 22 M22 14 L38 30 M38 14 L22 30"
        stroke={C.orange}
        strokeWidth={1.5}
      />
    </g>
  ),
  roti: () => (
    <g>
      <circle cx={50} cy={52} r={40} fill={C.steel} {...L} />
      <circle cx={50} cy={50} r={32} fill={C.tan} {...L} />
      {[
        [38, 40, 4],
        [60, 36, 3],
        [56, 58, 5],
        [40, 62, 3],
        [66, 52, 2.5],
      ].map(([x, y, r]) => (
        <circle key={`${x}${y}`} cx={x} cy={y} r={r} fill={C.brown} opacity={0.7} />
      ))}
    </g>
  ),
  dal: () => (
    <g>
      <Bowl fill={C.yellow} />
      <circle cx={40} cy={48} r={2} fill={C.greenDark} />
      <circle cx={58} cy={51} r={2} fill={C.redDark} />
      <circle cx={50} cy={46} r={1.6} fill={C.brown} />
    </g>
  ),
  rice: () => (
    <g>
      <path d="M18 50 Q24 22 50 20 Q76 22 82 50 Z" fill={C.white} {...L} />
      {[
        [36, 36, 20],
        [50, 30, -10],
        [62, 38, 30],
        [44, 44, -30],
        [58, 46, 10],
      ].map(([x, y, a]) => (
        <ellipse
          key={`${x}${y}`}
          cx={x}
          cy={y}
          rx={4}
          ry={1.6}
          fill="none"
          stroke={C.greyDark}
          strokeWidth={1.2}
          transform={`rotate(${a} ${x} ${y})`}
        />
      ))}
      <Bowl fill={C.white} top={C.white} />
    </g>
  ),
  banana: () => (
    <g>
      <path
        d="M20 26 Q22 76 74 80 Q86 80 84 72 Q46 66 36 24 Q30 18 20 26 Z"
        fill={C.yellow}
        {...L}
      />
      <path d="M36 24 L32 14 L24 16 L26 26" fill={C.greenDark} {...T} />
      <path d="M30 34 Q36 62 66 72" {...O} strokeWidth={1.6} />
    </g>
  ),
  mango: () => (
    <g>
      <path
        d="M50 18 Q84 22 82 58 Q78 90 46 88 Q16 84 22 52 Q26 30 50 18 Z"
        fill={C.orange}
        {...L}
      />
      <path
        d="M36 66 Q30 50 40 38"
        stroke={C.yellowLight}
        strokeWidth={5}
        strokeLinecap="round"
        fill="none"
      />
      <path d="M50 18 Q52 10 56 6" {...L} fill="none" />
      <path d="M54 12 Q70 2 80 12 Q68 20 54 12 Z" fill={C.green} {...T} />
    </g>
  ),
  apple: () => (
    <g>
      <path
        d="M50 30 Q30 18 20 38 Q12 60 28 80 Q40 94 50 84 Q60 94 72 80 Q88 60 80 38 Q70 18 50 30 Z"
        fill={C.red}
        {...L}
      />
      <path d="M50 30 Q50 18 56 10" {...L} fill="none" />
      <path d="M54 18 Q68 8 76 18 Q64 26 54 18 Z" fill={C.green} {...T} />
      <path
        d="M28 46 Q28 38 34 34"
        stroke={C.white}
        strokeWidth={4}
        strokeLinecap="round"
        fill="none"
      />
    </g>
  ),
  biscuit: () => (
    <g>
      <circle cx={50} cy={50} r={36} fill={C.tan} {...L} />
      <circle
        cx={50}
        cy={50}
        r={30}
        fill="none"
        stroke={C.brown}
        strokeWidth={1.5}
        strokeDasharray="3 4"
      />
      {[
        [40, 40],
        [60, 40],
        [50, 52],
        [40, 62],
        [60, 62],
      ].map(([x, y]) => (
        <circle key={`${x}${y}`} cx={x} cy={y} r={2.4} fill={C.brown} />
      ))}
    </g>
  ),
  chai: () => (
    <g>
      <path
        d="M38 26 q-6 -8 0 -14 M50 24 q-6 -8 0 -14 M62 26 q-6 -8 0 -14"
        {...O}
        stroke={C.greyDark}
      />
      <ellipse cx={50} cy={86} rx={36} ry={7} fill={C.steel} {...L} />
      <path d="M24 36 L76 36 L70 78 Q50 86 30 78 Z" fill={C.white} {...L} />
      <ellipse cx={50} cy={38} rx={24} ry={4} fill={C.tan} {...T} />
      <path d="M76 44 Q90 46 86 58 Q82 66 72 64" {...O} />
    </g>
  ),
  curd: () => (
    <g>
      <Bowl fill={C.white} />
      <path d="M30 48 Q40 42 50 48 Q60 54 70 48" {...O} stroke={C.greyDark} strokeWidth={1.5} />
      <g transform="rotate(30 70 30)">
        <ellipse cx={70} cy={30} rx={6} ry={8} fill={C.steel} {...T} />
        <rect x={68} y={2} width={4} height={22} rx={2} fill={C.steel} {...T} />
      </g>
    </g>
  ),
  laddoo: () => (
    <g>
      <ellipse cx={50} cy={84} rx={40} ry={8} fill={C.steel} {...L} />
      {[
        [32, 66],
        [68, 66],
        [50, 40],
      ].map(([x, y]) => (
        <g key={`${x}${y}`}>
          <circle cx={x} cy={y} r={18} fill={C.orange} {...L} />
          <circle cx={(x ?? 0) - 6} cy={(y ?? 0) - 4} r={1.6} fill={C.yellowLight} />
          <circle cx={(x ?? 0) + 5} cy={(y ?? 0) + 2} r={1.6} fill={C.yellowLight} />
          <circle cx={x} cy={(y ?? 0) + 8} r={1.6} fill={C.yellowLight} />
        </g>
      ))}
    </g>
  ),
  bread: () => (
    <g>
      <path d="M20 44 Q14 18 36 18 L64 18 Q86 18 80 44 L80 86 L20 86 Z" fill={C.tan} {...L} />
      <path d="M28 46 Q24 28 38 28 L62 28 Q76 28 72 46 L72 78 L28 78 Z" fill={C.cream} {...T} />
    </g>
  ),
  'ice-cream': () => (
    <g>
      <path d="M32 46 L50 94 L68 46 Z" fill={C.tan} {...L} />
      <path
        d="M38 54 L62 54 M42 64 L58 64 M36 46 L56 82 M64 46 L44 82"
        stroke={C.brown}
        strokeWidth={1.2}
      />
      <circle cx={50} cy={36} r={20} fill={C.pink} {...L} />
      <circle cx={50} cy={14} r={5} fill={C.red} {...T} />
      <path
        d="M40 30 Q42 24 48 22"
        stroke={C.white}
        strokeWidth={3}
        strokeLinecap="round"
        fill="none"
      />
    </g>
  ),
  food: () => (
    <g>
      <circle cx={50} cy={52} r={42} fill={C.steel} {...L} />
      <circle cx={36} cy={42} r={16} fill={C.tan} {...T} />
      <circle cx={66} cy={40} r={11} fill={C.yellow} {...T} />
      <path d="M44 70 Q50 56 66 60 Q80 64 72 74 Q60 82 44 70 Z" fill={C.white} {...T} />
      <circle cx={30} cy={66} r={6} fill={C.green} {...T} />
    </g>
  ),
  drop: () => <Drop x={50} y={50} s={4} />,
};
