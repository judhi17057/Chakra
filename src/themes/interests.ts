/**
 * Interest themes: how each favourite looks and sounds when it is used as a reward
 * or decoration. Parent-added interests (any word) use that word's picture and sound.
 */
import { interestById } from '../content';
import { getWord } from '../state/library';

export interface InterestTheme {
  id: string;
  /** Picture used for rewards. */
  picture: string;
  /** Sound played with the reward. */
  sound: string;
  /** 'roll' rolls across the bottom; 'centre' spins/runs in the middle. */
  style: 'roll' | 'centre';
}

const BUILT_IN: Record<string, InterestTheme> = {
  fan: { id: 'fan', picture: 'fan', sound: 'whir', style: 'centre' },
  wheel: { id: 'wheel', picture: 'wheel', sound: 'roll', style: 'roll' },
  washer: { id: 'washer', picture: 'washing-machine', sound: 'hum', style: 'centre' },
};

export function interestTheme(id: string): InterestTheme {
  const known = BUILT_IN[id];
  if (known) return known;
  const fromContent = interestById(id);
  const wordId = fromContent?.word ?? id;
  const w = getWord(wordId);
  return {
    id,
    picture: w?.picture ?? wordId,
    sound: w?.sound ?? 'chime',
    style: w?.motion === 'roll' ? 'roll' : 'centre',
  };
}
