/**
 * Writing, without a right or wrong. A letter is a set of dots along its lines; his finger
 * "drives over" the dots, in any order and any direction, and the letter is written when
 * most of them are covered. Lines outside the letter simply do not count.
 */
import type { Lang } from '../content/types';

export interface Pt {
  x: number;
  y: number;
}
/** A dot to drive over. `stroke` tells which line of the letter it belongs to. */
export interface Dot extends Pt {
  stroke: number;
}

// ── English capitals, as pen lines in a 100 × 100 box (first line is written first) ──
const CAPITALS: Record<string, string[]> = {
  A: ['M50 14 L22 86', 'M50 14 L78 86', 'M33 60 L67 60'],
  B: ['M28 14 L28 86', 'M28 14 C80 10 80 48 28 48', 'M28 48 C90 46 90 90 28 86'],
  C: ['M76 27 C58 4 22 14 22 50 C22 86 58 96 76 73'],
  D: ['M28 14 L28 86', 'M28 14 C92 12 92 88 28 86'],
  E: ['M30 14 L30 86', 'M30 14 L74 14', 'M30 50 L66 50', 'M30 86 L74 86'],
  F: ['M30 14 L30 86', 'M30 14 L74 14', 'M30 48 L66 48'],
  G: ['M76 27 C58 4 20 14 20 50 C20 90 64 96 78 74', 'M56 54 L78 54 L78 80'],
  H: ['M26 14 L26 86', 'M74 14 L74 86', 'M26 50 L74 50'],
  I: ['M50 14 L50 86', 'M34 14 L66 14', 'M34 86 L66 86'],
  J: ['M66 14 L66 62 C66 92 30 94 28 68'],
  K: ['M30 14 L30 86', 'M74 14 L31 54', 'M43 44 L76 86'],
  L: ['M32 14 L32 86 L74 86'],
  M: ['M20 86 L20 14', 'M20 14 L50 62 L80 14', 'M80 14 L80 86'],
  N: ['M26 86 L26 14', 'M26 14 L74 86', 'M74 86 L74 14'],
  O: ['M50 14 C8 14 8 86 50 86 C92 86 92 14 50 14'],
  P: ['M30 14 L30 86', 'M30 14 C88 10 88 56 30 52'],
  Q: ['M50 14 C8 14 8 86 50 86 C92 86 92 14 50 14', 'M58 64 L80 88'],
  R: ['M30 14 L30 86', 'M30 14 C88 10 88 56 30 52', 'M46 52 L76 86'],
  S: ['M72 27 C60 6 26 12 28 32 C30 52 72 46 72 68 C72 92 34 92 26 73'],
  T: ['M50 14 L50 86', 'M22 14 L78 14'],
  U: ['M26 14 L26 58 C26 96 74 96 74 58 L74 14'],
  V: ['M22 14 L50 86 L78 14'],
  W: ['M12 14 L31 86 L50 34 L69 86 L88 14'],
  X: ['M26 14 L74 86', 'M74 14 L26 86'],
  Y: ['M24 14 L50 50', 'M76 14 L50 50 L50 86'],
  Z: ['M26 14 L74 14 L26 86 L74 86'],
};

/** Turns "M… L… C…" into closely spaced points. */
export function flatten(path: string): Pt[] {
  const out: Pt[] = [];
  let at: Pt = { x: 0, y: 0 };
  for (const [, cmd, rest] of path.matchAll(/([MLC])([^MLC]*)/g)) {
    const n = rest!
      .trim()
      .split(/[\s,]+/)
      .map(Number);
    const p = (i: number): Pt => ({ x: n[i]!, y: n[i + 1]! });
    if (cmd === 'M') {
      at = p(0);
      out.push(at);
      continue;
    }
    const from = at;
    const curve = cmd === 'C';
    const to = curve ? p(4) : p(0);
    const [a, b] = curve ? [p(0), p(2)] : [from, to];
    const steps = curve ? 40 : Math.max(2, Math.ceil(Math.hypot(to.x - from.x, to.y - from.y) / 2));
    for (let i = 1; i <= steps; i++) {
      const t = i / steps;
      const u = 1 - t;
      out.push(
        curve
          ? {
              x: u ** 3 * from.x + 3 * u * u * t * a.x + 3 * u * t * t * b.x + t ** 3 * to.x,
              y: u ** 3 * from.y + 3 * u * u * t * a.y + 3 * u * t * t * b.y + t ** 3 * to.y,
            }
          : { x: from.x + (to.x - from.x) * t, y: from.y + (to.y - from.y) * t },
      );
    }
    at = to;
  }
  return out;
}

/** Evenly spaced points along a line, always with both ends. */
export function space(line: Pt[], gap: number): Pt[] {
  let length = 0;
  for (let i = 1; i < line.length; i++)
    length += Math.hypot(line[i]!.x - line[i - 1]!.x, line[i]!.y - line[i - 1]!.y);
  const count = Math.max(1, Math.round(length / gap));
  const out: Pt[] = [line[0]!];
  let next = length / count;
  let walked = 0;
  for (let i = 1; i < line.length && out.length < count; i++) {
    const a = line[i - 1]!;
    const b = line[i]!;
    const d = Math.hypot(b.x - a.x, b.y - a.y);
    while (d > 0 && walked + d >= next && out.length < count) {
      const t = (next - walked) / d;
      out.push({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });
      next += length / count;
    }
    walked += d;
  }
  out.push(line[line.length - 1]!);
  return out;
}

/** Pen lines for an English letter, or null for any other script (see `skeleton`). */
export function penLines(letter: string): Pt[][] | null {
  return CAPITALS[letter.toUpperCase()]?.map(flatten) ?? null;
}

export function dotsOnLines(lines: Pt[][], gap = 6): Dot[] {
  return lines.flatMap((l, stroke) => space(l, gap).map((p) => ({ ...p, stroke })));
}

/**
 * Finds the middle line of a drawn letter (Zhang–Suen thinning), so any letter of any
 * script can be traced without drawing it by hand. `ink` is a size × size bitmap.
 */
export function skeleton(ink: Uint8Array, size: number): Uint8Array {
  const g = ink.slice();
  const at = (x: number, y: number) =>
    x < 0 || y < 0 || x >= size || y >= size ? 0 : g[y * size + x]!;
  for (let changed = true; changed;) {
    changed = false;
    for (const pass of [0, 1]) {
      const drop: number[] = [];
      for (let y = 0; y < size; y++)
        for (let x = 0; x < size; x++) {
          if (!g[y * size + x]) continue;
          const n = [
            at(x, y - 1),
            at(x + 1, y - 1),
            at(x + 1, y),
            at(x + 1, y + 1),
            at(x, y + 1),
            at(x - 1, y + 1),
            at(x - 1, y),
            at(x - 1, y - 1),
          ];
          const around = n.reduce((s, v) => s + v, 0);
          if (around < 2 || around > 6) continue;
          let edges = 0;
          for (let i = 0; i < 8; i++) if (!n[i] && n[(i + 1) % 8]) edges++;
          if (edges !== 1) continue;
          const [up, , right, , down, , left] = n as [
            number,
            number,
            number,
            number,
            number,
            number,
            number,
            number,
          ];
          if (
            pass === 0
              ? up * right * down || right * down * left
              : up * right * left || up * down * left
          )
            continue;
          drop.push(y * size + x);
        }
      for (const i of drop) g[i] = 0;
      if (drop.length) changed = true;
    }
  }
  return g;
}

/** Spreads dots over a skeleton. Small separate marks (a bindu, a nukta) keep their own dot. */
export function dotsOnSkeleton(line: Uint8Array, size: number, gap = 6): Dot[] {
  const out: Dot[] = [];
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++) {
      if (!line[y * size + x]) continue;
      const p = { x: ((x + 0.5) / size) * 100, y: ((y + 0.5) / size) * 100, stroke: 0 };
      if (out.every((d) => Math.hypot(d.x - p.x, d.y - p.y) >= gap)) out.push(p);
    }
  return out;
}

// ── Tracing ──────────────────────────────────────────────────────────────────

export interface Trace {
  readonly dots: Dot[];
  readonly covered: boolean[];
  /** His finger moved from a to b. Returns true when new dots were covered. */
  move(a: Pt, b: Pt): boolean;
  /** How much is written, 0–1. */
  progress(): number;
  done(): boolean;
  /** The first line that still needs writing (for the gentle "watch the wheel" hint). */
  nextStroke(): number;
}

/** `tolerance` 1 (stay close) … 5 (very wide), from the parent settings. */
export function createTrace(dots: Dot[], tolerance: number): Trace {
  const reach = 7 + tolerance * 2;
  const enough = 0.97 - tolerance * 0.03;
  const covered = dots.map(() => false);
  const share = (keep: (d: Dot) => boolean) => {
    let all = 0;
    let hit = 0;
    dots.forEach((d, i) => {
      if (!keep(d)) return;
      all++;
      if (covered[i]) hit++;
    });
    return all ? hit / all : 1;
  };
  const strokes = [...new Set(dots.map((d) => d.stroke))];
  return {
    dots,
    covered,
    move(a, b) {
      let fresh = false;
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const len = dx * dx + dy * dy;
      dots.forEach((d, i) => {
        if (covered[i]) return;
        const t = len ? Math.max(0, Math.min(1, ((d.x - a.x) * dx + (d.y - a.y) * dy) / len)) : 0;
        if (Math.hypot(d.x - a.x - dx * t, d.y - a.y - dy * t) > reach) return;
        covered[i] = true;
        fresh = true;
      });
      return fresh;
    },
    progress: () => share(() => true),
    // Every line of the letter counts, so an F is not finished without its little bar.
    done: () =>
      dots.length > 0 &&
      share(() => true) >= enough &&
      strokes.every((s) => share((d) => d.stroke === s) >= enough - 0.2),
    nextStroke: () => strokes.find((s) => share((d) => d.stroke === s) < enough) ?? strokes[0] ?? 0,
  };
}

// ── Splitting words into the letters he writes ───────────────────────────────

const VIRAMA = '\u094D\u09CD\u0ACD\u0B4D';
const JOINERS = '\u200C\u200D';

/**
 * Letters as a child writes them. Indian vowel signs stay with their letter and joined
 * letters stay joined ("पंखा" → पं, खा). Tamil keeps its dotted letters separate, as taught.
 */
export function splitLetters(text: string): string[] {
  const out: string[] = [];
  let joining = false;
  for (const c of text.normalize('NFC')) {
    if (/\s/.test(c)) {
      joining = false;
      continue;
    }
    if (out.length && (joining || /\p{M}/u.test(c) || JOINERS.includes(c)))
      out[out.length - 1] += c;
    else out.push(c);
    joining = VIRAMA.includes(c) || (joining && JOINERS.includes(c));
  }
  return out;
}

/** The word as it is written on the board: English in capitals. */
export const boardText = (text: string, lang: Lang) => (lang === 'en' ? text.toUpperCase() : text);

export const MAX_LETTERS = 7;

/** Can this word be written on the board? One word, letters only, not too long. */
export function writable(text: string): boolean {
  const t = text.trim();
  return /^[\p{L}\p{M}\u200C\u200D]+$/u.test(t) && splitLetters(t).length <= MAX_LETTERS;
}

// ── Steps, easiest first ─────────────────────────────────────────────────────

export interface WriteLevel {
  /** How many letters HE writes; the wheel writes the others for him. */
  mine(letters: number): number;
  /** Longest word offered at this step. */
  longest: number;
  /** How clearly the dotted guide shows. */
  guide: 'strong' | 'faint';
}

export const WRITE_LEVELS: WriteLevel[] = [
  { mine: () => 1, longest: MAX_LETTERS, guide: 'strong' },
  { mine: (n) => Math.min(2, n), longest: MAX_LETTERS, guide: 'strong' },
  { mine: (n) => n, longest: 4, guide: 'strong' },
  { mine: (n) => n, longest: MAX_LETTERS, guide: 'strong' },
  { mine: (n) => n, longest: MAX_LETTERS, guide: 'faint' },
];

/** Words for a step, keeping their order; never empty if any word can be written. */
export function forLevel<T>(items: T[], letters: (t: T) => number, level: number): T[] {
  const { longest } = WRITE_LEVELS[level] ?? WRITE_LEVELS[0]!;
  const fit = items.filter((t) => letters(t) <= longest);
  return fit.length ? fit : items;
}
