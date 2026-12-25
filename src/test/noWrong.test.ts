/**
 * Guard rail: nothing a child sees may say "wrong", "try again", "incorrect" and so on,
 * in any language. Scans child-screen source files and all child-screen text.
 */
import { readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { quickPhrases, sentences, ui, words } from '../content';

const FORBIDDEN = [
  /\bwrong\b/i,
  /\btry again\b/i,
  /\bincorrect\b/i,
  /\bfail(ed|ure)?\b/i,
  /\boops\b/i,
  /\bmistake\b/i,
  /\bbad job\b/i,
  /गलत/, // hi/mr
  /ગલત|ખોટું|ખોટો/, // gu
  /चुकीचं|चूक/, // mr
  /தவறு/, // ta
  /ভুল/, // bn
  /ଭୁଲ/, // or
];

const CHILD_DIRS = [
  'src/features/home',
  'src/features/words',
  'src/features/choices',
  'src/features/sentences',
  'src/features/talker',
  'src/features/done',
  'src/features/write',
  'src/features/mela',
  'src/three',
  'src/components',
  'src/themes',
  'src/illustrations',
];

function files(dir: string): string[] {
  return readdirSync(dir).flatMap((f) => {
    const p = path.join(dir, f);
    if (statSync(p).isDirectory()) return files(p);
    return /\.(tsx?|css)$/.test(f) && !/\.test\./.test(f) ? [p] : [];
  });
}

/** Strip comments so developer notes like "never say wrong" are allowed. */
const code = (src: string) =>
  src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:])\/\/.*$/gm, '$1');

describe('no "wrong" anywhere a child can see', () => {
  it('child-screen source has no failure words', () => {
    const hits: string[] = [];
    for (const dir of CHILD_DIRS)
      for (const f of files(dir)) {
        const text = code(readFileSync(f, 'utf8'));
        for (const re of FORBIDDEN) if (re.test(text)) hits.push(`${f}: ${re}`);
      }
    expect(hits).toEqual([]);
  });

  it('child-screen text, words and sentences in every language have no failure words', () => {
    const all = JSON.stringify([
      ui,
      words.map((w) => w.text),
      sentences.map((s) => s.cards),
      quickPhrases.map((q) => q.text),
    ]);
    for (const re of FORBIDDEN) expect(re.test(all), String(re)).toBe(false);
  });

  it('there are no flashing or shaking animations in the styles', () => {
    const css = ['global', 'play']
      .map((f) => readFileSync(`src/styles/${f}.css`, 'utf8'))
      .join('\n');
    expect(css).not.toMatch(/@keyframes\s+(flash|blink|shake|strobe|pulse-fast)/i);
    expect(css).not.toMatch(/animation:[^;]*\b0\.[0-2]s[^;]*infinite/); // nothing fast and endless
  });
});
