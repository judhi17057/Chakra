/**
 * Errorless difficulty ladder.
 * - Level 0 always means "only the right answer is offered".
 * - It rises SLOWLY: only after several answers in a row he gave on his own.
 * - It drops back SILENTLY after a couple of times he needed the gentle prompt.
 * Nothing is ever lost or shown as a score.
 */

export type Outcome = 'independent' | 'prompted';

export interface LadderState {
  level: number;
  /** Answers on his own in a row at this level. */
  streak: number;
  /** Prompted answers in a row at this level. */
  needed: number;
}

export interface LadderRules {
  min: number;
  max: number;
  upAfter: number;
  downAfter: number;
}

export const GENTLE: Omit<LadderRules, 'max'> = { min: 0, upAfter: 4, downAfter: 2 };
export const STEADY: Omit<LadderRules, 'max'> = { min: 0, upAfter: 3, downAfter: 2 };

export function rulesFor(speed: 'gentle' | 'steady', max: number): LadderRules {
  return { ...(speed === 'steady' ? STEADY : GENTLE), max };
}

export const startLadder = (level = 0): LadderState => ({ level, streak: 0, needed: 0 });

export function stepLadder(state: LadderState, outcome: Outcome, rules: LadderRules): LadderState {
  if (outcome === 'independent') {
    const streak = state.streak + 1;
    if (streak >= rules.upAfter && state.level < rules.max)
      return { level: state.level + 1, streak: 0, needed: 0 };
    return { level: state.level, streak, needed: 0 };
  }
  const needed = state.needed + 1;
  if (needed >= rules.downAfter && state.level > rules.min)
    return { level: state.level - 1, streak: 0, needed: 0 };
  return { level: state.level, streak: 0, needed };
}
