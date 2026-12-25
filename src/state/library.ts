/**
 * The library = built-in content + what the parent added on this device
 * (custom words, sentences, choices, renamed family words, photos, recordings).
 */
import { create } from 'zustand';
import {
  choicePairs,
  resolveSentence,
  resolveText,
  sentences as builtInSentences,
  words as builtInWords,
  type Card,
  type Resolved,
  type ResolvedSentence,
} from '../content';
import type { ChoicePair, Lang, Phrase, Sentence, Word } from '../content/types';
import {
  deleteCustom,
  getMedia,
  linkKey,
  listCustom,
  listLinks,
  listOverrides,
  overrideKey,
  saveCustom,
  setOverride,
  type CustomItem,
  type LinkRecord,
  type MediaKind,
} from '../db/db';

interface LibraryState {
  profileId: string | null;
  customWords: Word[];
  customSentences: Sentence[];
  customChoices: ChoicePair[];
  /** His own phrases for the Talker, saved by the parent. */
  phrases: Phrase[];
  /** overrideKey → text */
  overrides: Record<string, string>;
  /** linkKey → link */
  links: Record<string, LinkRecord>;
  /** mediaId → object URL (photos only) */
  photoUrls: Record<string, string>;
  version: number;
  load(profileId: string): Promise<void>;
  refreshLinks(): Promise<void>;
  addCustom(type: 'word', data: Word): Promise<void>;
  addCustom(type: 'sentence', data: Sentence): Promise<void>;
  addCustom(type: 'choice', data: ChoicePair): Promise<void>;
  addCustom(type: 'phrase', data: Phrase): Promise<void>;
  removeCustom(id: string): Promise<void>;
  rename(wordId: string, lang: Lang, text: string): Promise<void>;
}

export const useLibrary = create<LibraryState>((set, get) => ({
  profileId: null,
  customWords: [],
  customSentences: [],
  customChoices: [],
  phrases: [],
  overrides: {},
  links: {},
  photoUrls: {},
  version: 0,

  async load(profileId) {
    const [custom, overrides, links] = await Promise.all([
      listCustom(profileId),
      listOverrides(profileId),
      listLinks(profileId),
    ]);
    const byType = <T>(t: string) => custom.filter((c) => c.type === t).map((c) => c.data as T);
    set({
      profileId,
      customWords: byType<Word>('word'),
      customSentences: byType<Sentence>('sentence'),
      customChoices: byType<ChoicePair>('choice'),
      phrases: byType<Phrase>('phrase').sort((a, b) => a.slot - b.slot),
      overrides: Object.fromEntries(overrides.map((o) => [o.key, o.text])),
      links: Object.fromEntries(links.map((l) => [l.key, l])),
      version: get().version + 1,
    });
    await loadPhotoUrls();
  },

  async refreshLinks() {
    const id = get().profileId;
    if (!id) return;
    const links = await listLinks(id);
    set({ links: Object.fromEntries(links.map((l) => [l.key, l])), version: get().version + 1 });
    await loadPhotoUrls();
  },

  async addCustom(
    type: 'word' | 'sentence' | 'choice' | 'phrase',
    data: Word | Sentence | ChoicePair | Phrase,
  ) {
    const profileId = get().profileId;
    if (!profileId) return;
    const item: CustomItem = { id: data.id, profileId, type, data, createdAt: Date.now() };
    await saveCustom(item);
    await get().load(profileId);
  },

  async removeCustom(id) {
    const profileId = get().profileId;
    if (!profileId) return;
    await deleteCustom(id);
    await get().load(profileId);
  },

  async rename(wordId, lang, text) {
    const profileId = get().profileId;
    if (!profileId) return;
    await setOverride(profileId, wordId, lang, text);
    const overrides = { ...get().overrides };
    const key = overrideKey(profileId, wordId, lang);
    if (text.trim()) overrides[key] = text.trim();
    else delete overrides[key];
    set({ overrides, version: get().version + 1 });
  },
}));

/** Create object URLs for every linked photo (once), so pictures show instantly. */
async function loadPhotoUrls(): Promise<void> {
  const { links, photoUrls } = useLibrary.getState();
  const next: Record<string, string> = {};
  for (const link of Object.values(links)) {
    if (link.kind !== 'photo') continue;
    const existing = photoUrls[link.mediaId];
    if (existing) {
      next[link.mediaId] = existing;
      continue;
    }
    const media = await getMedia(link.mediaId);
    if (media) next[link.mediaId] = URL.createObjectURL(media.blob);
  }
  for (const [id, url] of Object.entries(photoUrls)) if (!next[id]) URL.revokeObjectURL(url);
  useLibrary.setState({ photoUrls: next });
}

// ── Look-ups (work inside and outside React) ──────────────────────────────

export function allWords(): Word[] {
  return [...builtInWords, ...useLibrary.getState().customWords];
}

const builtInById = new Map(builtInWords.map((w) => [w.id, w]));

export function getWord(id: string): Word | undefined {
  return builtInById.get(id) ?? useLibrary.getState().customWords.find((w) => w.id === id);
}

export function allSentences(): Sentence[] {
  return [...builtInSentences, ...useLibrary.getState().customSentences];
}

export function allChoices(): ChoicePair[] {
  const custom = useLibrary.getState().customChoices;
  return [...custom, ...choicePairs].filter((c) => getWord(c.a) && getWord(c.b));
}

/** Word label in a language: parent's renamed version first, then content, then English. */
export function wordLabel(id: string, lang: Lang): Resolved {
  const s = useLibrary.getState();
  const o = s.profileId ? s.overrides[overrideKey(s.profileId, id, lang)] : undefined;
  if (o) return { text: o, lang, fallback: false };
  const w = getWord(id);
  if (!w) return { text: id, lang: 'en', fallback: lang !== 'en' };
  return resolveText(w.text, lang);
}

const stripPunct = (t: string) => t.replace(/[,.!?।]+$/u, '').trim();

/**
 * Resolve a sentence; if the parent renamed a family word (e.g. Dadi → Ba), the card that
 * says exactly that word uses the new name too.
 */
export function sentenceFor(s: Sentence, lang: Lang): ResolvedSentence {
  const r = resolveSentence(s, lang);
  const lib = useLibrary.getState();
  if (!lib.profileId) return r;
  let changed = false;
  const cards: Card[] = r.cards.map((c) => {
    const o = lib.overrides[overrideKey(lib.profileId!, c.picture, r.lang)];
    const original = getWord(c.picture)?.text[r.lang];
    if (o && original && stripPunct(c.text) === stripPunct(original)) {
      changed = true;
      const punct = c.text.slice(stripPunct(c.text).length);
      return { ...c, text: o + punct };
    }
    return c;
  });
  if (!changed) return r;
  return {
    ...r,
    cards,
    text: cards
      .map((c) => c.text)
      .join(' ')
      .replace(/\s+([,?!।])/g, '$1'),
  };
}

export function hasLink(itemKey: string, lang: Lang | '*', kind: MediaKind): boolean {
  const s = useLibrary.getState();
  return !!s.profileId && !!s.links[linkKey(s.profileId, itemKey, lang, kind)];
}

/** Photo URL for an item (e.g. "word:water"), if the parent added one. */
export function photoFor(itemKey: string): string | undefined {
  const s = useLibrary.getState();
  if (!s.profileId) return undefined;
  const link = s.links[linkKey(s.profileId, itemKey, '*', 'photo')];
  return link ? s.photoUrls[link.mediaId] : undefined;
}

/** Phrases are his own words, not tied to a language: their recordings use '*'. */
export function recordingLang(itemKey: string, lang: Lang): Lang | '*' {
  return itemKey.startsWith('phrase:') ? '*' : lang;
}

/** True when the parent has recorded this item (for the language it would play in). */
export function hasRecording(itemKey: string, lang: Lang): boolean {
  return hasLink(itemKey, recordingLang(itemKey, lang), 'audio');
}

/** Hook: look up labels, refreshing when the parent renames a word. */
export function useWordLabelOf(): (id: string, lang: Lang) => Resolved {
  useLibrary((s) => s.version);
  return wordLabel;
}
