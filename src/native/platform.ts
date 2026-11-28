/**
 * Are we running inside the Android app (Capacitor) rather than a browser?
 * Capacitor puts `window.Capacitor` on the page before our code runs, so this needs
 * no import and adds nothing to the web build.
 */
interface CapacitorGlobal {
  isNativePlatform?: () => boolean;
  getPlatform?: () => string;
}

export function isNativeApp(): boolean {
  if (typeof window === 'undefined') return false;
  const cap = (window as unknown as { Capacitor?: CapacitorGlobal }).Capacitor;
  return !!cap?.isNativePlatform?.();
}
