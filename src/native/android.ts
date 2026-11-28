/**
 * Android-app only behaviour (loaded only inside the APK, never in the browser).
 *
 * - The phone's Back button never takes the child out of the app or into odd places:
 *   on child screens it does nothing (the big on-screen back button is the way back);
 *   in the parent area it steps back to the parent menu, then to the child home.
 * - When the app goes to the background, any speech stops.
 */
import { App } from '@capacitor/app';
import { navigate } from '../app/router';
import { stopSpeech } from '../audio/engine';

export function backTarget(hash: string): string | null {
  const route = hash.replace(/^#/, '') || '/';
  if (route.startsWith('/parent/')) return '/parent';
  if (route === '/parent') return '/';
  return null; // child screens: ignore the hardware Back button
}

export async function initAndroid(): Promise<void> {
  await App.addListener('backButton', () => {
    const target = backTarget(location.hash);
    if (target) navigate(target);
  });
  await App.addListener('pause', () => stopSpeech());
}
