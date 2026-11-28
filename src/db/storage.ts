import { isNativeApp } from '../native/platform';

/** Device storage helpers: how much space is used, and asking the browser to keep our data. */

export interface StorageInfo {
  usage: number;
  quota: number;
  /** True when space is running low (warn the parent). */
  low: boolean;
  persisted: boolean;
}

const LOW_FREE_BYTES = 50 * 1024 * 1024; // warn below 50 MB free
const LOW_RATIO = 0.8; // or when 80 % of the allowance is used

export function isLow(usage: number, quota: number): boolean {
  if (!quota) return false;
  return quota - usage < LOW_FREE_BYTES || usage / quota > LOW_RATIO;
}

export async function storageInfo(): Promise<StorageInfo> {
  const s = typeof navigator !== 'undefined' ? navigator.storage : undefined;
  const est = s?.estimate
    ? await s.estimate().catch(() => ({ usage: 0, quota: 0 }))
    : { usage: 0, quota: 0 };
  const persisted = s?.persisted ? await s.persisted().catch(() => false) : false;
  const usage = est.usage ?? 0;
  const quota = est.quota ?? 0;
  // Inside the Android app the data belongs to the app itself: only uninstalling removes it.
  return { usage, quota, low: isLow(usage, quota), persisted: persisted || isNativeApp() };
}

/** Ask the browser not to clear our data under storage pressure. Safe to call often. */
export async function requestPersist(): Promise<boolean> {
  try {
    const s = navigator.storage;
    if (!s?.persist) return false;
    if (await s.persisted()) return true;
    return await s.persist();
  } catch {
    return false;
  }
}

export function formatBytes(n: number): string {
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(0)} KB`;
  if (n < 1024 * 1024 * 1024) return `${(n / 1024 / 1024).toFixed(1)} MB`;
  return `${(n / 1024 / 1024 / 1024).toFixed(2)} GB`;
}
