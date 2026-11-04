/** Shuffle helpers. */

export function shuffle<T>(items: readonly T[], rand: () => number = Math.random): T[] {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j]!, a[i]!];
  }
  return a;
}

/**
 * Shuffle so the result is never in the original order (when there are 2+ items),
 * so a "put in order" game always has something to do.
 */
export function shuffleNotInOrder<T>(items: readonly T[], rand: () => number = Math.random): T[] {
  if (items.length < 2) return [...items];
  for (let tries = 0; tries < 20; tries++) {
    const s = shuffle(items, rand);
    if (s.some((x, i) => x !== items[i])) return s;
  }
  // Fallback: rotate by one.
  return [...items.slice(1), items[0]!];
}

/** Small seeded random generator for repeatable tests. */
export function seeded(seed: number): () => number {
  let s = seed >>> 0 || 1;
  return () => {
    s ^= s << 13;
    s ^= s >>> 17;
    s ^= s << 5;
    return ((s >>> 0) % 100000) / 100000;
  };
}
