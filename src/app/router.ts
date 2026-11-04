/**
 * Tiny hash router (#/words/food). Hash URLs work on any static host and offline,
 * and keep the bundle small. The back button in the app always goes to a fixed
 * "parent" screen, not browser history, so it is predictable.
 */
import { useSyncExternalStore } from 'react';

function current(): string {
  const h = typeof location !== 'undefined' ? location.hash.replace(/^#/, '') : '';
  return h.startsWith('/') ? h : '/';
}

function subscribe(cb: () => void): () => void {
  window.addEventListener('hashchange', cb);
  return () => window.removeEventListener('hashchange', cb);
}

export function useRoute(): string {
  return useSyncExternalStore(subscribe, current, () => '/');
}

export function navigate(path: string, opts: { replace?: boolean } = {}): void {
  const target = `#${path}`;
  if (location.hash === target) return;
  if (opts.replace) location.replace(target);
  else location.hash = path;
}

/** Split '/words/food' into ['words', 'food']. */
export function parts(route: string): string[] {
  return route.split('/').filter(Boolean).map(decodeURIComponent);
}
