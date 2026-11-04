import { describe, expect, it } from 'vitest';
import {
  choicePairs,
  interests,
  LANG_CODES,
  levelOf,
  parseCards,
  resolveSentence,
  sentences,
  ui,
  words,
  wordsById,
} from '.';
import { hasDrawing } from '../illustrations';

describe('content file', () => {
  it('has at least 120 words and 50 sentences', () => {
    expect(words.length).toBeGreaterThanOrEqual(120);
    expect(sentences.length).toBeGreaterThanOrEqual(50);
  });

  it('supports the 7 languages including Odia and Bengali', () => {
    expect(LANG_CODES).toEqual(['en', 'hi', 'gu', 'mr', 'ta', 'bn', 'or']);
  });

  it('uses unique ids', () => {
    expect(new Set(words.map((w) => w.id)).size).toBe(words.length);
    expect(new Set(sentences.map((s) => s.id)).size).toBe(sentences.length);
    expect(new Set(choicePairs.map((c) => c.id)).size).toBe(choicePairs.length);
  });

  it('gives every word a drawing', () => {
    const missing = words.filter((w) => !hasDrawing(w.picture ?? w.id)).map((w) => w.id);
    expect(missing).toEqual([]);
  });

  it('has a translation attempt for every word in every language', () => {
    for (const w of words)
      for (const l of LANG_CODES) expect(w.text[l], `${w.id} ${l}`).toBeTruthy();
  });

  it('builds every sentence from real words, in every language, with the same cards', () => {
    for (const s of sentences) {
      const en = parseCards(s.cards.en);
      for (const l of LANG_CODES) {
        const line = s.cards[l];
        expect(line, `${s.id} missing ${l}`).toBeTruthy();
        const cards = parseCards(line!);
        for (const c of cards) {
          expect(wordsById.has(c.picture), `${s.id} ${l}: unknown picture "${c.picture}"`).toBe(
            true,
          );
          expect(c.text, `${s.id} ${l}: empty card`).not.toBe('');
        }
        // Same picture cards (possibly in a different order) in every language.
        expect([...cards.map((c) => c.picture)].sort(), `${s.id} ${l}`).toEqual(
          [...en.map((c) => c.picture)].sort(),
        );
      }
    }
  });

  it('has sentences at every level', () => {
    const levels = sentences.map((s) => levelOf(resolveSentence(s, 'en').cards));
    expect(levels.filter((l) => l === 2).length).toBeGreaterThanOrEqual(10);
    expect(levels.filter((l) => l === 3).length).toBeGreaterThanOrEqual(10);
    expect(levels.filter((l) => l === 4).length).toBeGreaterThanOrEqual(5);
  });

  it('has the interest pack words', () => {
    const pack = [
      'fan',
      'ceiling-fan',
      'table-fan',
      'switch',
      'on',
      'off',
      'fast',
      'slow',
      'spin',
      'round',
      'wheel',
      'tyre',
      'car',
      'bus',
      'cycle',
      'washing-machine',
      'clothes',
      'wash',
      'wet',
      'dry',
      'button',
      'door',
      'open',
      'close',
      'water',
      'bubbles',
    ];
    for (const id of pack) expect(wordsById.has(id), id).toBe(true);
  });

  it('references only real words from choices and interests', () => {
    for (const c of choicePairs) {
      expect(wordsById.has(c.a)).toBe(true);
      expect(wordsById.has(c.b)).toBe(true);
    }
    for (const i of interests)
      for (const id of [i.word, ...i.pack, ...i.expansion])
        expect(wordsById.has(id), `${i.id}: ${id}`).toBe(true);
  });

  it('has every child-screen string in every language', () => {
    const keys = (o: object, p = ''): string[] =>
      Object.entries(o).flatMap(([k, v]) =>
        typeof v === 'string' ? [p + k] : keys(v as object, `${p}${k}.`),
      );
    const enKeys = keys(ui.en).sort();
    for (const l of LANG_CODES) expect(keys(ui[l]).sort(), l).toEqual(enKeys);
    for (const l of LANG_CODES) {
      expect(ui[l].or).toContain('{a}');
      expect(ui[l].or).toContain('{b}');
      expect(ui[l].want).toContain('{x}');
    }
  });

  it('marks family words as editable', () => {
    for (const id of ['mummy', 'papa', 'dadi', 'dada', 'nani', 'nana', 'didi', 'bhaiya'])
      expect(wordsById.get(id)?.editable, id).toBe(true);
  });
});
