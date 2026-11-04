/** Toys, play and vehicles. Wheels everywhere. */
import { C, L, O, Spin, T, Wheel } from './kit';
import type { Drawings } from './types';

export const toys: Drawings = {
  ball: () => (
    <Spin x={50} y={52}>
      <circle cx={50} cy={52} r={36} fill={C.yellow} {...L} />
      <path d="M14 52 Q50 30 86 52" fill="none" stroke={C.red} strokeWidth={6} />
      <path d="M50 16 Q30 52 50 88" fill="none" stroke={C.blue} strokeWidth={6} />
      <circle cx={50} cy={52} r={36} fill="none" {...L} />
    </Spin>
  ),
  balloon: () => (
    <g className="bob-item">
      <path d="M50 70 Q46 82 52 90 Q56 96 50 100" {...O} strokeWidth={1.8} />
      <ellipse cx={50} cy={38} rx={26} ry={32} fill={C.red} {...L} />
      <path d="M46 70 L54 70 L50 76 Z" fill={C.red} {...T} />
      <path
        d="M36 28 Q38 18 46 14"
        stroke={C.white}
        strokeWidth={4}
        strokeLinecap="round"
        fill="none"
      />
    </g>
  ),
  blocks: () => (
    <g>
      <rect x={12} y={56} width={36} height={34} rx={3} fill={C.blue} {...L} />
      <rect x={52} y={56} width={36} height={34} rx={3} fill={C.green} {...L} />
      <rect x={32} y={20} width={36} height={34} rx={3} fill={C.orange} {...L} />
      <text
        x={50}
        y={46}
        textAnchor="middle"
        fontSize={22}
        fontWeight={700}
        fill={C.white}
        fontFamily="Noto Sans, sans-serif"
      >
        A
      </text>
      <text
        x={30}
        y={82}
        textAnchor="middle"
        fontSize={22}
        fontWeight={700}
        fill={C.white}
        fontFamily="Noto Sans, sans-serif"
      >
        B
      </text>
      <text
        x={70}
        y={82}
        textAnchor="middle"
        fontSize={22}
        fontWeight={700}
        fill={C.white}
        fontFamily="Noto Sans, sans-serif"
      >
        C
      </text>
    </g>
  ),
  book: () => (
    <g>
      <path d="M50 26 Q32 16 10 20 L10 80 Q32 76 50 86 Z" fill={C.white} {...L} />
      <path d="M50 26 Q68 16 90 20 L90 80 Q68 76 50 86 Z" fill={C.white} {...L} />
      <path
        d="M18 34 Q30 32 42 36 M18 44 Q30 42 42 46 M58 36 Q70 32 82 34"
        stroke={C.grey}
        strokeWidth={2}
        strokeLinecap="round"
      />
      <circle cx={70} cy={56} r={9} fill={C.yellow} {...T} />
    </g>
  ),
  colours: () => (
    <g>
      {[
        [26, C.red, -14],
        [50, C.blue, 0],
        [74, C.green, 14],
      ].map(([x, fill, a]) => (
        <g key={String(x)} transform={`rotate(${a} ${x} 60)`}>
          <rect x={Number(x) - 8} y={30} width={16} height={58} rx={3} fill={String(fill)} {...L} />
          <path
            d={`M${Number(x) - 8} 30 L${x} 12 L${Number(x) + 8} 30 Z`}
            fill={String(fill)}
            {...L}
          />
          <rect x={Number(x) - 8} y={44} width={16} height={8} fill={C.white} opacity={0.6} />
        </g>
      ))}
    </g>
  ),
  swing: () => (
    <g>
      <line x1={10} y1={12} x2={90} y2={12} {...L} strokeWidth={4} />
      <line x1={16} y1={12} x2={8} y2={94} {...L} />
      <line x1={84} y1={12} x2={92} y2={94} {...L} />
      <g className="sway-item" style={{ transformOrigin: '50px 12px' }}>
        <line x1={36} y1={12} x2={36} y2={70} {...T} />
        <line x1={64} y1={12} x2={64} y2={70} {...T} />
        <rect x={30} y={68} width={40} height={8} rx={3} fill={C.orange} {...L} />
      </g>
    </g>
  ),
  slide: () => (
    <g>
      <line x1={22} y1={20} x2={22} y2={90} {...L} />
      <line x1={36} y1={20} x2={36} y2={90} {...L} />
      {[34, 48, 62, 76].map((y) => (
        <line key={y} x1={22} y1={y} x2={36} y2={y} {...L} />
      ))}
      <path
        d="M36 20 Q60 26 70 60 Q76 82 92 86 L92 92 Q70 90 62 64 Q54 34 36 30 Z"
        fill={C.red}
        {...L}
      />
    </g>
  ),
  top: () => (
    <g>
      <Spin x={50} y={50}>
        <path d="M20 40 Q50 22 80 40 Q76 64 50 88 Q24 64 20 40 Z" fill={C.red} {...L} />
        <path d="M24 46 Q50 36 76 46" fill="none" stroke={C.yellow} strokeWidth={4} />
        <path d="M30 58 Q50 50 70 58" fill="none" stroke={C.blue} strokeWidth={4} />
      </Spin>
      <rect x={45} y={14} width={10} height={16} rx={3} fill={C.tan} {...L} />
      <line x1={50} y1={88} x2={50} y2={96} {...L} />
    </g>
  ),
  kite: () => (
    <g>
      <g className="sway-item" style={{ transformOrigin: '50px 46px' }}>
        <path d="M50 8 L80 40 L50 80 L20 40 Z" fill={C.pink} {...L} />
        <path d="M50 8 L50 80 M20 40 L80 40" {...T} />
        <path d="M50 8 L80 40 L50 40 Z" fill={C.purple} {...T} />
        <path d="M50 40 L50 80 L20 40 Z" fill={C.yellow} {...T} />
      </g>
      <path d="M50 80 Q42 88 52 92 Q60 96 54 100" {...O} strokeWidth={1.8} />
      <path d="M44 88 l6 2 l-4 4 Z" fill={C.red} />
    </g>
  ),
  song: () => (
    <g className="bob-item">
      <path d="M38 70 L38 22 L80 12 L80 60" {...L} fill="none" strokeWidth={4} />
      <path d="M38 30 L80 20" {...L} strokeWidth={6} />
      <ellipse
        cx={30}
        cy={72}
        rx={11}
        ry={8}
        fill={C.purple}
        {...L}
        transform="rotate(-20 30 72)"
      />
      <ellipse
        cx={72}
        cy={62}
        rx={11}
        ry={8}
        fill={C.purple}
        {...L}
        transform="rotate(-20 72 62)"
      />
    </g>
  ),
};

/** Vehicle body drawn in place; wheels spin, body rolls. */
export const vehicles: Drawings = {
  wheel: () => <Wheel x={50} y={50} r={40} spokes={6} />,
  tyre: () => (
    <Spin x={50} y={50}>
      <circle cx={50} cy={50} r={40} fill={C.ink} />
      {Array.from({ length: 16 }, (_, i) => (
        <rect
          key={i}
          x={48}
          y={8}
          width={4}
          height={8}
          fill={C.greyDark}
          transform={`rotate(${i * 22.5} 50 50)`}
        />
      ))}
      <circle cx={50} cy={50} r={22} fill={C.white} {...L} />
      <circle cx={50} cy={50} r={8} fill={C.grey} {...T} />
    </Spin>
  ),
  car: () => (
    <g>
      <path
        d="M8 66 L8 52 Q8 46 14 46 L24 44 L34 28 Q36 26 40 26 L64 26 Q68 26 70 28 L80 44 L88 46 Q94 48 94 54 L94 66 Z"
        fill={C.red}
        {...L}
      />
      <path
        d="M38 32 L48 32 L48 44 L30 44 Z M54 32 L64 32 L74 44 L54 44 Z"
        fill={C.blueLight}
        {...T}
      />
      <Wheel x={28} y={70} r={12} />
      <Wheel x={74} y={70} r={12} />
    </g>
  ),
  bus: () => (
    <g>
      <rect x={6} y={18} width={88} height={56} rx={8} fill={C.yellow} {...L} />
      {[12, 30, 48, 66].map((x) => (
        <rect key={x} x={x} y={26} width={14} height={16} rx={2} fill={C.blueLight} {...T} />
      ))}
      <rect x={82} y={26} width={8} height={30} rx={2} fill={C.blueLight} {...T} />
      <line x1={6} y1={52} x2={94} y2={52} stroke={C.orange} strokeWidth={4} />
      <Wheel x={26} y={76} r={11} />
      <Wheel x={74} y={76} r={11} />
    </g>
  ),
  auto: () => (
    <g>
      <path
        d="M14 70 L14 40 Q14 20 40 18 L70 18 Q80 18 82 28 L90 58 L90 70 Z"
        fill={C.green}
        {...L}
      />
      <path d="M14 40 Q14 20 40 18 L70 18 Q80 18 82 28 L84 34 L14 34 Z" fill={C.yellow} {...L} />
      <path d="M58 38 L78 38 L84 56 L58 56 Z" fill={C.blueLight} {...T} />
      <rect x={20} y={40} width={30} height={20} rx={3} fill={C.ink} opacity={0.15} />
      <Wheel x={28} y={74} r={11} />
      <Wheel x={78} y={74} r={11} />
    </g>
  ),
  scooter: () => (
    <g>
      <path d="M24 70 Q22 52 40 52 L64 52 L72 30 L80 30" fill="none" {...L} strokeWidth={3} />
      <path d="M20 62 Q22 48 38 48 L58 48 Q66 50 64 62 L24 66 Z" fill={C.blue} {...L} />
      <rect x={30} y={40} width={22} height={8} rx={4} fill={C.ink} {...T} />
      <line x1={74} y1={28} x2={86} y2={26} {...L} strokeWidth={4} />
      <path d="M72 32 L80 70" {...L} strokeWidth={4} />
      <Wheel x={26} y={74} r={11} />
      <Wheel x={80} y={74} r={11} />
    </g>
  ),
  cycle: () => (
    <g>
      <Wheel x={24} y={66} r={18} spokes={8} rim={C.white} />
      <Wheel x={76} y={66} r={18} spokes={8} rim={C.white} />
      <path
        d="M24 66 L42 40 L66 40 L50 66 Z M42 40 L38 30 M66 40 L76 66 M66 40 L62 26 L72 24"
        fill="none"
        stroke={C.red}
        strokeWidth={4}
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      <rect x={30} y={26} width={14} height={6} rx={3} fill={C.ink} />
    </g>
  ),
  train: () => (
    <g>
      <rect x={6} y={30} width={40} height={40} rx={5} fill={C.blue} {...L} />
      <rect x={52} y={22} width={42} height={48} rx={6} fill={C.red} {...L} />
      <rect x={12} y={38} width={12} height={12} rx={2} fill={C.blueLight} {...T} />
      <rect x={28} y={38} width={12} height={12} rx={2} fill={C.blueLight} {...T} />
      <rect x={60} y={30} width={26} height={16} rx={2} fill={C.blueLight} {...T} />
      <line x1={46} y1={58} x2={52} y2={58} {...L} />
      <line x1={0} y1={88} x2={100} y2={88} {...L} />
      <Wheel x={18} y={76} r={8} />
      <Wheel x={36} y={76} r={8} />
      <Wheel x={64} y={76} r={8} />
      <Wheel x={84} y={76} r={8} />
    </g>
  ),
  truck: () => (
    <g>
      <rect x={6} y={22} width={58} height={48} rx={4} fill={C.orange} {...L} />
      <path d="M64 36 L82 36 L94 52 L94 70 L64 70 Z" fill={C.blue} {...L} />
      <path d="M70 42 L80 42 L88 54 L70 54 Z" fill={C.blueLight} {...T} />
      <Wheel x={22} y={74} r={11} />
      <Wheel x={78} y={74} r={11} />
    </g>
  ),
  aeroplane: () => (
    <g className="bob-item">
      <path
        d="M8 52 Q8 44 20 44 L80 44 Q96 46 96 52 Q96 58 80 60 L20 60 Q8 60 8 52 Z"
        fill={C.white}
        {...L}
      />
      <path d="M44 46 L60 16 L70 16 L62 46 Z" fill={C.blue} {...L} />
      <path d="M44 58 L60 88 L70 88 L62 58 Z" fill={C.blue} {...L} />
      <path d="M12 46 L8 30 L18 30 L26 44 Z" fill={C.red} {...L} />
      {[34, 44, 54, 64, 74].map((x) => (
        <circle key={x} cx={x} cy={52} r={2.5} fill={C.blueLight} {...T} />
      ))}
    </g>
  ),
  boat: () => (
    <g className="bob-item">
      <path d="M8 60 L92 60 L78 82 L22 82 Z" fill={C.brown} {...L} />
      <line x1={50} y1={60} x2={50} y2={12} {...L} />
      <path d="M52 14 L80 54 L52 54 Z" fill={C.white} {...L} />
      <path d="M48 22 L26 54 L48 54 Z" fill={C.yellow} {...L} />
      <path
        d="M0 90 Q12 84 25 90 Q38 96 50 90 Q62 84 75 90 Q88 96 100 90"
        fill="none"
        stroke={C.blue}
        strokeWidth={3}
      />
    </g>
  ),
};
