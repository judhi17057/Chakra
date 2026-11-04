/** Simple, consistent control icons (same everywhere so the child learns them once). */
const S = {
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 7,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
} as const;

export const BackIcon = () => (
  <svg viewBox="0 0 100 100" aria-hidden="true">
    <path d="M60 22 L32 50 L60 78" {...S} />
  </svg>
);

export const NextIcon = () => (
  <svg viewBox="0 0 100 100" aria-hidden="true">
    <path d="M40 22 L68 50 L40 78" {...S} />
  </svg>
);

export const PrevIcon = BackIcon;

export const SpeakerIcon = () => (
  <svg viewBox="0 0 100 100" aria-hidden="true">
    <path
      d="M18 40 L34 40 L54 22 L54 78 L34 60 L18 60 Z"
      {...S}
      strokeWidth={6}
      fill="currentColor"
      fillOpacity={0.15}
    />
    <path d="M66 36 Q76 50 66 64" {...S} strokeWidth={6} />
    <path d="M76 26 Q92 50 76 74" {...S} strokeWidth={6} />
  </svg>
);

/** Slow = a gentle snail-like curl, used for "say it slowly". */
export const SlowIcon = () => (
  <svg viewBox="0 0 100 100" aria-hidden="true">
    <path d="M20 72 L80 72" {...S} strokeWidth={6} />
    <path
      d="M30 72 Q26 40 50 38 Q72 38 70 58 Q68 70 54 68 Q42 66 44 56 Q46 48 54 50"
      {...S}
      strokeWidth={6}
    />
    <path d="M76 72 Q84 60 80 48" {...S} strokeWidth={6} />
  </svg>
);

export const HomeIcon = () => (
  <svg viewBox="0 0 100 100" aria-hidden="true">
    <path d="M18 50 L50 22 L82 50 M28 42 L28 80 L72 80 L72 42" {...S} />
  </svg>
);

export const AgainIcon = () => (
  <svg viewBox="0 0 100 100" aria-hidden="true">
    <path d="M74 38 A28 28 0 1 0 78 58" {...S} />
    <path d="M76 20 L76 40 L56 40" {...S} />
  </svg>
);

export const MicIcon = () => (
  <svg viewBox="0 0 100 100" aria-hidden="true">
    <rect x={38} y={14} width={24} height={44} rx={12} {...S} strokeWidth={6} />
    <path d="M26 48 Q26 72 50 72 Q74 72 74 48 M50 72 L50 86 M38 86 L62 86" {...S} strokeWidth={6} />
  </svg>
);
