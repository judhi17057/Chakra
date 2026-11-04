/** Places and the outside world. */
import { C, Drop, L, O, Rays, Spin, T } from './kit';
import type { Drawings } from './types';

const House = ({ wall = C.cream, roof = C.red }: { wall?: string; roof?: string }) => (
  <g>
    <rect x={20} y={46} width={60} height={44} fill={wall} {...L} />
    <path d="M12 50 L50 16 L88 50 Z" fill={roof} {...L} />
    <rect x={42} y={64} width={16} height={26} rx={2} fill={C.tan} {...L} />
    <rect x={26} y={56} width={12} height={12} rx={1} fill={C.blueLight} {...T} />
    <rect x={62} y={56} width={12} height={12} rx={1} fill={C.blueLight} {...T} />
  </g>
);

export const places: Drawings = {
  home: () => <House />,
  park: () => (
    <g>
      <rect x={0} y={78} width={100} height={22} fill={C.greenLight} />
      <rect x={20} y={46} width={8} height={34} fill={C.brown} {...L} />
      <circle cx={24} cy={36} r={20} fill={C.green} {...L} />
      <rect x={46} y={62} width={44} height={6} rx={2} fill={C.tan} {...L} />
      <rect x={46} y={52} width={44} height={5} rx={2} fill={C.tan} {...L} />
      <line x1={50} y1={68} x2={50} y2={82} {...L} />
      <line x1={86} y1={68} x2={86} y2={82} {...L} />
      <circle cx={80} cy={18} r={8} fill={C.yellow} />
    </g>
  ),
  mandir: () => (
    <g>
      <line x1={50} y1={4} x2={50} y2={18} {...L} />
      <path d="M50 4 L64 9 L50 13 Z" fill={C.orange} {...T} />
      <path d="M50 18 Q34 30 34 56 L66 56 Q66 30 50 18 Z" fill={C.peach} {...L} />
      <rect x={18} y={56} width={64} height={34} fill={C.cream} {...L} />
      <path d="M40 90 L40 72 Q50 60 60 72 L60 90 Z" fill={C.orange} {...L} />
      <rect x={12} y={88} width={76} height={6} rx={2} fill={C.tan} {...L} />
      <circle cx={50} cy={40} r={4} fill={C.orange} {...T} />
    </g>
  ),
  school: () => (
    <g>
      <rect x={10} y={40} width={80} height={50} fill={C.yellowLight} {...L} />
      <path d="M30 40 L50 20 L70 40 Z" fill={C.orange} {...L} />
      <circle cx={50} cy={32} r={4} fill={C.white} {...T} />
      {[18, 34, 58, 74].map((x) => (
        <rect key={x} x={x} y={50} width={10} height={10} fill={C.blueLight} {...T} />
      ))}
      <rect x={42} y={66} width={16} height={24} fill={C.blue} {...L} />
      <line x1={80} y1={40} x2={80} y2={8} {...L} />
      <path d="M80 8 L94 13 L80 18 Z" fill={C.green} {...T} />
    </g>
  ),
  shop: () => (
    <g>
      <rect x={14} y={40} width={72} height={50} fill={C.cream} {...L} />
      <path d="M10 22 L90 22 L90 40 L10 40 Z" fill={C.white} {...L} />
      {[10, 26, 42, 58, 74].map((x) => (
        <path
          key={x}
          d={`M${x} 22 L${x + 16} 22 L${x + 16} 40 Q${x + 8} 48 ${x} 40 Z`}
          fill={x % 32 === 10 ? C.red : C.yellow}
          {...T}
        />
      ))}
      <rect x={20} y={60} width={60} height={8} fill={C.tan} {...L} />
      <circle cx={32} cy={54} r={5} fill={C.orange} {...T} />
      <circle cx={46} cy={54} r={5} fill={C.green} {...T} />
      <rect x={58} y={48} width={10} height={12} rx={2} fill={C.blue} {...T} />
    </g>
  ),
  toilet: () => (
    <g>
      <rect x={52} y={10} width={30} height={34} rx={4} fill={C.white} {...L} />
      <path
        d="M20 46 L84 46 Q84 70 60 74 L60 90 L36 90 L36 72 Q20 66 20 46 Z"
        fill={C.white}
        {...L}
      />
      <ellipse cx={50} cy={46} rx={30} ry={6} fill={C.blueLight} {...L} />
      <rect x={70} y={16} width={8} height={4} rx={2} fill={C.grey} {...T} />
    </g>
  ),
  outside: () => (
    <g>
      <rect x={0} y={76} width={100} height={24} fill={C.greenLight} />
      <circle cx={78} cy={22} r={10} fill={C.yellow} {...T} />
      <rect x={8} y={20} width={34} height={58} fill={C.tan} {...L} />
      <path d="M42 20 L62 28 L62 84 L42 78 Z" fill={C.peach} {...L} />
      <path d="M42 78 Q60 86 70 100 L90 100 Q74 84 62 84" fill={C.cream} {...T} />
    </g>
  ),
  tree: () => (
    <g>
      <path d="M44 92 L46 56 L54 56 L56 92 Z" fill={C.brown} {...L} />
      <g className="sway-item" style={{ transformOrigin: '50px 60px' }}>
        <circle cx={50} cy={34} r={24} fill={C.green} {...L} />
        <circle cx={30} cy={50} r={16} fill={C.green} {...L} />
        <circle cx={70} cy={50} r={16} fill={C.green} {...L} />
      </g>
    </g>
  ),
  leaves: () => (
    <g className="sway-item" style={{ transformOrigin: '50px 90px' }}>
      <path d="M50 90 Q46 60 30 40" {...O} />
      <path d="M30 40 Q10 30 14 10 Q36 12 40 32 Q40 40 30 40 Z" fill={C.green} {...L} />
      <path d="M48 66 Q74 60 86 38 Q64 34 54 52 Q50 60 48 66 Z" fill={C.greenDark} {...L} />
      <path d="M46 56 Q28 66 12 60 Q20 46 36 48 Q44 50 46 56 Z" fill={C.green} {...L} />
    </g>
  ),
  flower: () => (
    <g>
      <path d="M50 54 Q48 76 50 96" {...O} stroke={C.greenDark} strokeWidth={4} />
      <path d="M50 80 Q62 66 74 72 Q64 84 50 80 Z" fill={C.green} {...T} />
      <g className="sway-item" style={{ transformOrigin: '50px 60px' }}>
        {[0, 72, 144, 216, 288].map((a) => (
          <ellipse
            key={a}
            cx={50}
            cy={20}
            rx={10}
            ry={14}
            fill={C.pink}
            {...T}
            transform={`rotate(${a} 50 36)`}
          />
        ))}
        <circle cx={50} cy={36} r={9} fill={C.yellow} {...T} />
      </g>
    </g>
  ),
  sun: () => (
    <g>
      <Spin x={50} y={50} slow>
        <Rays x={50} y={50} r={30} n={12} len={10} />
      </Spin>
      <circle cx={50} cy={50} r={24} fill={C.yellow} {...L} />
    </g>
  ),
  rain: () => (
    <g>
      <path
        d="M24 50 Q10 50 12 38 Q14 26 28 28 Q32 12 50 14 Q66 14 70 28 Q88 26 88 40 Q88 52 74 50 Z"
        fill={C.greyLight}
        {...L}
      />
      <g className="drip">
        <Drop x={30} y={66} />
        <Drop x={50} y={76} />
        <Drop x={70} y={66} />
        <Drop x={40} y={90} s={0.8} />
        <Drop x={62} y={90} s={0.8} />
      </g>
    </g>
  ),
  wind: () => (
    <g className="sway-item" style={{ transformOrigin: '50px 50px' }}>
      <path
        d="M10 36 L60 36 Q74 36 74 24 Q74 14 64 14 Q56 14 56 22"
        {...O}
        stroke={C.blueDark}
        strokeWidth={4}
      />
      <path
        d="M10 52 L78 52 Q92 52 92 64 Q92 76 80 76 Q72 76 72 68"
        {...O}
        stroke={C.blue}
        strokeWidth={4}
      />
      <path d="M20 68 L50 68" {...O} stroke={C.blueLight} strokeWidth={4} />
      <path d="M30 82 Q22 74 30 70 Q38 76 30 82 Z" fill={C.green} {...T} />
    </g>
  ),
};
