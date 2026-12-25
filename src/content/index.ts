/**
 * Helpers for reading the content file. Pure functions only – easy to test.
 */
import {
  choicePairs,
  coreBoard,
  interests,
  languages,
  phraseStarters,
  quickPhrases,
  sentences,
  talkerFolders,
  ui,
  uiReview,
  words,
} from './content';
import type { CategoryId, Interest, Lang, LangText, Sentence, UiStrings, Word } from './types';

export {
  choicePairs,
  coreBoard,
  interests,
  languages,
  phraseStarters,
  quickPhrases,
  sentences,
  talkerFolders,
  ui,
  words,
};
export type * from './types';

export const LANG_CODES: Lang[] = languages.map((l) => l.code);
export const DEFAULT_LANG: Lang = 'en';

export const wordsById: ReadonlyMap<string, Word> = new Map(words.map((w) => [w.id, w]));
export const sentencesById: ReadonlyMap<string, Sentence> = new Map(
  sentences.map((s) => [s.id, s]),
);

export function languageInfo(lang: Lang) {
  return languages.find((l) => l.code === lang) ?? languages[0]!;
}

/** Result of looking up text in the active language. */
export interface Resolved {
  text: string;
  /** The language the text is actually in (English when the active one is missing). */
  lang: Lang;
  /** True when we fell back to English. */
  fallback: boolean;
}

/** Text in `lang`, falling back to English when that language is missing or empty. */
export function resolveText(text: LangText | Partial<LangText>, lang: Lang): Resolved {
  const value = text[lang];
  if (value && value.trim()) return { text: value, lang, fallback: false };
  return { text: text.en ?? '', lang: 'en', fallback: lang !== 'en' };
}

/** One picture card in a sentence. */
export interface Card {
  /** Word id whose picture is shown. */
  picture: string;
  /** What the card says in this language. */
  text: string;
}

/** Parse 'fan: The fan | spin: is spinning' into cards. */
export function parseCards(line: string): Card[] {
  return line
    .split('|')
    .map((piece) => piece.trim())
    .filter(Boolean)
    .map((piece) => {
      const i = piece.indexOf(':');
      if (i < 0) return { picture: piece.trim(), text: piece.trim() };
      return { picture: piece.slice(0, i).trim(), text: piece.slice(i + 1).trim() };
    });
}

export interface ResolvedSentence {
  id: string;
  cards: Card[];
  /** The whole sentence as spoken. */
  text: string;
  lang: Lang;
  fallback: boolean;
}

/** Join cards into a full sentence. Each language's cards are already in its own order. */
export function joinCards(cards: Card[]): string {
  return cards
    .map((c) => c.text)
    .join(' ')
    .replace(/\s+([,?!।])/g, '$1')
    .trim();
}

export function resolveSentence(s: Pick<Sentence, 'id' | 'cards'>, lang: Lang): ResolvedSentence {
  const line = s.cards[lang];
  const useLang: Lang = line && line.trim() ? lang : 'en';
  const cards = parseCards(s.cards[useLang] ?? s.cards.en);
  return { id: s.id, cards, text: joinCards(cards), lang: useLang, fallback: useLang !== lang };
}

/** Sentence level from its number of cards: 2, 3, or 4 (= 4–5 cards). */
export function levelOf(cards: Card[]): 2 | 3 | 4 {
  if (cards.length <= 2) return 2;
  if (cards.length === 3) return 3;
  return 4;
}

/** Fill {a}, {b}, {x}, {P} in a template. */
export function fill(template: string, vars: Record<string, string>): string {
  return template.replace(/\{(\w+)\}/g, (_, k: string) => vars[k] ?? '');
}

/** Child-screen strings for a language, with every missing key filled from English. */
export function uiFor(lang: Lang): UiStrings {
  const en = ui.en;
  const l = ui[lang];
  if (!l || lang === 'en') return en;
  return {
    ...en,
    ...l,
    tiles: { ...en.tiles, ...l.tiles },
    categories: { ...en.categories, ...l.categories },
    write: { ...en.write, ...l.write },
    mela: { ...en.mela, ...l.mela },
    talker: { ...en.talker, ...l.talker },
  };
}

export function wordsInCategory(cat: Exclude<CategoryId, 'favourites'>): Word[] {
  return words.filter((w) => w.category === cat);
}

export function interestById(id: string): Interest | undefined {
  return interests.find((i) => i.id === id);
}

/**
 * Words in My favourites: the interest pack, then `expansionStep` related words,
 * then any words the parent starred. No duplicates, order kept.
 */
export function favouriteIds(
  interestId: string,
  expansionStep: number,
  starred: string[] = [],
): string[] {
  const interest = interestById(interestId);
  const ids = interest
    ? [...interest.pack, ...interest.expansion.slice(0, Math.max(0, expansionStep))]
    : wordsById.has(interestId)
      ? [interestId]
      : [];
  return [...new Set([...ids, ...starred])];
}

export interface MissingItem {
  kind: 'word' | 'sentence' | 'screen text' | 'quick phrase';
  id: string;
  english: string;
}

/** Everything that has no text in `lang` (shown in English instead). */
export function missingTranslations(lang: Lang): MissingItem[] {
  if (lang === 'en') return [];
  const out: MissingItem[] = [];
  for (const w of words)
    if (!w.text[lang]?.trim()) out.push({ kind: 'word', id: w.id, english: w.text.en });
  for (const s of sentences)
    if (!s.cards[lang]?.trim())
      out.push({ kind: 'sentence', id: s.id, english: joinCards(parseCards(s.cards.en)) });
  for (const q of quickPhrases)
    if (!q.text[lang]?.trim()) out.push({ kind: 'quick phrase', id: q.id, english: q.text.en });
  const l = ui[lang];
  const flat = (o: object, prefix = ''): [string, string][] =>
    Object.entries(o).flatMap(([k, v]) =>
      typeof v === 'string'
        ? [[prefix + k, v] as [string, string]]
        : flat(v as object, `${prefix}${k}.`),
    );
  const have = new Set(
    l
      ? flat(l)
          .filter(([, v]) => v.trim())
          .map(([k]) => k)
      : [],
  );
  for (const [k, v] of flat(ui.en))
    if (!have.has(k)) out.push({ kind: 'screen text', id: k, english: v });
  return out;
}

/** Items marked review: [...] for `lang` (TODO: native-speaker check). */
export function reviewList(lang: Lang): MissingItem[] {
  if (lang === 'en') return [];
  const out: MissingItem[] = [];
  for (const w of words)
    if (w.review?.includes(lang)) out.push({ kind: 'word', id: w.id, english: w.text.en });
  for (const s of sentences)
    if (s.review?.includes(lang))
      out.push({ kind: 'sentence', id: s.id, english: joinCards(parseCards(s.cards.en)) });
  for (const q of quickPhrases)
    if (q.review?.includes(lang)) out.push({ kind: 'quick phrase', id: q.id, english: q.text.en });
  if (uiReview.includes(lang))
    out.push({ kind: 'screen text', id: 'all', english: 'Child screen labels' });
  return out;
}
