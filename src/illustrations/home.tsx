/** Home things, including his favourite fans and the washing machine. */
import { Bubble, C, Drop, FanBlades, L, O, Rays, Spin, T } from './kit';
import type { Drawings } from './types';

export const home: Drawings = {
  fan: () => (
    <g>
      <rect x={46} y={4} width={8} height={36} rx={3} fill={C.greyLight} {...L} />
      <FanBlades x={50} y={54} len={22} />
      <circle cx={50} cy={54} r={9} fill={C.white} {...L} />
      <circle cx={50} cy={54} r={3} fill={C.ink} />
    </g>
  ),
  'ceiling-fan': () => (
    <g>
      <rect x={0} y={0} width={100} height={8} fill={C.cream} />
      <line x1={0} y1={8} x2={100} y2={8} {...L} />
      <rect x={40} y={8} width={20} height={4} rx={2} fill={C.greyLight} {...L} />
      <rect x={47} y={12} width={6} height={26} rx={2} fill={C.greyLight} {...L} />
      <FanBlades x={50} y={56} len={21} fill={C.mint} />
      <circle cx={50} cy={56} r={9} fill={C.white} {...L} />
      <circle cx={50} cy={56} r={3} fill={C.ink} />
    </g>
  ),
  'table-fan': () => (
    <g>
      <rect x={46} y={66} width={8} height={18} fill={C.greyLight} {...L} />
      <ellipse cx={50} cy={88} rx={24} ry={6} fill={C.blue} {...L} />
      <circle cx={50} cy={40} r={30} fill={C.white} {...L} />
      <Spin x={50} y={40}>
        {[0, 120, 240].map((a) => (
          <ellipse
            key={a}
            cx={50}
            cy={26}
            rx={9}
            ry={14}
            fill={C.blue}
            {...T}
            transform={`rotate(${a} 50 40)`}
          />
        ))}
      </Spin>
      <circle cx={50} cy={40} r={30} fill="none" {...L} />
      {[-18, -9, 0, 9, 18].map((d) => (
        <line
          key={d}
          x1={50 + d}
          y1={11 + Math.abs(d) * 0.45}
          x2={50 + d}
          y2={69 - Math.abs(d) * 0.45}
          stroke={C.greyDark}
          strokeWidth={1}
        />
      ))}
      <circle cx={50} cy={40} r={6} fill={C.blueDark} {...T} />
    </g>
  ),
  switch: () => (
    <g>
      <rect x={18} y={18} width={64} height={64} rx={8} fill={C.white} {...L} />
      <rect x={28} y={30} width={18} height={40} rx={4} fill={C.greyLight} {...L} />
      <rect x={30} y={32} width={14} height={18} rx={3} fill={C.orange} {...T} />
      <rect x={54} y={30} width={18} height={40} rx={4} fill={C.greyLight} {...L} />
      <rect x={56} y={50} width={14} height={18} rx={3} fill={C.white} {...T} />
    </g>
  ),
  'washing-machine': () => (
    <g>
      <rect x={14} y={8} width={72} height={86} rx={8} fill={C.white} {...L} />
      <line x1={14} y1={26} x2={86} y2={26} {...L} />
      <circle cx={26} cy={17} r={4.5} fill={C.teal} {...T} />
      <rect x={40} y={13} width={20} height={8} rx={2} fill={C.blueLight} {...T} />
      <circle cx={72} cy={17} r={4.5} fill={C.orange} {...T} />
      <circle cx={50} cy={60} r={26} fill={C.greyLight} {...L} />
      <circle cx={50} cy={60} r={19} fill={C.blueLight} {...L} />
      <Spin x={50} y={60}>
        <path d="M38 62 q6 -10 14 -4 q4 3 2 9 q-8 4 -16 -5 Z" fill={C.red} {...T} />
        <path d="M52 50 q8 -2 9 6 q-6 3 -11 -1 Z" fill={C.yellow} {...T} />
        <circle cx={46} cy={50} r={2.5} fill={C.white} />
        <circle cx={58} cy={66} r={2} fill={C.white} />
      </Spin>
      <path
        d="M36 52 A 16 16 0 0 1 44 45"
        stroke={C.white}
        strokeWidth={3}
        strokeLinecap="round"
        fill="none"
      />
    </g>
  ),
  button: () => (
    <g>
      <circle cx={50} cy={50} r={38} fill={C.greyLight} {...L} />
      <circle cx={50} cy={50} r={27} fill={C.teal} {...L} />
      <path d="M44 38 L62 50 L44 62 Z" fill={C.white} {...L} />
    </g>
  ),
  door: () => (
    <g>
      <rect x={22} y={6} width={56} height={90} rx={3} fill={C.tan} {...L} />
      <rect x={30} y={14} width={40} height={30} rx={2} fill={C.peach} {...T} />
      <rect x={30} y={52} width={40} height={36} rx={2} fill={C.peach} {...T} />
      <circle cx={68} cy={52} r={3.5} fill={C.yellow} {...T} />
    </g>
  ),
  window: () => (
    <g>
      <rect x={16} y={14} width={68} height={70} rx={3} fill={C.blueLight} {...L} />
      <line x1={50} y1={14} x2={50} y2={84} {...L} />
      <line x1={16} y1={49} x2={84} y2={49} {...L} />
      <path d="M16 14 Q30 40 22 84 L16 84 Z" fill={C.pink} {...T} />
      <path d="M84 14 Q70 40 78 84 L84 84 Z" fill={C.pink} {...T} />
      <circle cx={64} cy={30} r={6} fill={C.yellow} />
      <rect x={10} y={84} width={80} height={6} rx={2} fill={C.tan} {...L} />
    </g>
  ),
  light: () => (
    <g>
      <Rays x={50} y={40} r={30} n={8} len={7} />
      <path
        d="M36 52 Q26 42 30 30 Q36 14 50 14 Q64 14 70 30 Q74 42 64 52 Q60 56 60 64 L40 64 Q40 56 36 52 Z"
        fill={C.yellowLight}
        {...L}
      />
      <path d="M44 50 L47 40 L50 46 L53 40 L56 50" {...O} strokeWidth={1.8} />
      <rect x={40} y={64} width={20} height={8} rx={2} fill={C.grey} {...L} />
      <rect x={42} y={72} width={16} height={7} rx={3} fill={C.greyDark} {...L} />
    </g>
  ),
  bed: () => (
    <g>
      <rect x={10} y={30} width={10} height={58} rx={3} fill={C.brown} {...L} />
      <rect x={80} y={50} width={10} height={38} rx={3} fill={C.brown} {...L} />
      <rect x={14} y={56} width={72} height={18} rx={3} fill={C.white} {...L} />
      <path d="M40 54 L84 54 Q88 54 88 58 L88 70 L40 70 Z" fill={C.blue} {...L} />
      <rect x={20} y={46} width={20} height={12} rx={5} fill={C.yellowLight} {...L} />
      <line x1={14} y1={80} x2={86} y2={80} {...L} />
    </g>
  ),
  chair: () => (
    <g>
      <rect x={30} y={12} width={40} height={40} rx={5} fill={C.orange} {...L} />
      <rect x={26} y={50} width={48} height={10} rx={3} fill={C.tan} {...L} />
      <line x1={32} y1={60} x2={30} y2={92} {...L} />
      <line x1={68} y1={60} x2={70} y2={92} {...L} />
      <line x1={31} y1={78} x2={69} y2={78} {...L} />
    </g>
  ),
  table: () => (
    <g>
      <rect x={10} y={36} width={80} height={10} rx={3} fill={C.tan} {...L} />
      <rect x={16} y={46} width={8} height={44} rx={2} fill={C.brown} {...L} />
      <rect x={76} y={46} width={8} height={44} rx={2} fill={C.brown} {...L} />
      <circle cx={60} cy={28} r={8} fill={C.red} {...T} />
      <rect x={28} y={24} width={14} height={12} rx={2} fill={C.blueLight} {...T} />
    </g>
  ),
  tap: () => (
    <g>
      <rect x={8} y={24} width={14} height={20} rx={3} fill={C.grey} {...L} />
      <path
        d="M22 28 L56 28 Q68 28 68 40 L68 48 L58 48 L58 40 Q58 38 56 38 L22 38 Z"
        fill={C.steel}
        {...L}
      />
      <rect x={34} y={16} width={10} height={12} rx={2} fill={C.greyDark} {...L} />
      <rect x={28} y={12} width={22} height={6} rx={3} fill={C.blue} {...L} />
      <g className="drip">
        <Drop x={63} y={64} s={1.3} />
        <Drop x={63} y={86} s={1} fill={C.blueLight} />
      </g>
    </g>
  ),
  bucket: () => (
    <g>
      <path d="M26 36 Q50 0 74 36" {...O} />
      <path d="M20 36 L80 36 L72 90 Q50 96 28 90 Z" fill={C.blue} {...L} />
      <ellipse cx={50} cy={36} rx={30} ry={7} fill={C.blueLight} {...L} />
      <path d="M26 52 L74 52" stroke={C.blueDark} strokeWidth={2} />
    </g>
  ),
  glass: () => (
    <g>
      <path d="M30 16 L70 16 L64 88 Q50 92 36 88 Z" fill={C.steel} {...L} />
      <path d="M36 24 L40 82" stroke={C.white} strokeWidth={4} strokeLinecap="round" />
      <ellipse cx={50} cy={16} rx={20} ry={4} fill={C.greyLight} {...T} />
    </g>
  ),
  plate: () => (
    <g>
      <circle cx={50} cy={50} r={40} fill={C.steel} {...L} />
      <circle cx={50} cy={50} r={30} fill={C.greyLight} {...T} />
      <path
        d="M26 40 A 26 26 0 0 1 40 26"
        stroke={C.white}
        strokeWidth={4}
        strokeLinecap="round"
        fill="none"
      />
    </g>
  ),
  spoon: () => (
    <g transform="rotate(35 50 50)">
      <ellipse cx={50} cy={26} rx={13} ry={18} fill={C.steel} {...L} />
      <rect x={46.5} y={42} width={7} height={50} rx={3.5} fill={C.steel} {...L} />
      <path
        d="M44 18 Q46 14 50 13"
        stroke={C.white}
        strokeWidth={3}
        strokeLinecap="round"
        fill="none"
      />
    </g>
  ),
  tv: () => (
    <g>
      <rect x={10} y={16} width={80} height={56} rx={6} fill={C.ink} {...L} />
      <rect x={16} y={22} width={68} height={44} rx={3} fill={C.blueLight} />
      <circle cx={40} cy={44} r={9} fill={C.yellow} />
      <path d="M50 62 L62 40 L76 62 Z" fill={C.green} />
      <line x1={40} y1={72} x2={34} y2={86} {...L} />
      <line x1={60} y1={72} x2={66} y2={86} {...L} />
      <line x1={28} y1={86} x2={72} y2={86} {...L} />
    </g>
  ),
  phone: () => (
    <g>
      <rect x={30} y={8} width={40} height={84} rx={8} fill={C.ink} {...L} />
      <rect x={34} y={16} width={32} height={62} rx={3} fill={C.blueLight} />
      <circle cx={50} cy={85} r={3} fill={C.grey} />
      <rect x={38} y={22} width={10} height={10} rx={2} fill={C.yellow} />
      <rect x={52} y={22} width={10} height={10} rx={2} fill={C.green} />
      <rect x={38} y={36} width={10} height={10} rx={2} fill={C.pink} />
      <rect x={52} y={36} width={10} height={10} rx={2} fill={C.orange} />
    </g>
  ),
  toothbrush: () => (
    <g transform="rotate(-30 50 50)">
      <rect x={14} y={46} width={60} height={9} rx={4.5} fill={C.teal} {...L} />
      <rect x={70} y={40} width={20} height={10} rx={2} fill={C.white} {...L} />
      {[73, 78, 83, 88].map((x) => (
        <line key={x} x1={x} y1={40} x2={x} y2={33} {...T} />
      ))}
      <path d="M72 33 q4 -6 8 0 q4 -6 8 0" fill={C.blueLight} {...T} />
    </g>
  ),
  soap: () => (
    <g>
      <rect x={18} y={48} width={60} height={34} rx={14} fill={C.pink} {...L} />
      <path
        d="M28 58 Q34 54 42 56"
        stroke={C.white}
        strokeWidth={3}
        strokeLinecap="round"
        fill="none"
      />
      <g className="float-up">
        <Bubble x={70} y={34} r={9} />
        <Bubble x={52} y={26} r={6} />
        <Bubble x={82} y={16} r={5} />
      </g>
    </g>
  ),
  towel: () => (
    <g>
      <line x1={12} y1={20} x2={88} y2={20} {...L} strokeWidth={4} />
      <path d="M24 20 L76 20 L76 86 L24 86 Z" fill={C.teal} {...L} />
      <path d="M24 70 L76 70 M24 76 L76 76" stroke={C.white} strokeWidth={3} />
    </g>
  ),
  clothes: () => (
    <g>
      <line x1={4} y1={16} x2={96} y2={16} {...L} />
      <g className="sway-item" style={{ transformOrigin: '30px 16px' }}>
        <path
          d="M14 18 L22 16 Q30 22 38 16 L46 18 L52 32 L44 36 L42 30 L42 70 L18 70 L18 30 L16 36 L8 32 Z"
          fill={C.blue}
          {...L}
        />
      </g>
      <g className="sway-item" style={{ transformOrigin: '72px 16px' }}>
        <path d="M58 16 L86 16 L90 76 L76 76 L72 40 L68 76 L54 76 Z" fill={C.orange} {...L} />
      </g>
      <rect x={27} y={12} width={5} height={10} rx={1} fill={C.yellow} {...T} />
      <rect x={69} y={12} width={5} height={10} rx={1} fill={C.yellow} {...T} />
    </g>
  ),
  shirt: () => (
    <g>
      <path
        d="M30 14 L42 10 Q50 18 58 10 L70 14 L88 32 L78 44 L70 36 L70 90 L30 90 L30 36 L22 44 L12 32 Z"
        fill={C.blue}
        {...L}
      />
      <path d="M42 10 L50 24 L58 10" fill={C.white} {...T} />
      {[34, 48, 62, 76].map((y) => (
        <circle key={y} cx={50} cy={y} r={2.2} fill={C.white} {...T} />
      ))}
    </g>
  ),
  shoes: () => (
    <g>
      <path
        d="M8 74 L8 52 Q8 46 14 46 L24 46 Q28 56 40 58 Q50 60 50 70 L50 78 L8 78 Z"
        fill={C.red}
        {...L}
      />
      <path
        d="M50 64 L50 42 Q50 36 56 36 L66 36 Q70 46 82 48 Q92 50 92 60 L92 68 L50 68 Z"
        fill={C.blue}
        {...L}
      />
      <line x1={8} y1={72} x2={50} y2={72} stroke={C.white} strokeWidth={3} />
      <line x1={50} y1={62} x2={92} y2={62} stroke={C.white} strokeWidth={3} />
    </g>
  ),
  bubbles: () => (
    <g className="float-up">
      <Bubble x={36} y={58} r={20} />
      <Bubble x={68} y={36} r={14} />
      <Bubble x={70} y={74} r={9} />
      <Bubble x={26} y={22} r={8} />
      <Bubble x={86} y={14} r={5} />
    </g>
  ),
};
