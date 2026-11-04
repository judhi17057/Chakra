import { describe, expect, it } from 'vitest';
import {
  joinCards,
  levelOf,
  parseCards,
  resolveSentence,
  sentences,
  sentencesById,
} from '../../content';
import type { Lang } from '../../content/types';
import { completed, ghostClass, nextOptions, tapResult, visibleTray } from './sentenceLogic';

const pool = (lang: Lang, level: 2 | 3 | 4) =>
  sentences.map((s) => resolveSentence(s, lang)).filter((s) => levelOf(s.cards) === level);

describe('sentence cards', () => {
  it('parses picture: text pieces in order', () => {
    expect(parseCards('me: मुझे | water: पानी | want: चाहिए')).toEqual([
      { picture: 'me', text: 'मुझे' },
      { picture: 'water', text: 'पानी' },
      { picture: 'want', text: 'चाहिए' },
    ]);
  });

  it('joins cards and tidies punctuation', () => {
    expect(joinCards(parseCards('look: Look, | fan: the fan'))).toBe('Look, the fan');
    expect(
      joinCards([
        { picture: 'a', text: 'Mummy' },
        { picture: 'b', text: ',' },
      ]),
    ).toBe('Mummy,');
  });

  it('keeps each language’s own word order (verb last in Hindi, Gujarati, Marathi, Tamil, Bengali, Odia)', () => {
    const s = sentencesById.get('i-want-water')!;
    expect(resolveSentence(s, 'en').cards.map((c) => c.picture)).toEqual(['me', 'want', 'water']);
    for (const l of ['hi', 'gu', 'mr', 'ta', 'bn', 'or'] as const) {
      expect(
        resolveSentence(s, l).cards.map((c) => c.picture),
        l,
      ).toEqual(['me', 'water', 'want']);
    }
    expect(resolveSentence(s, 'hi').text).toBe('मुझे पानी चाहिए');
    expect(resolveSentence(s, 'gu').text).toBe('મને પાણી જોઈએ');
  });
});

describe('sentence builder (per language)', () => {
  for (const lang of ['en', 'hi', 'gu', 'mr', 'ta', 'bn', 'or'] as const) {
    it(`every path ends in a stored ${lang} sentence`, () => {
      for (const level of [2, 3, 4] as const) {
        const p = pool(lang, level);
        // Depth-first walk through every option at every step.
        const walk = (picked: ReturnType<typeof parseCards>): number => {
          const done = completed(p, picked);
          if (done) {
            expect(p).toContain(done);
            return 1;
          }
          const opts = nextOptions(p, picked, 99);
          expect(
            opts.length,
            `${lang} L${level} stuck after ${picked.map((c) => c.text).join(' ')}`,
          ).toBeGreaterThan(0);
          return opts.reduce((n, o) => n + walk([...picked, o]), 0);
        };
        expect(walk([])).toBeGreaterThan(0);
      }
    });
  }

  it('offers at most 4 choices at a time', () => {
    expect(nextOptions(pool('en', 3), []).length).toBeLessThanOrEqual(4);
  });
});

describe('put in order (errorless)', () => {
  it('only places the next card; any other tap just names the card', () => {
    expect(tapResult(0, 0)).toBe('place');
    expect(tapResult(2, 0)).toBe('name');
    expect(tapResult(1, 1)).toBe('place');
  });

  it('starts with only the right card offered, then all cards', () => {
    const tray = [
      { item: 'b', target: 1 },
      { item: 'a', target: 0 },
    ];
    expect(visibleTray(tray, 0, 0)).toEqual([{ item: 'a', target: 0 }]);
    expect(visibleTray(tray, 1, 0)).toEqual([{ item: 'b', target: 1 }]);
    expect(visibleTray(tray, 0, 1)).toHaveLength(2);
  });

  it('fades the ghost hints as the level rises', () => {
    expect([0, 1, 2, 3].map(ghostClass)).toEqual([
      'ghost-strong',
      'ghost-strong',
      'ghost-faint',
      'ghost-none',
    ]);
  });
});
