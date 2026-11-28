import type { CapacitorConfig } from '@capacitor/cli';

/**
 * Android app wrapper (Capacitor). The whole web app is bundled inside the APK and
 * served from the phone itself – no internet needed, nothing leaves the phone.
 * Build the APK with `npm run android:apk` (see README → "Android app (APK)").
 */
const config: CapacitorConfig = {
  appId: 'in.chakra.companion',
  appName: 'Chakra',
  webDir: 'dist-android',
  android: {
    // Never mix in http content; no remote debugging in the installed app.
    allowMixedContent: false,
    captureInput: false,
    webContentsDebuggingEnabled: false,
    backgroundColor: '#f7f4ee',
  },
  plugins: {
    SystemBars: {
      // Dark status-bar icons on our light background. The page stays inside the
      // safe area (no drawing under the status bar or the gesture bar).
      style: 'LIGHT',
      insetsHandling: 'css',
    },
  },
};

export default config;
