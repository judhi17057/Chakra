/**
 * Pure logic for Sentences (tested in sentenceLogic.test.ts).
 *
 * Builder: the child picks one card per slot. The choices at each slot come only from
 * real stored sentences in the active language, so every path ends in a correct,
 * natural sentence (the verb is last in Hindi/Gujarati/Marathi, etc.).
 */
import type { Card, ResolvedSentence } from '../../content';

export const sameCard = (a: Card, b: Card) => a.picture === b.picture && a.text === b.text;

/** Sentences that start with the cards already picked. */
export function matching(pool: ResolvedSentence[], picked: Card[]): ResolvedSentence[] {
  return pool.filter(
    (s) =>
      s.cards.length > picked.length &&
      picked.every((c, i) => s.cards[i] && sameCard(s.cards[i]!, c)),
  );
}

/** Distinct cards that can go in the next slot. */
export function nextOptions(pool: ResolvedSentence[], picked: Card[], max = 4): Card[] {
  const out: Card[] = [];
  for (const s of matching(pool, picked)) {
    const c = s.cards[picked.length]!;
    if (!out.some((o) => sameCard(o, c))) out.push(c);
    if (out.length >= max) break;
  }
  return out;
}

/** The finished sentence, if the picked cards make a whole one. */
export function completed(pool: ResolvedSentence[], picked: Card[]): ResolvedSentence | undefined {
  return pool.find(
    (s) => s.cards.length === picked.length && s.cards.every((c, i) => sameCard(c, picked[i]!)),
  );
}

/**
 * "Put in order" hint levels (from the errorless ladder):
 *   0 – only the next card is offered, strong picture ghost in the slot
 *   1 – all cards offered, strong ghost pictures in the slots
 *   2 – all cards, faint ghosts
 *   3 – all cards, empty slots (the prompt still helps after a quiet wait)
 */
export const FIX_MAX_LEVEL = 3;

export function ghostClass(level: number): 'ghost-strong' | 'ghost-faint' | 'ghost-none' {
  if (level <= 1) return 'ghost-strong';
  if (level === 2) return 'ghost-faint';
  return 'ghost-none';
}

/** Which tray cards are visible at this level, given how many are already placed. */
export function visibleTray<T>(
  tray: { item: T; target: number }[],
  placedCount: number,
  level: number,
) {
  if (level === 0) return tray.filter((t) => t.target === placedCount);
  return tray;
}

/** Tapping a tray card: it goes in only if it is the next card. Otherwise it is just named. */
export function tapResult(target: number, placedCount: number): 'place' | 'name' {
  return target === placedCount ? 'place' : 'name';
}
