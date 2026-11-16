/** Pictures for the extra Talker core words, the quick buttons and phrases. */
import { C, Face, Hand, L, O, Shoulders, Spin, T } from './kit';
import type { Drawings } from './types';

const ArrowPath = ({ d, color }: { d: string; color: string }) => (
  <path
    d={d}
    fill="none"
    stroke={color}
    strokeWidth={7}
    strokeLinecap="round"
    strokeLinejoin="round"
  />
);

const Box = ({
  x = 22,
  y = 52,
  w = 56,
  h = 36,
}: {
  x?: number;
  y?: number;
  w?: number;
  h?: number;
}) => (
  <g>
    <path
      d={`M${x} ${y} L${x + w} ${y} L${x + w - 4} ${y + h} L${x + 4} ${y + h} Z`}
      fill={C.tan}
      {...L}
    />
    <ellipse cx={x + w / 2} cy={y} rx={w / 2} ry={6} fill={C.brown} {...L} />
  </g>
);

export const talkerWords: Drawings = {
  like: () => (
    <g>
      <path
        d="M50 86 C8 58 12 20 35 20 C45 20 50 28 50 33 C50 28 55 20 65 20 C88 20 92 58 50 86 Z"
        fill={C.pink}
        {...L}
      />
      <path
        d="M28 38 Q30 30 37 28"
        stroke={C.white}
        strokeWidth={4}
        strokeLinecap="round"
        fill="none"
      />
    </g>
  ),
  turn: () => (
    <g>
      <circle cx={50} cy={54} r={24} fill={C.greyLight} {...L} />
      <line x1={50} y1={54} x2={50} y2={36} {...L} strokeWidth={5} />
      <Spin x={50} y={54}>
        <path d="M16 54 A34 34 0 0 1 78 34" {...O} stroke={C.orange} strokeWidth={6} />
        <path d="M70 26 L80 36 L68 42" {...O} stroke={C.orange} strokeWidth={6} />
      </Spin>
    </g>
  ),
  put: () => (
    <g>
      <Box />
      <rect x={40} y={26} width={20} height={20} rx={3} fill={C.blue} {...L} />
      <Hand x={52} y={14} s={0.5} rotate={180} />
      <ArrowPath d="M82 22 L82 42 M74 34 L82 44 L90 34" color={C.greenDark} />
    </g>
  ),
  wait: () => (
    <g>
      <Hand x={48} y={48} s={1.05} />
      <circle cx={30} cy={90} r={5} fill={C.greyDark} />
      <circle cx={50} cy={90} r={5} fill={C.greyDark} />
      <circle cx={70} cy={90} r={5} fill={C.greyDark} />
    </g>
  ),
  mine: () => (
    <g>
      <Shoulders fill={C.yellow} />
      <Face y={40} r={24} hair="short" mood="happy" />
      <circle cx={50} cy={84} r={14} fill={C.red} {...L} />
      <path
        d="M22 96 Q30 76 44 78 M78 96 Q70 76 56 78"
        {...L}
        fill="none"
        stroke={C.skinDark}
        strokeWidth={7}
      />
    </g>
  ),
  this: () => (
    <g>
      <circle cx={50} cy={74} r={18} fill={C.yellow} {...L} />
      <ArrowPath d="M50 10 L50 42 M38 32 L50 46 L62 32" color={C.blueDark} />
    </g>
  ),
  that: () => (
    <g>
      <circle cx={78} cy={24} r={12} fill={C.yellow} {...L} />
      <path
        d="M16 84 L56 44"
        fill="none"
        stroke={C.blueDark}
        strokeWidth={7}
        strokeLinecap="round"
        strokeDasharray="2 14"
      />
      <ArrowPath d="M46 38 L62 38 L62 54" color={C.blueDark} />
      <circle cx={16} cy={84} r={7} fill={C.skin} {...T} />
    </g>
  ),
  here: () => (
    <g>
      <ellipse cx={50} cy={84} rx={30} ry={8} fill={C.greenLight} {...L} />
      <path
        d="M50 80 C30 52 26 44 26 34 A24 24 0 0 1 74 34 C74 44 70 52 50 80 Z"
        fill={C.red}
        {...L}
      />
      <circle cx={50} cy={34} r={9} fill={C.white} {...T} />
    </g>
  ),
  again: () => (
    <Spin x={50} y={50}>
      <path d="M76 36 A30 30 0 1 0 80 58" {...O} stroke={C.teal} strokeWidth={8} />
      <path d="M80 16 L80 40 L56 40" {...O} stroke={C.teal} strokeWidth={8} />
    </Spin>
  ),
  up: () => <path d="M50 10 L82 46 L62 46 L62 90 L38 90 L38 46 L18 46 Z" fill={C.blue} {...L} />,
  down: () => (
    <path d="M50 90 L82 54 L62 54 L62 10 L38 10 L38 54 L18 54 Z" fill={C.orange} {...L} />
  ),
  in: () => (
    <g>
      <circle cx={50} cy={22} r={12} fill={C.red} {...L} />
      <ArrowPath d="M50 38 L50 54 M42 48 L50 56 L58 48" color={C.greenDark} />
      <Box x={20} y={60} w={60} h={30} />
    </g>
  ),
  what: () => (
    <g>
      <circle cx={50} cy={50} r={42} fill={C.lavender} {...L} />
      <path
        d="M36 38 Q36 22 50 22 Q66 22 66 36 Q66 46 54 52 Q50 54 50 62"
        {...O}
        strokeWidth={8}
        stroke={C.ink}
      />
      <circle cx={50} cy={76} r={5} fill={C.ink} />
    </g>
  ),
  where: () => (
    <g>
      <circle cx={42} cy={42} r={28} fill={C.blueLight} {...L} strokeWidth={5} />
      <line x1={62} y1={62} x2={88} y2={88} {...L} strokeWidth={9} />
      <path d="M33 36 Q33 26 42 26 Q52 26 52 35 Q52 41 45 44 Q42 45 42 50" {...O} strokeWidth={5} />
      <circle cx={42} cy={58} r={3.2} fill={C.ink} />
    </g>
  ),
  'dont-want': () => (
    <g>
      <ellipse cx={76} cy={66} rx={18} ry={6} fill={C.steel} {...L} />
      <circle cx={76} cy={56} r={10} fill={C.tan} {...T} />
      <Hand x={36} y={54} s={0.95} rotate={20} />
      <path d="M58 30 L66 26 M60 44 L70 44" {...L} stroke={C.greyDark} />
    </g>
  ),
  /** Quick button: "I need a break". */
  break: () => (
    <g>
      <ellipse cx={50} cy={84} rx={40} ry={12} fill={C.lavender} {...L} />
      <Face y={46} r={28} mood="calm" hair="short" />
      <rect x={72} y={8} width={8} height={24} rx={3} fill={C.blueDark} />
      <rect x={86} y={8} width={8} height={24} rx={3} fill={C.blueDark} />
    </g>
  ),
  /** Quick button: "Too loud". */
  'too-loud': () => (
    <g>
      <Face y={52} r={28} mood="sad" hair="short" ears={false} />
      <ellipse cx={20} cy={54} rx={9} ry={13} fill={C.skinDark} {...L} />
      <ellipse cx={80} cy={54} rx={9} ry={13} fill={C.skinDark} {...L} />
      <path d="M4 20 Q10 28 4 36 M14 12 Q24 26 14 40" {...O} stroke={C.orange} />
      <path d="M96 20 Q90 28 96 36 M86 12 Q76 26 86 40" {...O} stroke={C.orange} />
    </g>
  ),
  /** Tab picture for "more words" (folders). */
  folder: () => (
    <g>
      <path
        d="M8 26 Q8 18 16 18 L38 18 L46 28 L84 28 Q92 28 92 36 L92 78 Q92 86 84 86 L16 86 Q8 86 8 78 Z"
        fill={C.yellow}
        {...L}
      />
      <path d="M8 40 L92 40" {...L} />
      <circle cx={34} cy={62} r={8} fill={C.blue} {...T} />
      <rect x={52} y={54} width={16} height={16} rx={3} fill={C.red} {...T} />
    </g>
  ),
  /** Default picture for one of his own phrases. */
  phrase: () => (
    <g>
      <path
        d="M10 20 Q10 10 20 10 L80 10 Q90 10 90 20 L90 60 Q90 70 80 70 L42 70 L24 88 L28 70 L20 70 Q10 70 10 60 Z"
        fill={C.yellowLight}
        {...L}
      />
      <path
        d="M50 58 C30 44 32 26 42 26 Q48 26 50 32 Q52 26 58 26 C68 26 70 44 50 58 Z"
        fill={C.pink}
        {...T}
      />
    </g>
  ),
};
