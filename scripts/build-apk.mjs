// Builds the Android app (APK) in one go:
//   1. the web app in "android" mode (no service worker – files live inside the app)
//   2. copies it into the Android project (Capacitor sync)
//   3. Gradle build: a signed release APK if a signing key is set up, otherwise a debug APK
//   4. puts the result in release/Chakra-<version>.apk
//
// Needs: Java 21 and the Android SDK (ANDROID_HOME). See README → "Android app (APK)".
import { execSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const android = path.join(root, 'android');
const run = (cmd, cwd = root) => execSync(cmd, { cwd, stdio: 'inherit' });
const { version } = JSON.parse(readFileSync(path.join(root, 'package.json'), 'utf8'));

run('npm run build:android');
run('npx cap sync android');

// Tell Gradle where the Android SDK is, if it does not know yet.
const localProps = path.join(android, 'local.properties');
const sdk = process.env.ANDROID_HOME || process.env.ANDROID_SDK_ROOT;
if (!existsSync(localProps)) {
  if (!sdk) {
    console.error(
      'Set ANDROID_HOME to your Android SDK folder (or create android/local.properties).',
    );
    process.exit(1);
  }
  writeFileSync(localProps, `sdk.dir=${sdk}\n`);
}

const signed =
  existsSync(path.join(android, 'keystore.properties')) || !!process.env.CHAKRA_KEYSTORE_FILE;
const gradlew = process.platform === 'win32' ? 'gradlew.bat' : './gradlew';
run(`${gradlew} ${signed ? 'assembleRelease' : 'assembleDebug'} --no-daemon`, android);

const built = signed
  ? path.join(android, 'app/build/outputs/apk/release/app-release.apk')
  : path.join(android, 'app/build/outputs/apk/debug/app-debug.apk');
mkdirSync(path.join(root, 'release'), { recursive: true });
const out = path.join(root, 'release', `Chakra-${version}${signed ? '' : '-preview'}.apk`);
copyFileSync(built, out);
console.log(
  `\nAPK ready: ${path.relative(root, out)}${signed ? '' : '  (preview: no signing key found, so it installs beside the real app)'}`,
);
