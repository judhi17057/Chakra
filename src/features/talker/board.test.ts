import { describe, expect, it } from 'vitest';
import {
  coreBoard,
  phraseStarters,
  quickPhrases,
  talkerFolders,
  LANG_CODES,
  wordsById,
} from '../../content';
import { hasDrawing } from '../../illustrations';
import {
  corePlaces,
  estimateButtonSize,
  isRevealed,
  layoutSize,
  MASTER_COLS,
  MASTER_ROWS,
  messageText,
  placeBySlot,
  placeInOrder,
  placeSequence,
  revealedCount,
  shownSize,
  undo,
  type Chip,
} from './board';

const SIZES: [number, number][] = [];
for (let r = 3; r <= 6; r++) for (let c = 3; c <= 8; c++) SIZES.push([r, c]);

describe('Talker core board (content)', () => {
  it('is 6 rows × 8 columns with exactly 40 core words, each used once', () => {
    expect(coreBoard).toHaveLength(MASTER_ROWS);
    for (const line of coreBoard) expect(line).toHaveLength(MASTER_COLS);
    const ids = coreBoard.flat().filter(Boolean);
    expect(ids).toHaveLength(40);
    expect(new Set(ids).size).toBe(40);
  });

  it('uses only real words that have a picture', () => {
    for (const id of coreBoard.flat().filter(Boolean)) {
      expect(wordsById.has(id), id).toBe(true);
      expect(hasDrawing(wordsById.get(id)!.picture ?? id), id).toBe(true);
    }
  });

  it('includes every core word from the brief', () => {
    const need = [
      'me',
      'want',
      'more',
      'stop',
      'go',
      'help',
      'open',
      'all-done',
      'yes',
      'no',
      'like',
      'look',
      'play',
      'eat',
      'drink',
      'turn',
      'spin',
      'big',
      'little',
    ];
    const have = new Set(coreBoard.flat());
    for (const id of need) expect(have.has(id), id).toBe(true);
  });

  it('shows the most useful nine words on the smallest (3 × 3) grid', () => {
    const shown = corePlaces()
      .filter((p) => isRevealed(p, 3, 3))
      .map((p) => p.item);
    expect(shown.sort()).toEqual(
      ['all-done', 'go', 'help', 'me', 'more', 'no', 'stop', 'want', 'yes'].sort(),
    );
  });

  it('has 5 quick phrases, in every language, with pictures', () => {
    expect(quickPhrases.map((q) => q.id)).toEqual([
      'break',
      'too-loud',
      'help-me',
      'all-done',
      'more',
    ]);
    for (const q of quickPhrases) {
      expect(hasDrawing(q.picture), q.picture).toBe(true);
      for (const l of LANG_CODES) expect(q.text[l], `${q.id} ${l}`).toBeTruthy();
    }
  });

  it('has 15 phrase starters with fixed, unique places and real pictures', () => {
    expect(phraseStarters).toHaveLength(15);
    expect(phraseStarters.map((p) => p.slot)).toEqual(Array.from({ length: 15 }, (_, i) => i));
    for (const p of phraseStarters) expect(hasDrawing(p.picture), p.picture).toBe(true);
  });

  it('has the folders from the brief', () => {
    for (const f of ['food', 'toys', 'places', 'people', 'feelings'])
      expect(talkerFolders).toContain(f);
    expect(new Set(talkerFolders).size).toBe(talkerFolders.length);
  });
});

describe('buttons never move – a bigger grid only reveals more', () => {
  it('every core word keeps the same row and column at every grid size', () => {
    const places = corePlaces();
    const home = new Map(places.map((p) => [p.item, `${p.row},${p.col}`]));
    for (const [r, c] of SIZES) {
      for (const p of places.filter((x) => isRevealed(x, r, c)))
        expect(`${p.row},${p.col}`).toBe(home.get(p.item));
    }
  });

  it('growing the grid never hides a button that was showing', () => {
    const places = corePlaces();
    const shown = (r: number, c: number) =>
      new Set(places.filter((p) => isRevealed(p, r, c)).map((p) => p.item));
    for (const [r1, c1] of SIZES)
      for (const [r2, c2] of SIZES) {
        if (r2 < r1 || c2 < c1) continue;
        const small = shown(r1, c1);
        const big = shown(r2, c2);
        for (const id of small)
          expect(big.has(id), `${id} hidden going ${r1}x${c1} → ${r2}x${c2}`).toBe(true);
      }
  });

  it('reveals all 40 core words at 6 × 8', () => {
    expect(corePlaces().filter((p) => isRevealed(p, 6, 8))).toHaveLength(40);
  });

  it('keeps grid sizes inside 3–6 rows and 3–8 columns', () => {
    expect(shownSize(1, 20)).toEqual({ rows: 3, cols: 8 });
    expect(shownSize(9, 2)).toEqual({ rows: 6, cols: 3 });
  });
});

describe('folder, favourites and phrase pages', () => {
  it('fills 48 different places', () => {
    const seq = placeSequence();
    expect(seq).toHaveLength(48);
    expect(new Set(seq.map((c) => `${c.row},${c.col}`)).size).toBe(48);
  });

  it('fills the 3 × 3 corner first, then each bigger square', () => {
    const seq = placeSequence();
    for (const n of [3, 4, 5, 6]) {
      const first = seq.slice(0, n * n);
      expect(
        first.every((c) => c.row < n && c.col < n),
        `first ${n * n} inside ${n}×${n}`,
      ).toBe(true);
      expect(revealedCount(n, n)).toBe(n * n);
    }
  });

  it('item n is always in the same place, however many items follow', () => {
    const a = placeInOrder(['roti', 'dal']);
    const b = placeInOrder([
      'roti',
      'dal',
      'rice',
      'milk',
      'banana',
      'mango',
      'apple',
      'chai',
      'curd',
      'bread',
    ]);
    expect(b.slice(0, 2)).toEqual(a);
    expect(b[9]).toMatchObject({ row: 0, col: 3 }); // the 10th item waits in the 4th column
  });

  it('a phrase keeps the place of its own slot, even when other slots are empty', () => {
    const one = placeBySlot([{ slot: 5, id: 'x' }]);
    const many = placeBySlot([
      { slot: 0, id: 'a' },
      { slot: 5, id: 'x' },
      { slot: 14, id: 'z' },
    ]);
    const cell = (list: typeof many, id: string) => {
      const p = list.find((q) => q.item.id === id)!;
      return [p.row, p.col];
    };
    expect(cell(many, 'x')).toEqual(cell(one, 'x'));
    expect(cell(many, 'a')).toEqual([0, 0]);
  });
});

describe('layout', () => {
  it('normally draws exactly what is showing', () => {
    expect(layoutSize(4, 4)).toEqual({ rows: 4, cols: 4 });
  });

  it('with a final size, draws the final layout so even button size never changes', () => {
    expect(layoutSize(3, 3, 5, 6)).toEqual({ rows: 5, cols: 6 });
    expect(layoutSize(4, 5, 5, 6)).toEqual({ rows: 5, cols: 6 });
    // never smaller than what is showing
    expect(layoutSize(6, 8, 4, 4)).toEqual({ rows: 6, cols: 8 });
  });

  it('estimates button size so the parent can be warned below 72 px', () => {
    const phone = estimateButtonSize(360, 640, 6, 8);
    expect(phone.width).toBeLessThan(72);
    const tablet = estimateButtonSize(1280, 800, 6, 8);
    expect(tablet.width).toBeGreaterThanOrEqual(72);
    expect(tablet.height).toBeGreaterThanOrEqual(72);
    expect(estimateButtonSize(360, 640, 4, 4).width).toBeGreaterThanOrEqual(72);
  });
});

describe('message strip', () => {
  const chip = (text: string): Chip => ({
    kind: 'word',
    id: text,
    key: `word:${text}`,
    text,
    lang: 'en',
    picture: text,
  });

  it('keeps his words exactly in the order he tapped them (never corrected)', () => {
    expect(messageText([chip('go'), chip('running')])).toBe('go running');
    expect(messageText([chip('pani'), chip('darkar')])).toBe('pani darkar');
    expect(messageText([chip('water'), chip('want'), chip('I')])).toBe('water want I');
  });

  it('undo removes one word only', () => {
    const chips = [chip('I'), chip('want'), chip('more')];
    expect(undo(chips).map((c) => c.text)).toEqual(['I', 'want']);
    expect(undo([])).toEqual([]);
  });
});
