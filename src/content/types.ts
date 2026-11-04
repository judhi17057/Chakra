/**
 * Shapes of the built-in content. If you are only editing words or sentences,
 * you do not need to change this file – edit `content.ts` instead.
 */

/** Language codes. To add a language: add its code here, then add it to `languages` in content.ts. */
export type Lang = 'en' | 'hi' | 'gu' | 'mr' | 'ta' | 'bn' | 'or';

/** Text in several languages. English is required; others fall back to English when missing. */
export type LangText = { en: string } & Partial<Record<Exclude<Lang, 'en'>, string>>;

export interface Language {
  code: Lang;
  /** Name in English, shown in the parent area. */
  name: string;
  /** Name in the language itself. */
  nativeName: string;
  /** BCP-47 tags we look for in the device's text-to-speech voices, best first. */
  ttsLangs: string[];
  /** CSS font-family to use first for this script. */
  font: string;
  /** Short note for parents (e.g. "draft translations, please review"). */
  note?: string;
}

/** Word categories shown in Words (and later as Talker folders). */
export type CategoryId =
  | 'favourites'
  | 'food'
  | 'home'
  | 'toys'
  | 'body'
  | 'people'
  | 'animals'
  | 'vehicles'
  | 'places'
  | 'actions'
  | 'describe'
  | 'feelings';

/**
 * Word types. Each type has a fixed colour everywhere in the app
 * (documented in the parent area colour key).
 */
export type WordType = 'person' | 'action' | 'describe' | 'thing' | 'place' | 'social';

/** Gentle animation the picture does when tapped. */
export type Motion = 'spin' | 'roll' | 'float' | 'sway' | 'bob' | 'none';

/** Original synthesised sound effect played with the animation. */
export type SoundName = 'whir' | 'hum' | 'roll' | 'pop' | 'chime' | 'click' | 'whoosh' | 'none';

export interface Word {
  /** Unique id, lowercase with dashes. Also the default picture name. */
  id: string;
  category: Exclude<CategoryId, 'favourites'>;
  type: WordType;
  text: LangText;
  /** Picture to draw, if different from the id. */
  picture?: string;
  motion?: Motion;
  sound?: SoundName;
  /** Kinship and family words: the parent can rename these for their family. */
  editable?: boolean;
  /** TODO(native review): languages whose text a native speaker should check. */
  review?: Lang[];
  /**
   * Optional full "I want …" sentence for languages where the normal pattern
   * in `ui.want` does not sound right for this word.
   */
  want?: Partial<LangText>;
}

/**
 * A sentence, written separately for each language as picture cards in spoken order:
 *   'fan: The fan | spin: is spinning'
 * Each piece is "<picture word id>: <what the card says>", pieces separated by "|".
 */
export type SentenceCards = { en: string } & Partial<Record<Exclude<Lang, 'en'>, string>>;

export interface Sentence {
  id: string;
  /** Which interest this sentence belongs to, if any (fan / wheel / washer). */
  topic?: string;
  cards: SentenceCards;
  review?: Lang[];
  /** Parent-made sentences exist in one language only; they show only when it is active. */
  madeIn?: Lang;
}

export interface ChoicePair {
  id: string;
  a: string;
  b: string;
}

export interface Interest {
  id: string;
  /** Word used for its picture and name. */
  word: string;
  /** Words that always appear in My Favourites for this interest. */
  pack: string[];
  /** Related words added one at a time by the parent (interest expansion). */
  expansion: string[];
}

/** Text used on child screens. `{a}`, `{b}` and `{x}` are filled in with words. */
export interface UiStrings {
  tiles: Record<TileId, string>;
  categories: Record<CategoryId, string>;
  /** "Water or juice?" */
  or: string;
  /** "I want water" */
  want: string;
  allDone: string;
  back: string;
  next: string;
  previous: string;
  listen: string;
  slowly: string;
  makeSentence: string;
  fixOrder: string;
  listenSentences: string;
  saidIt: string;
  tried: string;
  again: string;
  home: string;
}

export type TileId =
  'talk' | 'words' | 'choices' | 'sentences' | 'play' | 'trace' | 'things' | 'day';
