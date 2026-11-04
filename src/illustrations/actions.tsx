/** Actions and little words (describing and social words). */
import type { JSX } from 'react';
import { Bubble, C, Drop, Face, FanBlades, Hand, L, O, Rays, Spin, T, Wheel } from './kit';
import type { Drawings } from './types';

/** A simple stick-and-ball child figure for movement words. */
const Figure = ({
  children,
  headX = 50,
  headY = 22,
}: {
  children: JSX.Element;
  headX?: number;
  headY?: number;
}) => (
  <g>
    <g {...L} fill="none" strokeWidth={6}>
      {children}
    </g>
    <circle cx={headX} cy={headY} r={11} fill={C.skin} {...L} />
  </g>
);

const SwitchPlate = ({ on }: { on: boolean }) => (
  <g>
    <rect x={10} y={40} width={34} height={46} rx={6} fill={C.white} {...L} />
    <rect x={19} y={48} width={16} height={30} rx={3} fill={C.greyLight} {...T} />
    <rect
      x={21}
      y={on ? 50 : 62}
      width={12}
      height={14}
      rx={2}
      fill={on ? C.orange : C.white}
      {...T}
    />
  </g>
);

const Bulb = ({ on }: { on: boolean }) => (
  <g>
    {on && <Rays x={70} y={34} r={22} n={8} len={6} />}
    <path
      d="M60 44 Q52 36 56 26 Q60 16 70 16 Q80 16 84 26 Q88 36 80 44 Q78 48 78 52 L62 52 Q62 48 60 44 Z"
      fill={on ? C.yellow : C.greyLight}
      {...L}
    />
    <rect x={62} y={52} width={16} height={8} rx={2} fill={C.grey} {...L} />
  </g>
);

const Door = ({ open }: { open: boolean }) => (
  <g>
    <rect x={24} y={8} width={52} height={86} fill={open ? C.yellowLight : C.tan} {...L} />
    {open ? (
      <path d="M24 8 L46 16 L46 88 L24 94 Z" fill={C.tan} {...L} />
    ) : (
      <circle cx={66} cy={52} r={3.5} fill={C.yellow} {...T} />
    )}
  </g>
);

const Arrow = ({ d, color = C.blueDark }: { d: string; color?: string }) => (
  <g>
    <path
      d={d}
      fill="none"
      stroke={color}
      strokeWidth={5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </g>
);

const Paint = ({ fill }: { fill: string }) => (
  <path
    d="M50 14 Q66 12 74 24 Q90 26 88 44 Q96 58 84 70 Q82 88 62 86 Q50 96 38 86 Q18 88 16 70 Q4 58 14 44 Q10 26 28 24 Q36 12 50 14 Z"
    fill={fill}
    {...L}
  />
);

export const actions: Drawings = {
  want: () => (
    <g>
      <circle cx={70} cy={28} r={16} fill={C.yellow} {...L} />
      <path d="M58 46 L48 56" {...O} strokeDasharray="4 5" />
      <Hand x={36} y={70} s={0.95} rotate={40} />
    </g>
  ),
  eat: () => (
    <g>
      <Face x={42} y={48} r={30} mood="open" hair="short" />
      <g transform="rotate(-35 76 66)">
        <rect x={74} y={62} width={6} height={34} rx={3} fill={C.steel} {...T} />
        <ellipse cx={77} cy={58} rx={8} ry={10} fill={C.steel} {...T} />
        <ellipse cx={77} cy={55} rx={6} ry={4} fill={C.white} {...T} />
      </g>
    </g>
  ),
  drink: () => (
    <g>
      <Face x={42} y={48} r={30} mood="open" hair="short" />
      <g transform="rotate(-25 74 60)">
        <path d="M62 40 L86 40 L82 86 L66 86 Z" fill={C.blueLight} {...L} />
        <path d="M63 52 L85 52" stroke={C.blue} strokeWidth={3} />
      </g>
    </g>
  ),
  sleep: () => (
    <g>
      <rect x={6} y={62} width={88} height={20} rx={8} fill={C.blue} {...L} />
      <ellipse cx={24} cy={58} rx={18} ry={9} fill={C.white} {...L} />
      <Face x={28} y={42} r={18} mood="calm" hair="short" />
      <text
        x={56}
        y={34}
        fontSize={16}
        fontWeight={700}
        fill={C.blueDark}
        fontFamily="Noto Sans, sans-serif"
      >
        z
      </text>
      <text
        x={68}
        y={22}
        fontSize={12}
        fontWeight={700}
        fill={C.blueDark}
        fontFamily="Noto Sans, sans-serif"
      >
        z
      </text>
    </g>
  ),
  play: () => (
    <g>
      <rect x={14} y={54} width={32} height={32} rx={3} fill={C.blue} {...L} />
      <rect x={22} y={22} width={30} height={30} rx={3} fill={C.orange} {...L} />
      <circle cx={70} cy={66} r={20} fill={C.yellow} {...L} />
      <path d="M50 66 Q70 54 90 66" fill="none" stroke={C.red} strokeWidth={4} />
    </g>
  ),
  go: () => (
    <g>
      <path
        d="M14 52 Q12 40 20 38 Q28 38 28 50 Q28 62 20 62 Q14 62 14 52 Z"
        fill={C.green}
        {...T}
      />
      <path
        d="M36 70 Q34 58 42 56 Q50 56 50 68 Q50 80 42 80 Q36 80 36 70 Z"
        fill={C.green}
        {...T}
      />
      <Arrow d="M56 50 L90 50 M78 38 L90 50 L78 62" color={C.greenDark} />
    </g>
  ),
  come: () => (
    <g>
      <Hand x={62} y={56} s={1} rotate={-20} />
      <Arrow d="M40 30 Q20 30 16 46 M10 38 L16 48 L26 42" color={C.orange} />
    </g>
  ),
  open: () => (
    <g>
      <Door open />
      <Arrow d="M50 54 L84 54 M72 42 L84 54 L72 66" color={C.greenDark} />
    </g>
  ),
  close: () => (
    <g>
      <Door open={false} />
      <Arrow d="M88 54 L54 54 M66 42 L54 54 L66 66" color={C.blueDark} />
    </g>
  ),
  wash: () => (
    <g>
      <path d="M10 14 L46 14 Q56 14 56 24 L56 30 L48 30 L48 24 L10 24 Z" fill={C.steel} {...L} />
      <Drop x={52} y={42} s={0.9} />
      <Hand x={36} y={72} s={0.8} rotate={60} />
      <g transform="translate(100 0) scale(-1 1)">
        <Hand x={36} y={72} s={0.8} rotate={60} />
      </g>
      <g className="float-up">
        <Bubble x={22} y={46} r={6} />
        <Bubble x={80} y={44} r={7} />
        <Bubble x={70} y={30} r={4} />
      </g>
    </g>
  ),
  spin: () => (
    <g>
      <Spin x={50} y={50}>
        <path d="M50 14 A36 36 0 0 1 86 50" {...O} stroke={C.purple} strokeWidth={6} />
        <path d="M80 40 L86 52 L94 42" {...O} stroke={C.purple} strokeWidth={5} />
        <path d="M50 86 A36 36 0 0 1 14 50" {...O} stroke={C.teal} strokeWidth={6} />
        <path d="M20 60 L14 48 L6 58" {...O} stroke={C.teal} strokeWidth={5} />
      </Spin>
      <circle cx={50} cy={50} r={14} fill={C.yellow} {...L} />
    </g>
  ),
  push: () => (
    <g>
      <rect x={52} y={36} width={40} height={40} rx={4} fill={C.orange} {...L} />
      <Hand x={34} y={56} s={0.9} rotate={90} />
      <path d="M6 44 L16 44 M4 56 L14 56 M6 68 L16 68" {...L} stroke={C.greyDark} />
    </g>
  ),
  jump: () => (
    <g>
      <line x1={10} y1={92} x2={90} y2={92} {...L} />
      <path d="M30 86 Q50 70 70 86" {...O} strokeDasharray="3 5" stroke={C.greyDark} />
      <g className="bob-item">
        <Figure headY={18}>
          <path
            d="M50 30 L50 54 M50 36 L34 26 M50 36 L66 26 M50 54 L38 66 M50 54 L62 66"
            stroke={C.blue}
          />
        </Figure>
      </g>
    </g>
  ),
  run: () => (
    <Figure headX={56} headY={20}>
      <path
        d="M54 32 L48 58 M52 38 L70 46 M52 38 L34 40 M48 58 L66 70 L64 86 M48 58 L36 74 L22 76"
        stroke={C.green}
      />
    </Figure>
  ),
  sit: () => (
    <g>
      <rect x={28} y={60} width={42} height={8} rx={2} fill={C.tan} {...L} />
      <line x1={32} y1={68} x2={32} y2={94} {...L} />
      <line x1={66} y1={68} x2={66} y2={94} {...L} />
      <line x1={30} y1={30} x2={30} y2={62} {...L} strokeWidth={5} />
      <Figure headX={46} headY={22}>
        <path d="M46 34 L46 58 L68 58 L68 82 M46 40 L60 50" stroke={C.purple} />
      </Figure>
    </g>
  ),
  look: () => (
    <g>
      <path d="M8 50 Q50 10 92 50 Q50 90 8 50 Z" fill={C.white} {...L} />
      <circle cx={50} cy={50} r={18} fill={C.blue} {...L} />
      <circle cx={50} cy={50} r={8} fill={C.ink} />
      <circle cx={56} cy={44} r={3} fill={C.white} />
    </g>
  ),
  give: () => (
    <g>
      <Hand x={30} y={66} s={0.85} rotate={80} />
      <circle cx={62} cy={36} r={13} fill={C.red} {...L} />
      <Arrow d="M40 34 L82 34" color={C.orange} />
      <g transform="translate(100 0) scale(-1 1)">
        <Hand x={22} y={74} s={0.7} rotate={80} fill={C.skinLight} />
      </g>
    </g>
  ),
  stop: () => (
    <g>
      <circle cx={50} cy={50} r={44} fill={C.peach} />
      <Hand x={48} y={58} s={1.2} />
    </g>
  ),
  bath: () => (
    <g>
      <path d="M18 44 L66 44 L60 90 Q42 96 24 90 Z" fill={C.blue} {...L} />
      <ellipse cx={42} cy={44} rx={24} ry={6} fill={C.blueLight} {...L} />
      <g transform="rotate(-30 76 36)">
        <rect x={64} y={28} width={22} height={20} rx={3} fill={C.orange} {...L} />
        <rect x={86} y={32} width={10} height={6} rx={3} fill={C.orange} {...T} />
      </g>
      <g className="drip">
        <Drop x={62} y={58} s={0.8} />
        <Drop x={70} y={70} s={0.7} />
      </g>
    </g>
  ),
  help: () => (
    <g>
      <Hand x={38} y={58} s={0.95} rotate={-60} />
      <g transform="translate(100 0) scale(-1 1)">
        <Hand x={38} y={50} s={0.95} rotate={-100} fill={C.skinLight} />
      </g>
      <path d="M50 10 q-6 -6 -10 0 q-2 6 10 12 q12 -6 10 -12 q-4 -6 -10 0 Z" fill={C.pink} {...T} />
    </g>
  ),
};

export const describe: Drawings = {
  on: () => (
    <g>
      <SwitchPlate on />
      <Bulb on />
    </g>
  ),
  off: () => (
    <g>
      <SwitchPlate on={false} />
      <Bulb on={false} />
    </g>
  ),
  fast: () => (
    <g>
      <path d="M6 34 L30 34 M2 50 L26 50 M8 66 L30 66" {...L} stroke={C.blue} strokeWidth={4} />
      <Wheel x={62} y={50} r={30} spokes={5} />
    </g>
  ),
  slow: () => (
    <g>
      <path d="M22 70 Q20 36 50 34 Q80 36 78 70 Z" fill={C.green} {...L} />
      <path
        d="M36 70 L42 50 L58 50 L64 70 M42 50 L50 38 L58 50"
        {...O}
        stroke={C.greenDark}
        strokeWidth={2}
      />
      <path d="M78 64 Q90 62 92 52 Q92 44 84 44 Q78 46 78 54" fill={C.greenLight} {...L} />
      <circle cx={86} cy={50} r={1.8} fill={C.ink} />
      <ellipse cx={30} cy={76} rx={6} ry={4} fill={C.greenLight} {...T} />
      <ellipse cx={68} cy={76} rx={6} ry={4} fill={C.greenLight} {...T} />
      <path d="M22 66 L12 70" {...L} />
    </g>
  ),
  round: () => (
    <g>
      <circle cx={50} cy={50} r={28} fill={C.yellow} {...L} />
      <Spin x={50} y={50}>
        <path d="M50 10 A40 40 0 1 1 14 32" {...O} stroke={C.orange} strokeDasharray="6 6" />
        <path d="M8 26 L14 34 L22 26" {...O} stroke={C.orange} />
      </Spin>
    </g>
  ),
  big: () => (
    <g>
      <circle cx={42} cy={54} r={36} fill={C.blue} {...L} />
      <circle cx={88} cy={82} r={8} fill={C.greyLight} {...T} />
    </g>
  ),
  little: () => (
    <g>
      <circle
        cx={34}
        cy={48}
        r={30}
        fill="none"
        stroke={C.grey}
        strokeWidth={2.5}
        strokeDasharray="5 6"
      />
      <circle cx={76} cy={74} r={12} fill={C.blue} {...L} />
    </g>
  ),
  wet: () => (
    <g>
      <path
        d="M30 20 L42 16 Q50 24 58 16 L70 20 L84 34 L76 44 L70 38 L70 86 L30 86 L30 38 L24 44 L16 34 Z"
        fill={C.blue}
        {...L}
      />
      <Drop x={40} y={94} s={0.8} />
      <Drop x={60} y={96} s={0.7} />
      <Drop x={50} y={56} s={0.9} fill={C.blueLight} />
    </g>
  ),
  dry: () => (
    <g>
      <circle cx={82} cy={18} r={10} fill={C.yellow} {...T} />
      <path
        d="M26 24 L38 20 Q46 28 54 20 L66 24 L80 38 L72 48 L66 42 L66 90 L26 90 L26 42 L20 48 L12 38 Z"
        fill={C.orange}
        {...L}
      />
    </g>
  ),
  hot: () => (
    <g>
      <path d="M34 30 q-6 -8 0 -16 M50 28 q-6 -8 0 -16 M66 30 q-6 -8 0 -16" {...O} stroke={C.red} />
      <path d="M14 44 L86 44 Q84 84 50 86 Q16 84 14 44 Z" fill={C.red} {...L} />
      <ellipse cx={50} cy={44} rx={36} ry={7} fill={C.orange} {...L} />
    </g>
  ),
  cold: () => (
    <g>
      <rect
        x={14}
        y={40}
        width={34}
        height={34}
        rx={6}
        fill={C.blueLight}
        {...L}
        transform="rotate(-8 31 57)"
      />
      <rect
        x={50}
        y={30}
        width={36}
        height={36}
        rx={6}
        fill={C.blueLight}
        {...L}
        transform="rotate(10 68 48)"
      />
      <path
        d="M22 50 L30 46 M58 40 L68 40"
        stroke={C.white}
        strokeWidth={3}
        strokeLinecap="round"
      />
      <path d="M70 82 L70 98 M62 86 L78 94 M62 94 L78 86" {...T} stroke={C.blueDark} />
    </g>
  ),
  more: () => (
    <g>
      <circle cx={30} cy={64} r={18} fill={C.tan} {...L} />
      <circle cx={62} cy={64} r={18} fill={C.tan} {...L} />
      <circle cx={46} cy={40} r={18} fill={C.tan} {...L} />
      <path d="M80 18 L80 42 M68 30 L92 30" {...L} stroke={C.greenDark} strokeWidth={6} />
    </g>
  ),
  'all-done': () => (
    <g>
      <circle cx={50} cy={50} r={38} fill={C.greenLight} {...L} />
      <path d="M32 52 L45 64 L70 38" {...O} stroke={C.greenDark} strokeWidth={7} />
    </g>
  ),
  yes: () => (
    <g>
      <circle cx={50} cy={50} r={44} fill={C.greenLight} />
      <path d="M30 50 L30 84 L42 84 L42 50 Z" fill={C.skin} {...L} />
      <path
        d="M42 52 L52 30 Q54 20 60 22 Q66 24 62 38 L60 48 L76 48 Q84 50 80 58 L76 80 Q74 86 66 86 L42 84 Z"
        fill={C.skin}
        {...L}
      />
    </g>
  ),
  no: () => (
    <g>
      <path d="M8 40 Q2 50 8 60 M92 40 Q98 50 92 60" {...O} stroke={C.greyDark} />
      <Face r={32} mood="neutral" hair="short" />
    </g>
  ),
  red: () => <Paint fill="#e86a5c" />,
  blue: () => <Paint fill="#5b9be0" />,
  yellow: () => <Paint fill="#f6cc45" />,
  green: () => <Paint fill="#6cbf5a" />,
};

/** Spinning fan blades on their own (used in rewards and the all-done screen). */
export const extras: Drawings = {
  blades: () => (
    <g>
      <FanBlades x={50} y={50} len={24} />
      <circle cx={50} cy={50} r={9} fill={C.white} {...L} />
    </g>
  ),
};
