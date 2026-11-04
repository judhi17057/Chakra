import { describe, expect, it } from 'vitest';
import { fill, missingTranslations, resolveSentence, resolveText, reviewList, uiFor } from '.';
import type { Sentence } from './types';

describe('missing-translation fallback', () => {
  it('uses the active language when present', () => {
    expect(resolveText({ en: 'water', gu: 'પાણી' }, 'gu')).toEqual({
      text: 'પાણી',
      lang: 'gu',
      fallback: false,
    });
  });

  it('falls back to English when missing or blank', () => {
    expect(resolveText({ en: 'water' }, 'ta')).toEqual({
      text: 'water',
      lang: 'en',
      fallback: true,
    });
    expect(resolveText({ en: 'water', or: '  ' }, 'or')).toEqual({
      text: 'water',
      lang: 'en',
      fallback: true,
    });
  });

  it('never marks English itself as a fallback', () => {
    expect(resolveText({ en: 'water' }, 'en').fallback).toBe(false);
  });

  it('falls back to the English sentence when a language line is missing', () => {
    const s: Sentence = { id: 'x', cards: { en: 'fan: The fan | spin: is spinning' } };
    const r = resolveSentence(s, 'bn');
    expect(r.fallback).toBe(true);
    expect(r.lang).toBe('en');
    expect(r.text).toBe('The fan is spinning');
  });

  it('lists nothing missing for the built-in content, in any language', () => {
    for (const l of ['hi', 'gu', 'mr', 'ta', 'bn', 'or'] as const)
      expect(missingTranslations(l), l).toEqual([]);
  });

  it('lists items flagged for native review (TODO)', () => {
    const odia = reviewList('or');
    expect(odia.length).toBeGreaterThan(0);
    expect(odia.some((m) => m.kind === 'screen text')).toBe(true);
    expect(reviewList('en')).toEqual([]);
  });

  it('fills child-screen templates per language', () => {
    expect(fill(uiFor('en').or, { a: 'water', b: 'juice' })).toBe('water or juice?');
    expect(fill(uiFor('hi').want, { x: 'पानी' })).toBe('मुझे पानी चाहिए');
    expect(fill(uiFor('gu').want, { x: 'પાણી' })).toBe('મને પાણી જોઈએ');
    expect(fill(uiFor('bn').want, { x: 'জল' })).toBe('আমি জল চাই');
    expect(fill(uiFor('or').want, { x: 'ପାଣି' })).toBe('ମୁଁ ପାଣି ଚାହେଁ');
  });
});
