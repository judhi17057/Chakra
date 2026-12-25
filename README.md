# Chakra

> **Special care for my special little one.**

Chakra is a calm, offline-first app (PWA) that helps an autistic child speak, communicate and learn
through his own interests: ceiling fans, wheels, washing machines. It has a picture vocabulary,
choices that encourage requests, a sentence builder from 2 words to 5, errorless games, and a
hidden parent area. It is in English plus Hindi, Gujarati, Marathi, Tamil, Bengali and Odia. There
are no ads, no accounts and no tracking, and all data stays on the device.

"Chakra" means wheel, a nod to his love of things that spin.

> **Not a medical tool.** Chakra is a home-practice and communication support tool. It does not
> replace a speech therapist, occupational therapist, special educator or developmental
> paediatrician, and it makes no medical, diagnostic or therapeutic claims.

## Status

| Phase | What                                                               | State   |
| ----- | ------------------------------------------------------------------ | ------- |
| 1     | Foundation, Words, Choices, Sentences                              | ✅ done |
| 2     | Talker (picture communication board / AAC)                         | ✅ done |
| 3a    | His 3D mela (rewards he builds and keeps) + Write                  | done    |
| 3b    | Play (mini-games)                                                  | next    |
| 4     | My Day (schedule, First/Then, timer, tokens, stories, calm corner) | planned |
| 5     | My Things + video modeling + mirror                                | planned |
| 6     | Progress dashboard, therapist summary, backup, profiles            | planned |

See [PLAN.md](PLAN.md) for the structure and data model, [DECISIONS.md](DECISIONS.md) for the
choices made and why, and [QA.md](QA.md) for the manual test checklist.

## Run it on your computer

You need [Node.js](https://nodejs.org) 22 or newer.

```bash
npm install
```

```bash
npm run dev
```

Open the address it prints (usually http://localhost:5173). Other commands:

| Command                           | Does                                                                            |
| --------------------------------- | ------------------------------------------------------------------------------- |
| `npm run build`                   | Type-checks and builds the offline app into `dist/`                             |
| `npm run preview`                 | Serves the built app at http://localhost:4173 (with the offline service worker) |
| `npm test`                        | Unit tests (Vitest)                                                             |
| `npm run test:e2e`                | Smoke tests in a phone-sized browser (Playwright; run `npm run build` first)    |
| `npm run lint` / `npm run format` | ESLint / Prettier                                                               |
| `npm run icons`                   | Re-draws the app icons from `public/favicon.svg`                                |

## Put it online for free

The built app is a plain folder of static files (`dist/`). It uses relative paths and `#/` links,
so it works from any address or sub-folder.

- **Netlify Drop:** run `npm run build`, then drag the `dist` folder onto
  https://app.netlify.com/drop.
- **GitHub Pages:** build, then publish the `dist` folder (for example with the
  `actions/deploy-pages` workflow, or by pushing `dist` to a `gh-pages` branch).
- **Cloudflare Pages:** connect the repository, set the build command to `npm run build` and the
  output folder to `dist`.

The site must be served over **https** (all three above do this) for installing and offline use to
work.

## Install it on a phone or tablet

1. Open the site once while online, in **Chrome** (Android) or **Safari** (iPad/iPhone).
2. Android: tap the menu ⋮ and choose **Install app** (or **Add to Home screen**).
   iPad/iPhone: tap **Share**, then **Add to Home Screen**.
3. Open Chakra from the home screen icon. Everything is now stored on the device, and it works in
   airplane mode.

## Android app (APK)

Chakra also comes as a normal Android app (`Chakra-<version>.apk`). Everything is inside the app,
so it works with no internet from the very first time it opens. It needs Android 7.0 or newer.

### Install the APK on the phone

1. Copy `Chakra-0.2.0.apk` to the phone (WhatsApp to yourself, a USB cable, Google Drive or Files).
2. Tap the file. Android asks to allow installing from this source (for example "Files" or
   "Chrome"): tap **Settings → Allow from this source**, go back, then tap **Install**.
3. If Google Play Protect shows "unknown developer", tap **More details → Install anyway**. This
   appears because the app was not downloaded from the Play Store. It does not mean anything is
   wrong.
4. Open **Chakra** from the app drawer.

The first time you press **Record** or **Take photo** in the parent area, Android asks for the
microphone or camera. Nothing else is ever asked for.

### Voices on Android

The app speaks with the phone's own text-to-speech engine. To hear Hindi, Gujarati, Marathi,
Tamil, Bengali or Odia, open the phone's **Settings → System → Languages → Text-to-speech output →
Google (Speech Services) → Install voice data** and download the languages you use, while online.
Parent area → **Audio & language check** shows which voices the phone has. Your own recordings
always play first, so recording the words he hears most is the best fix for a missing voice.

### Updating the app and the signing key

An APK is signed with a private key. **Android installs a new version over the old one (keeping
his photos, recordings and progress) only if both are signed with the same key.** If the key is
lost, the next version can only be installed after uninstalling the old one, which deletes his
data.

- Keep the key file `chakra-release.jks` and its password file `keystore.properties` somewhere
  safe (for example a private cloud folder and a USB stick). They are never committed to git.
- To build a new version, put both files in the `android/` folder, raise `"version"` in
  `package.json` (for example 0.2.0 → 0.3.0), and run `npm run android:apk`.
- Uninstalling the app deletes everything in it. Phone cloud backup is switched off for Chakra on
  purpose, so his recordings and photos never leave the phone. A backup-to-file feature arrives in
  Phase 6.

### Build the APK yourself

You need Node.js 22+, Java 21 and the Android SDK (Android Studio installs it; or the command-line
tools with `sdkmanager "platforms;android-36" "build-tools;35.0.0"`).

```bash
export ANDROID_HOME=$HOME/Android/Sdk
```

```bash
npm install
```

```bash
npm run android:apk
```

The APK appears in `release/`. With the signing key files in `android/` you get a signed release
APK. Without them you get a debug APK (fine for testing, but it cannot update a release install).
`npm run android:assets` redraws the app icon and splash screen from `public/favicon.svg`.

**Or let GitHub build it:** the **Android APK** workflow (Actions tab → Run workflow) builds the
APK and attaches it to the run. To sign it with your key, add the repository secrets described at
the top of `.github/workflows/android-apk.yml`.

## Keep him inside the app (screen pinning)

- **Android:** Settings → Security (or "Security & privacy" → "More security settings") → **App
  pinning** → on. Open Chakra, open the Recent apps view, tap the Chakra icon, then **Pin**. To
  unpin, hold Back and Overview (or swipe up and hold).
- **iPad / iPhone:** Settings → Accessibility → **Guided Access** → on, and set a passcode. Open
  Chakra and triple-click the side (or Home) button, then tap Start.

The child never sees settings or links. The parent area opens only when you **press and hold the
top-right corner for 3 seconds**, then answer a simple sum.

## Make it his: words, phrases, photos, voice

Most changes are made **inside the app** (parent area) and are saved on the device:

| I want to…                                              | Where                                                                                                 |
| ------------------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| Record my voice for a word                              | Parent area → Words, photos & voice → **Record**                                                      |
| Use a photo of his real fan / cup                       | Parent area → Words, photos & voice → **Take photo** or **Choose photo** (or per pair in **Choices**) |
| Rename "Dadi" to "Ba"                                   | Parent area → Words → Show: _Family words_ → **Rename**                                               |
| Add a new word                                          | Parent area → Words → **Add a new word**                                                              |
| Add one of his own phrases ("go running") to the Talker | Parent area → Talker → **My Phrases**                                                                 |
| Add a sentence                                          | Parent area → Sentences → **Make your own sentence**                                                  |
| Add a choice pair                                       | Parent area → Choices → **Add a pair**                                                                |
| Change his favourite / broaden it                       | Parent area → Settings → **His favourite**                                                            |

Recordings always play first, before the device's own voice.

Video clips for video modeling come in Phase 5.

## His mela (rewards)

Every finished task lights part of the wheel at the top of his screen: writing a word, saying a word
or finishing a sentence lights a whole spoke; choosing and exploring words light part of one. Five
spokes make a new ride. **He builds it himself** from five pieces, switches it on, picks the speed
and takes it to his mela, where it stays for good. His mela is also his home screen. Nothing is ever
taken away and there is no score. For a win in real life (he asked for water at dinner), open
Parent area → Settings → His mela and light a spoke for him.

If the phone feels slow or warm, switch off **3D pictures and 3D mela** in Settings → Sound and
motion. He then sees still pictures and keeps everything he built.

## Write

The app asks him out loud, “Please write FAN, then I will show you!”. He writes on the board with his
finger and the real thing appears and works, because he wrote it.

- **He starts with one letter.** The wheel writes the rest of the word for him. When he manages on his
  own several times, he slowly gets two letters, then whole short words, then longer ones, then a
  fainter guide. It drops back quietly when he needs help. You can also fix the step in Settings.
- **How loud it asks** has its own slider (Settings → Write), full by default. A soft chime always
  comes first. The app cannot be louder than the phone, so turn the phone’s media volume up too.
- **Your own voice** works best: record “Please write this, then I will show you!” once there.
- If he has not started, it asks again twice (0 to 4 times, your choice) and the wheel shows the way.
- Any order and direction counts, and lines outside the letter are simply ignored. English capitals
  show where to begin; for Indian scripts the app shows the shape but does not teach stroke order.

## The Talker (his picture voice)

The Talker is a picture communication board. He taps pictures to put words on the strip at the
top, and taps the strip to say the whole message. Using pictures to talk supports speech; it does
not replace it.

- **Every word keeps one place, forever.** The 40 core words sit on a fixed 6 × 8 board. The grid
  size you choose (3 × 3 up to 6 × 8) only decides how much of that board is revealed. A bigger
  grid reveals more places and never moves a button, so his fingers can remember where words are.
- **Four tabs:** main words, his favourites, more words (folders: food, toys, people, places,
  feelings and more) and **My phrases**.
- **My phrases** holds his own whole phrases, written exactly as he says them ("go running",
  "pani darkar"), with what each one means to him shown underneath for the listener. Nothing he
  says is corrected, re-ordered or blocked.
- **Quick buttons** ("I need a break", "Too loud", "Help me", "All done", "More") are always on the
  board and speak with one tap.
- **Parent model mode** is for when you tap the board yourself to show him how it works: "Model,
  don't demand". Your taps are logged as yours, not his.
- **No-speech mode** keeps the board quiet until the strip is tapped.
- **Switch scanning** (optional) highlights rows, then buttons, in turn, so one tap or a Bluetooth
  switch can choose.
- The session timer never closes the Talker. His voice is not a reward.

Set it up in Parent area → **Talker**. On small phones, 4 × 4 is a comfortable size; the page warns
you when buttons would be smaller than 72 px on your screen. A tablet suits the bigger boards.

### Editing the built-in content (for helpers comfortable with a text editor)

All built-in words, sentences, choice pairs, interests and child-screen text are in one file:
[`src/content/content.ts`](src/content/content.ts). It is heavily commented. Each word has one line
of text per language. Each sentence is written per language as picture cards **in that language's
order**:

```ts
en: 'me: I | want: want | water: water',
hi: 'me: मुझे | water: पानी | want: चाहिए',
```

Run `npm test` after editing. It checks that every sentence uses real words, that every word has a
picture, and that no id is used twice.

## Languages

English is the main language and is complete. Hindi, Gujarati, Marathi, Tamil, Bengali and Odia
have full drafts. **All non-English text was written without a native speaker. Please ask a family
member or your child's therapist to check the language you use.** Items we are least sure of are
marked `review: [...]` in the content file. The parent area lists them under **Audio & language
check**, together with missing translations and missing device voices.

Only one language is used at a time. The parent chooses it in Settings, and the child cannot
switch. With the **Home-word audio** option, pictures and labels stay in English but your
home-language recording plays (picture of water, your voice says "pani").

### Add or swap a language (e.g. Telugu)

1. In `src/content/types.ts`, add `'te'` to the `Lang` type.
2. In `src/content/content.ts`, add Telugu to `languages` (name, native name, `ttsLangs: ['te-IN']`,
   font), and add a `te: { ... }` block to `ui`.
3. Add `te: '...'` to words and sentences. Anything missing simply shows in English and is listed in
   the parent area.
4. Add the font: `npm install @fontsource/noto-sans-telugu`, then import its `telugu-400.css` and
   `telugu-700.css` in `src/main.tsx`.

No other code changes are needed.

### Device voices

Sound for any word is played in this order: **your recording → the device's text-to-speech voice
for the language → the word shown clearly on screen** (listed for you in the parent area). On
Android you can add voices in Settings → System → Languages → Text-to-speech → Google speech
services → Install voice data. Download them while online, and they then work offline.

## Backing up

Today all data lives on this device: in the browser for the web app, or inside the Android app. Install the app to the home screen so the
browser keeps it, and avoid "Clear site data". A one-file backup/restore (JSON plus media in a zip)
arrives in Phase 6.

## Privacy

There is no backend, no accounts, no analytics, no ads and no third-party code at run time. After
install, the app makes no network calls. The camera and microphone are used only when a parent
presses Record or Take photo. See the in-app **Privacy** page.

## Project layout

```
android/          the Android app project (Capacitor); built with `npm run android:apk`
src/native/       Android-app only code: platform check, Back button
src/content/      content.ts (the one editable content file), types, helpers
src/audio/        speech fallback, text-to-speech, synthesised sound effects, recorder
src/db/           IndexedDB (idb) storage, storage estimate
src/state/        Zustand stores: settings, library (built-in + parent content), session, log
src/illustrations original SVG drawings in code (~180 pictures)
src/themes/       interest engine
src/three/        the 3D world: toys, rides, his mela, the sentence train
src/learning/     hints, difficulty steps, tracing letters
public/pics/      3D pictures, made by `npm run pictures`
src/learning/     errorless difficulty ladder, gentle prompt timer, letter link
src/features/     home, talker, words, choices, sentences, done, parent (each lazy-loaded)
tests/e2e/        Playwright smoke tests
```

All sound effects (fan whir, washing-machine hum, wheel roll, chime, pops) are synthesised live
with the Web Audio API. All pictures are original SVG drawn in code. No downloaded or copyrighted
media is used.
