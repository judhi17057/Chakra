/** "F – fan": the first letter of a word, using what he already knows (the alphabet). */
import type { Lang } from '../content/types';

/** First user-visible character (grapheme), so Indian-script letters with marks stay whole. */
export function firstGrapheme(text: string): string {
  const t = text.trim();
  if (!t) return '';
  const Seg = (
    Intl as unknown as {
      Segmenter?: new (
        l?: string,
        o?: { granularity: string },
      ) => { segment(s: string): Iterable<{ segment: string }> };
    }
  ).Segmenter;
  if (Seg) {
    for (const s of new Seg(undefined, { granularity: 'grapheme' }).segment(t)) return s.segment;
  }
  return Array.from(t)[0] ?? '';
}

export function letterLink(word: string, lang: Lang): string {
  const first = firstGrapheme(word);
  if (!first) return '';
  return `${lang === 'en' ? first.toUpperCase() : first} – ${word}`;
}
