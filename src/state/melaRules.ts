/**
 * The reward rules, in one place and easy to test.
 *
 *   finished task → part of a spoke lights up on his wheel
 *   5 spokes lit  → a new ride for his mela, in 5 pieces, which HE builds
 *   ride built    → it stays in his mela for ever
 *
 * Nothing is ever taken away. There is no timer, no score and no way to lose.
 */

export type RideId =
  | 'giantwheel'
  | 'carousel'
  | 'train'
  | 'windmill'
  | 'phirki'
  | 'swings'
  | 'fan'
  | 'washer'
  | 'auto'
  | 'lattu';

/** Every ride's fixed place in the mela (0 = front). Rides never move. */
export const PLOTS: RideId[] = [
  'giantwheel',
  'phirki',
  'train',
  'fan',
  'carousel',
  'lattu',
  'swings',
  'washer',
  'windmill',
  'auto',
];

/** The word that names each ride (so rides teach words too). */
export const RIDE_WORD: Record<RideId, string> = {
  giantwheel: 'giant-wheel',
  carousel: 'merry-go-round',
  train: 'train',
  windmill: 'windmill',
  phirki: 'pinwheel',
  swings: 'swing',
  fan: 'fan',
  washer: 'washing-machine',
  auto: 'auto',
  lattu: 'top',
};

/** Building order: rides close to his current favourite come first. */
const ORDER: Record<string, RideId[]> = {
  fan: [
    'fan',
    'giantwheel',
    'phirki',
    'windmill',
    'carousel',
    'train',
    'lattu',
    'washer',
    'swings',
    'auto',
  ],
  wheel: [
    'giantwheel',
    'train',
    'auto',
    'carousel',
    'lattu',
    'fan',
    'swings',
    'windmill',
    'washer',
    'phirki',
  ],
  washer: [
    'washer',
    'giantwheel',
    'carousel',
    'fan',
    'lattu',
    'train',
    'phirki',
    'swings',
    'windmill',
    'auto',
  ],
};

export const SPOKES = 5;
/** One spoke is six small steps, so easy taps can light a third or a half of it. */
export const SPOKE = 6;
export const WHEEL = SPOKES * SPOKE;

export type Deed = 'word' | 'choice' | 'sentence' | 'tried' | 'said' | 'wrote' | 'real-life';
/** How much of a spoke each thing lights up. Speaking and writing count most. */
export const WORTH: Record<Deed, number> = {
  word: 2,
  choice: 3,
  tried: 3,
  sentence: SPOKE,
  said: SPOKE,
  wrote: SPOKE,
  'real-life': SPOKE,
};

export interface MelaState {
  /** Steps lit on the current wheel, 0 … WHEEL-1. */
  steps: number;
  /** Full wheels waiting to be turned into a ride. */
  ready: number;
  /** Rides already standing, in the order he built them. */
  rides: RideId[];
  /** After all ten rides: decorations (lanterns, flags, trees…). */
  extras: number;
}

export const firstRide = (interest: string): RideId => (ORDER[interest] ?? ORDER.wheel)![0]!;

/** He starts with one ride already turning, so the mela is alive from the first minute. */
export const newMela = (interest: string): MelaState => ({
  steps: 0,
  ready: 0,
  rides: [firstRide(interest)],
  extras: 0,
});

export function nextRide(state: MelaState, interest: string): RideId | null {
  return (ORDER[interest] ?? ORDER.wheel)!.find((r) => !state.rides.includes(r)) ?? null;
}

export function earn(state: MelaState, deed: Deed): MelaState {
  const total = state.steps + WORTH[deed];
  return { ...state, steps: total % WHEEL, ready: state.ready + Math.floor(total / WHEEL) };
}

/** Spokes lit so far (a full wheel waiting to be used shows all five). */
export function litSpokes(state: MelaState): number {
  return state.ready > 0 ? SPOKES : state.steps / SPOKE;
}

/** He finished building: the ride (or a decoration, once all ten stand) joins the mela. */
export function built(state: MelaState, ride: RideId | null): MelaState {
  if (state.ready < 1) return state;
  const ready = state.ready - 1;
  if (!ride || state.rides.includes(ride)) return { ...state, ready, extras: state.extras + 1 };
  return { ...state, ready, rides: [...state.rides, ride] };
}
