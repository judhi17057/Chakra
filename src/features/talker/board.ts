/**
 * Talker board logic (pure, tested in board.test.ts).
 *
 * THE RULE: every button has one fixed place on a 6 × 8 master board. The grid size the
 * parent picks only decides how much of that board is REVEALED (its top-left corner).
 * Growing the grid reveals more places; no button ever changes its row or column.
 */
import { coreBoard } from '../../content';
import type { Lang } from '../../content/types';

export const MASTER_ROWS = 6;
export const MASTER_COLS = 8;
export const MIN_ROWS = 3;
export const MIN_COLS = 3;

export interface Cell {
  row: number;
  col: number;
}

export interface Placed<T> extends Cell {
  item: T;
}

const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, Math.round(n)));

/** Rows and columns showing now, kept inside 3–6 × 3–8. */
export function shownSize(rows: number, cols: number): { rows: number; cols: number } {
  return { rows: clamp(rows, MIN_ROWS, MASTER_ROWS), cols: clamp(cols, MIN_COLS, MASTER_COLS) };
}

/**
 * The drawn layout. Normally the same as what is showing. If the parent set a bigger
 * "final size", the board is drawn at that size from day one and unrevealed places are
 * simply empty – so even the button SIZE never changes as more are revealed.
 */
export function layoutSize(
  rows: number,
  cols: number,
  finalRows = 0,
  finalCols = 0,
): { rows: number; cols: number } {
  const shown = shownSize(rows, cols);
  return {
    rows: Math.max(shown.rows, finalRows ? clamp(finalRows, MIN_ROWS, MASTER_ROWS) : 0),
    cols: Math.max(shown.cols, finalCols ? clamp(finalCols, MIN_COLS, MASTER_COLS) : 0),
  };
}

/** Is this place revealed at the current grid size? */
export function isRevealed(cell: Cell, rows: number, cols: number): boolean {
  const s = shownSize(rows, cols);
  return cell.row < s.rows && cell.col < s.cols;
}

/** The core words with their fixed places, read from the content file. */
export function corePlaces(board: string[][] = coreBoard): Placed<string>[] {
  const out: Placed<string>[] = [];
  board.forEach((line, row) =>
    line.forEach((id, col) => {
      if (id) out.push({ item: id, row, col });
    }),
  );
  return out;
}

/**
 * The order in which places are filled on folder, favourites and phrase pages:
 * the smallest grid (3 × 3) first in reading order, then each bigger square's new
 * column and new row. So the first 9 items are the ones a 3 × 3 grid shows, the first
 * 16 are what a 4 × 4 shows, and so on – and item n is ALWAYS in the same place.
 */
export function placeSequence(rows = MASTER_ROWS, cols = MASTER_COLS): Cell[] {
  const seq: Cell[] = [];
  for (let r = 0; r < Math.min(MIN_ROWS, rows); r++)
    for (let c = 0; c < Math.min(MIN_COLS, cols); c++) seq.push({ row: r, col: c });
  for (let s = MIN_ROWS; s < Math.max(rows, cols); s++) {
    if (s < cols) for (let r = 0; r < Math.min(s, rows); r++) seq.push({ row: r, col: s });
    if (s < rows) for (let c = 0; c <= Math.min(s, cols - 1); c++) seq.push({ row: s, col: c });
  }
  return seq;
}

const SEQUENCE = placeSequence();

/** Give each item its fixed place by position in the list (item 0 → first place…). */
export function placeInOrder<T>(items: readonly T[]): Placed<T>[] {
  return items.slice(0, SEQUENCE.length).map((item, i) => ({ item, ...SEQUENCE[i]! }));
}

/** Give each item the place of its own slot number (used by My Phrases). */
export function placeBySlot<T extends { slot: number }>(items: readonly T[]): Placed<T>[] {
  return items
    .filter((it) => it.slot >= 0 && it.slot < SEQUENCE.length)
    .map((item) => ({ item, ...SEQUENCE[item.slot]! }));
}

/** How many items of a page are revealed at this grid size. */
export function revealedCount(rows: number, cols: number): number {
  return SEQUENCE.filter((c) => isRevealed(c, rows, cols)).length;
}

/**
 * Rough button size in CSS pixels for a screen, so the parent area can warn when
 * buttons would be smaller than the 72 px we want for small fingers.
 */
export function estimateButtonSize(
  viewportWidth: number,
  viewportHeight: number,
  rows: number,
  cols: number,
): { width: number; height: number } {
  const gap = 6;
  const wide = viewportWidth >= 760;
  const shortLandscape = viewportHeight <= 480 && viewportWidth > viewportHeight;
  // Normal layout: top bar + strip + tabs + quick buttons (tabs and quick buttons share a
  // row on wide screens). Short landscape phones: top bar and strip share one row.
  const chrome = shortLandscape ? 72 + 66 + 24 : 84 + 92 + (wide ? 80 : 160) + 24;
  const width = (viewportWidth - 16 - gap * (cols - 1)) / cols;
  const height = (viewportHeight - chrome - gap * (rows - 1)) / rows;
  return { width: Math.floor(width), height: Math.floor(height) };
}

export const MIN_TOUCH = 72;

// ── The message strip ─────────────────────────────────────────────────────

export interface Chip {
  kind: 'word' | 'phrase' | 'quick';
  id: string;
  /** Audio key, e.g. "word:water", "phrase:abc", "quick:break". */
  key: string;
  text: string;
  /** Language the text is in (for the device voice). */
  lang: Lang;
  picture: string;
  /** For phrases: what it means to him (shown small for the listener). */
  meaning?: string;
}

/** The whole message exactly in the order he tapped it. It is never re-ordered or corrected. */
export function messageText(chips: readonly Chip[]): string {
  return chips
    .map((c) => c.text.trim())
    .filter(Boolean)
    .join(' ');
}

export const undo = (chips: readonly Chip[]): Chip[] => chips.slice(0, -1);
