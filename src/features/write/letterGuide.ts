/** The shape of one letter: how to draw it, and the dots his finger drives over. */
import type { Lang } from '../../content/types';
import {
  dotsOnLines,
  dotsOnSkeleton,
  penLines,
  skeleton,
  type Dot,
  type Pt,
} from '../../learning/writing';

export interface Guide {
  dots: Dot[];
  /** Lines in writing order. Only English capitals have them: we do not guess stroke order. */
  lines: Pt[][] | null;
  /** Paints the letter in a 100 × 100 box. */
  paint(g: CanvasRenderingContext2D, colour: string): void;
}

const ROAD = 19;
const SIZE = 120;

export async function letterGuide(letter: string, lang: Lang): Promise<Guide> {
  const lines = lang === 'en' ? penLines(letter) : null;
  if (lines)
    return {
      lines,
      dots: dotsOnLines(lines),
      paint(g, colour) {
        g.strokeStyle = colour;
        g.lineWidth = ROAD;
        g.lineCap = g.lineJoin = 'round';
        g.beginPath();
        for (const l of lines) l.forEach((p, i) => (i ? g.lineTo(p.x, p.y) : g.moveTo(p.x, p.y)));
        g.stroke();
      },
    };

  // Any other script: take the letter from the font and find its middle line.
  const stack = getComputedStyle(document.documentElement).getPropertyValue('--font-play');
  const font = (px: number) => `700 ${px}px ${stack || 'sans-serif'}`;
  await document.fonts?.load(font(100), letter).catch(() => undefined);
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = SIZE;
  const g = canvas.getContext('2d', { willReadFrequently: true })!;
  g.font = font(100);
  const m = g.measureText(letter);
  const w = m.actualBoundingBoxRight + m.actualBoundingBoxLeft;
  const h = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent;
  const scale = Math.min(80 / Math.max(w, 1), 78 / Math.max(h, 1));
  const x = 50 - (w * scale) / 2 + m.actualBoundingBoxLeft * scale;
  const y = 50 + (h * scale) / 2 - m.actualBoundingBoxDescent * scale;
  const paint = (c: CanvasRenderingContext2D, colour: string, fatter = 5) => {
    c.font = font(100 * scale);
    c.fillStyle = c.strokeStyle = colour;
    c.lineJoin = 'round';
    c.lineWidth = fatter;
    c.fillText(letter, x, y);
    if (fatter) c.strokeText(letter, x, y);
  };
  g.scale(SIZE / 100, SIZE / 100);
  paint(g, '#000', 0);
  const pixels = g.getImageData(0, 0, SIZE, SIZE).data;
  const ink = new Uint8Array(SIZE * SIZE);
  for (let i = 0; i < ink.length; i++) ink[i] = pixels[i * 4 + 3]! > 120 ? 1 : 0;
  return { lines: null, dots: dotsOnSkeleton(skeleton(ink, SIZE), SIZE), paint };
}
