import { describe, expect, it } from 'vitest';
import {
  createTrace,
  dotsOnLines,
  dotsOnSkeleton,
  flatten,
  forLevel,
  penLines,
  skeleton,
  space,
  splitLetters,
  writable,
  WRITE_LEVELS,
} from './writing';

const trace = (letter: string, tolerance = 4) =>
  createTrace(dotsOnLines(penLines(letter)!), tolerance);
const follow = (t: ReturnType<typeof trace>, line: { x: number; y: number }[], off = 0) => {
  for (let i = 1; i < line.length; i++)
    t.move({ x: line[i - 1]!.x + off, y: line[i - 1]!.y }, { x: line[i]!.x + off, y: line[i]!.y });
};

describe('letters', () => {
  it('has every English capital, inside the box', () => {
    for (const c of 'ABCDEFGHIJKLMNOPQRSTUVWXYZ') {
      const lines = penLines(c);
      expect(lines, c).not.toBeNull();
      for (const p of lines!.flat()) {
        expect(p.x, c).toBeGreaterThanOrEqual(10);
        expect(p.x, c).toBeLessThanOrEqual(90);
        expect(p.y, c).toBeGreaterThanOrEqual(8);
        expect(p.y, c).toBeLessThanOrEqual(92);
      }
    }
    expect(penLines('प')).toBeNull();
  });

  it('spaces dots evenly and keeps both ends', () => {
    const dots = space(flatten('M0 0 L60 0'), 10);
    expect(dots).toHaveLength(7);
    expect(dots[0]).toEqual({ x: 0, y: 0 });
    expect(dots[6]).toEqual({ x: 60, y: 0 });
    expect(dots[3]!.x).toBeCloseTo(30);
  });

  it('splits words the way children write them', () => {
    expect(splitLetters('FAN')).toEqual(['F', 'A', 'N']);
    expect(splitLetters('पंखा')).toEqual(['पं', 'खा']);
    expect(splitLetters('चक्का')).toEqual(['च', 'क्का']);
    expect(splitLetters('પંખો')).toEqual(['પં', 'ખો']);
    expect(splitLetters('பம்பரம்')).toEqual(['ப', 'ம்', 'ப', 'ர', 'ம்']);
    expect(splitLetters('লাট্টু')).toEqual(['লা', 'ট্টু']);
    expect(splitLetters('ପଙ୍ଖା')).toEqual(['ପ', 'ଙ୍ଖା']);
  });

  it('offers only single words that fit on the board', () => {
    expect(writable('fan')).toBe(true);
    expect(writable('पंखा')).toBe(true);
    expect(writable('washing machine')).toBe(false);
    expect(writable('merry-go-round')).toBe(false);
    expect(writable('helicopter')).toBe(false);
  });
});

describe('tracing is errorless', () => {
  it('is written once every line has been followed, in any order', () => {
    const t = trace('F');
    const [down, top, bar] = penLines('F')!;
    follow(t, bar!);
    follow(t, [...top!].reverse());
    expect(t.done()).toBe(false);
    follow(t, down!);
    expect(t.done()).toBe(true);
    expect(t.progress()).toBe(1);
  });

  it('an F still needs its little bar', () => {
    const t = trace('F', 5);
    follow(t, penLines('F')![0]!);
    follow(t, penLines('F')![1]!);
    expect(t.done()).toBe(false);
    expect(t.nextStroke()).toBe(2);
  });

  it('accepts a wobbly line when the parent allows it, and less when set tight', () => {
    const wide = trace('L', 5);
    follow(wide, penLines('L')![0]!, 14);
    const tight = trace('L', 1);
    follow(tight, penLines('L')![0]!, 14);
    expect(wide.done()).toBe(true);
    expect(tight.done()).toBe(false);
  });

  it('marks outside the letter change nothing and undo nothing', () => {
    const t = trace('I');
    follow(t, penLines('I')![0]!);
    const before = t.progress();
    expect(t.move({ x: 2, y: 40 }, { x: 4, y: 60 })).toBe(false);
    expect(t.progress()).toBe(before);
  });

  it('a single tap does not write a letter', () => {
    for (const c of 'ABCDEFGHIJKLMNOPQRSTUVWXYZ') {
      const t = trace(c, 5);
      t.move({ x: 50, y: 50 }, { x: 50, y: 50 });
      expect(t.done(), c).toBe(false);
    }
  });
});

describe('any script can be traced from its shape', () => {
  it('finds the middle of a thick bar and keeps a separate dot', () => {
    const size = 60;
    const ink = new Uint8Array(size * size);
    for (let y = 10; y < 50; y++) for (let x = 20; x < 30; x++) ink[y * size + x] = 1;
    for (let y = 8; y < 14; y++) for (let x = 44; x < 50; x++) ink[y * size + x] = 1;
    const dots = dotsOnSkeleton(skeleton(ink, size), size);
    const bar = dots.filter((d) => d.x < 60);
    expect(bar.length).toBeGreaterThan(5);
    for (const d of bar) expect(Math.abs(d.x - 41)).toBeLessThan(6);
    expect(dots.some((d) => d.x > 70 && d.y < 26)).toBe(true);
  });
});

describe('steps', () => {
  it('starts with one letter and grows to whole words', () => {
    expect(WRITE_LEVELS.map((l) => l.mine(4))).toEqual([1, 2, 4, 4, 4]);
    expect(WRITE_LEVELS[0]!.guide).toBe('strong');
  });
  it('offers short words first when he writes whole words, but never nothing', () => {
    const len = (s: string) => s.length;
    expect(forLevel(['fan', 'wheel', 'top'], len, 2)).toEqual(['fan', 'top']);
    expect(forLevel(['wheel'], len, 2)).toEqual(['wheel']);
  });
});
