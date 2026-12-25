/** People, the body and feelings, built from one friendly face. */
import { C, Face, Hand, L, O, Shoulders, T } from './kit';
import type { Drawings } from './types';

const Saree = ({ fill, border }: { fill: string; border: string }) => (
  <g>
    <Shoulders fill={fill} />
    <path d="M26 100 Q32 86 50 80 L72 92 L74 100 Z" fill={border} opacity={0.9} {...T} />
  </g>
);

export const people: Drawings = {
  me: () => (
    <g>
      <Shoulders fill={C.yellow} />
      <Face y={44} r={26} hair="short" />
      <Hand x={52} y={90} s={0.55} rotate={-100} />
    </g>
  ),
  you: () => (
    <g>
      <Shoulders fill={C.green} />
      <Face y={44} r={26} hair="plaits" skin={C.skinLight} />
      <g transform="translate(80 80) rotate(-30)">
        <rect x={-6} y={-4} width={20} height={8} rx={4} fill={C.skinLight} {...T} />
        <circle cx={-6} cy={0} r={6} fill={C.skinLight} {...T} />
      </g>
    </g>
  ),
  mummy: () => (
    <g>
      <Saree fill={C.pink} border={C.purple} />
      <Face y={44} r={26} hair="long" bindi />
    </g>
  ),
  papa: () => (
    <g>
      <Shoulders fill={C.blue} />
      <path d="M42 76 L50 88 L58 76" fill={C.white} {...T} />
      <Face y={44} r={26} hair="short" moustache skin={C.skinDark} />
    </g>
  ),
  dadi: () => (
    <g>
      <Saree fill={C.cream} border={C.orange} />
      <Face y={44} r={26} hair="bun" hairColor={C.hairGrey} glasses bindi />
    </g>
  ),
  dada: () => (
    <g>
      <Shoulders fill={C.white} />
      <Face y={44} r={26} hair="bald" hairColor={C.hairGrey} glasses moustache skin={C.skinDark} />
    </g>
  ),
  nani: () => (
    <g>
      <Saree fill={C.mint} border={C.teal} />
      <Face y={44} r={26} hair="bun" hairColor={C.hairGrey} skin={C.skinLight} />
    </g>
  ),
  nana: () => (
    <g>
      <Shoulders fill={C.tan} />
      <Face y={44} r={26} hair="bald" hairColor={C.hairGrey} beard skin={C.skinLight} />
    </g>
  ),
  didi: () => (
    <g>
      <Shoulders fill={C.purple} />
      <Face y={44} r={25} hair="plaits" />
    </g>
  ),
  bhaiya: () => (
    <g>
      <Shoulders fill={C.orange} />
      <Face y={44} r={25} hair="short" skin={C.skinLight} />
    </g>
  ),
  baby: () => (
    <g>
      <Shoulders fill={C.yellowLight} w={48} />
      <Face y={50} r={28} hair="tuft" mood="happy" skin={C.skinLight} />
    </g>
  ),
  teacher: () => (
    <g>
      <rect x={4} y={8} width={34} height={26} rx={2} fill={C.greenDark} {...L} />
      <path
        d="M10 18 L18 18 M10 26 L30 26"
        stroke={C.white}
        strokeWidth={2}
        strokeLinecap="round"
      />
      <Saree fill={C.lavender} border={C.blue} />
      <Face x={56} y={46} r={24} hair="bun" glasses />
    </g>
  ),
  doctor: () => (
    <g>
      <Shoulders fill={C.white} />
      <path d="M38 80 Q36 96 48 96 Q60 96 60 86" {...O} stroke={C.blueDark} />
      <circle cx={60} cy={86} r={3.5} fill={C.grey} {...T} />
      <Face y={44} r={26} hair="short" glasses />
    </g>
  ),
  friend: () => (
    <g>
      <Shoulders x={30} w={40} fill={C.blue} />
      <Shoulders x={70} w={40} fill={C.pink} />
      <Face x={30} y={50} r={18} hair="short" />
      <Face x={70} y={50} r={18} hair="plaits" skin={C.skinLight} />
    </g>
  ),
};

export const body: Drawings = {
  head: () => <Face r={32} glow="head" />,
  eyes: () => <Face r={34} glow="eyes" mood="smile" />,
  nose: () => <Face r={34} glow="nose" />,
  mouth: () => <Face r={34} glow="mouth" mood="open" />,
  ears: () => <Face r={30} glow="ears" />,
  teeth: () => <Face r={34} mood="teeth" />,
  hair: () => <Face r={32} glow="hair" hair="short" />,
  hands: () => (
    <g>
      <Hand x={34} y={58} s={1.15} rotate={-12} />
      <g transform="translate(100 0) scale(-1 1)">
        <Hand x={34} y={58} s={1.15} rotate={-12} />
      </g>
    </g>
  ),
  feet: () => (
    <g>
      {[30, 70].map((x, i) => (
        <g key={x} transform={i ? `translate(${x} 0) scale(-1 1) translate(${-x} 0)` : undefined}>
          <path
            d={`M${x - 10} 40 Q${x - 14} 70 ${x - 8} 86 Q${x} 94 ${x + 8} 86 Q${x + 12} 66 ${x + 8} 40 Q${x} 30 ${x - 10} 40 Z`}
            fill={C.skin}
            {...L}
          />
          {[0, 1, 2, 3, 4].map((t) => (
            <circle
              key={t}
              cx={x - 9 + t * 4.5}
              cy={36 - (t === 0 ? 4 : t === 4 ? -3 : 1)}
              r={t === 0 ? 4 : 3}
              fill={C.skin}
              {...T}
            />
          ))}
        </g>
      ))}
    </g>
  ),
  tummy: () => (
    <g>
      <path d="M14 82 Q10 56 26 46" fill="none" {...L} stroke={C.skin} strokeWidth={11} />
      <path d="M86 82 Q90 56 74 46" fill="none" {...L} stroke={C.skin} strokeWidth={11} />
      <path d="M26 90 L26 52 Q26 38 42 38 L58 38 Q74 38 74 52 L74 90 Z" fill={C.skin} {...L} />
      <circle cx={50} cy={66} r={17} fill={C.yellow} fillOpacity={0.55} />
      <path d="M47 67 q3 4 6 0" {...O} />
      <path d="M24 84 L76 84 L78 99 L53 99 L50 93 L47 99 L22 99 Z" fill={C.blue} {...L} />
      <Face x={50} y={19} r={16} hair="short" />
    </g>
  ),
};

export const feelings: Drawings = {
  happy: () => <Face r={36} mood="happy" ears={false} hair="none" skin={C.yellow} />,
  sad: () => (
    <g>
      <Face r={36} mood="sad" ears={false} hair="none" skin={C.blueLight} />
      <path d="M33 52 q-3 6 0 8 q3 -2 0 -8 Z" fill={C.blue} {...T} />
    </g>
  ),
  angry: () => <Face r={36} mood="angry" ears={false} hair="none" skin={C.peach} />,
  scared: () => <Face r={36} mood="scared" ears={false} hair="none" skin={C.lavender} />,
  tired: () => (
    <g>
      <Face r={36} mood="tired" ears={false} hair="none" skin={C.greyLight} />
      <text
        x={78}
        y={22}
        fontSize={14}
        fontWeight={700}
        fill={C.greyDark}
        fontFamily="Noto Sans, sans-serif"
      >
        z
      </text>
      <text
        x={86}
        y={12}
        fontSize={10}
        fontWeight={700}
        fill={C.greyDark}
        fontFamily="Noto Sans, sans-serif"
      >
        z
      </text>
    </g>
  ),
  hungry: () => (
    <g>
      <Face x={42} y={44} r={30} mood="yum" ears={false} hair="none" skin={C.peach} />
      <ellipse cx={74} cy={86} rx={22} ry={8} fill={C.steel} {...L} />
      <circle cx={74} cy={80} r={8} fill={C.tan} {...T} />
    </g>
  ),
  hurt: () => (
    <g>
      <Face r={36} mood="sad" ears={false} hair="none" skin={C.peach} />
      <g transform="rotate(-30 66 36)">
        <rect x={54} y={30} width={26} height={12} rx={6} fill={C.tan} {...T} />
        <rect x={63} y={30} width={8} height={12} fill={C.cream} {...T} />
      </g>
    </g>
  ),
  calm: () => <Face r={36} mood="calm" ears={false} hair="none" skin={C.mint} />,
};
