/** The adult question behind the hidden corner: "Tap 7 + 6". Pure, so it is easy to test. */
import { shuffle } from '../learning/shuffle';

export interface GateQuestion {
  a: number;
  b: number;
  answer: number;
  options: number[];
}

export function makeGateQuestion(rand: () => number = Math.random): GateQuestion {
  const a = 4 + Math.floor(rand() * 6); // 4..9
  const b = 3 + Math.floor(rand() * 7); // 3..9
  const answer = a + b;
  const options = new Set<number>([answer]);
  const near = [-3, -2, -1, 1, 2, 3, 4, -4, 5, -5];
  for (const d of shuffle(near, rand)) {
    if (options.size >= 6) break;
    if (answer + d > 0) options.add(answer + d);
  }
  return { a, b, answer, options: shuffle([...options], rand) };
}

export const HOLD_MS = 3000;
