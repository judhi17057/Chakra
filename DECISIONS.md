# Decisions

Choices made while building Chakra, and why. Newest phase at the bottom.

## Phase 1 – Foundation + core learning

### Naming and tone

- **Tagline:** "Special care for my special little one" (requested by the family). It is shown in
  the parent area header, the web-app manifest description and the README. It is not shown on child
  screens, which carry no text beyond labels.

### Languages

- **Seven languages:** English (main) plus Hindi, Gujarati, Marathi, Tamil, and, as requested,
  **Bengali and Odia**. Fonts are bundled locally via `@fontsource` (Noto Sans, Devanagari,
  Gujarati, Tamil, Bengali, Oriya). Only the script subset and the 400/700 weights of each are
  bundled, about 400 KB of woff2 in total, precached for offline use.
- **Draft translations:** every word, sentence and child-screen string has a translation attempt
  in all six Indian languages, written without a native speaker. Specific uncertain items carry
  `review: [...]`. The parent area lists them, and each language has a "draft" note. Tamil and Odia
  child-screen labels are flagged as a whole.
- **Regional choices (please review):** Bengali uses জল for water (West Bengal usage, not পানি).
  Tamil uses colloquial loanwords children hear at home (ஃபேன், பஸ், டீ) rather than formal words
  (மின்விசிறி). Marathi dal is वरण (the cooked dish). Gujarati didi is બેન. Kinship words
  (Mummy, Papa, Dadi, Dada, Nani, Nana, Didi, Bhaiya, baby, teacher, friend, toilet) are marked
  `editable`, and parents rename them per language in the app.
- **Sentences are stored per language as ordered picture cards**
  (`'me: मुझे | water: पानी | want: चाहिए'`), never assembled from English. The full spoken
  sentence is the cards joined in that language's order. Tests check that every language uses the
  same picture cards as English.
- **Two tiny templates** (`{a} or {b}?` and `I want {x}`) exist per language for Choices, where the
  items are parent-chosen. They were picked to be grammatical with any noun: Hindi मुझे … चाहिए,
  Gujarati મને … જોઈએ, Marathi मला … पाहिजे (gender-neutral, unlike हवा/हवी), Tamil எனக்கு … வேண்டும்,
  Bengali আমি … চাই, Odia ମୁଁ … ଚାହେଁ. A word can override the full "I want" sentence (used for
  English articles: "I want a banana").
- **First-person verbs avoided** where Hindi, Gujarati or Marathi would need the speaker's gender.
  Sentences use "I want …", imperatives or third person instead.
- **Parent area is English only** for now. It is for adults and keeps one code path. Child screens
  are fully in the active language, including ARIA labels and `<html lang>`.
- **Parent-made sentences** belong to the language they were written in (`madeIn`) and only appear
  when that language is active, so languages never mix.

### Audio

- **Fallback order:** recording → TTS (only if a voice for _that_ language exists, so a Gujarati
  word is never read by an English voice) → text only. Text-only playback is highlighted on screen
  and saved to a "shown without sound" list in the parent area. This is unit-tested.
- **Home-word audio** applies to single words only. Sentences keep the active language, so
  half-translated sentences are not produced.
- **Sound effects** are synthesised with Web Audio (filtered brown noise and soft sine tones), all
  with fade in and out and low peak levels. Nothing is downloaded.
- **Muted** means everything is silent (speech included). Words are still shown.

### Errorless learning

- **Choices have no wrong answer.** It is a request, so whatever he taps is honoured with "I want
  …" and a small reward.
- **Put in order** uses a ladder:
  - Level 0 offers only the next correct card.
  - Level 1 shows all cards with strong ghost pictures in the slots.
  - Level 2 has faint ghosts.
  - Level 3 has empty slots.

  Tapping a card that is not next just says its word. Nothing moves away and nothing is marked.

- **The ladder rises slowly** (4 independent in a row by default, 3 on "steady") and drops back
  silently after 2 prompted answers in a row. Its state is per child, stored in IndexedDB.
- **Gentle prompt:** after the parent-set wait (default 5 s), it models once (says the word, softly
  highlights the answer), then never repeats for that item. A wait of 0 turns hints off.
- **Make a sentence** only offers cards that continue a real stored sentence in the active
  language, so every path ends in a correct, natural sentence. It is tested by walking every path
  in all 7 languages.

### Sessions

- The session timer is checked **only between items** (next word, next pair, next sentence, tile
  taps), so nothing is cut off mid-activity. The "All done" screen has no back button. A parent
  starts a new session via the parent area ("Back to child screens").

### Interest engine

- Built-in interests are fan, wheel and washing machine. Any word can be chosen as a custom
  interest, and its picture and sound are used for rewards.
- Rewards: see “Phase 3a” below. The first version (a fan turning in the corner) was removed: it had
  no meaning for him.

### UI, safety and child-proofing

- **Hash routing** (`#/words/food`) instead of a router library. It works on any static host and
  offline, and keeps the bundle small. The in-app back button goes to a fixed parent screen, never
  browser history, for predictability.
- **Pinch and double-tap zoom** are disabled with CSS `touch-action: pan-x pan-y` on child screens
  instead of `user-scalable=no`. Parents can still zoom in the parent area, and Lighthouse's
  viewport accessibility check passes. iOS `gesturestart` is also blocked on child screens.
  Pull-to-refresh is stopped with `overscroll-behavior: none`. Long-press menus and text selection
  are off on child screens.
- **Parent gate:** an invisible 72 px corner. A faint ring appears only while holding. After 3 s a
  sum with 6 answer buttons appears. A wrong answer just shows a new sum.
- **Word-type colours** are fixed (people yellow, actions green, describing blue, things orange,
  places purple, social pink). They are documented in the parent area, ready for the Talker.
- **Coaching tips** live in the parent area (per activity and in For parents), each marked as
  general guidance. They are not shown on child screens, to keep those one-language and
  text-light.
- **Tiles for later phases** (Talk, Play, Trace, My things, My day) appear in Settings as "coming
  in a later update" and cannot be shown to the child yet, so he never meets an empty screen.

### Storage

- IndexedDB via `idb`: profiles, settings, media, links, custom, overrides, logs, meta. Everything
  is keyed by profile, ready for multiple children in Phase 6. localStorage holds only the active
  profile id.
- Photos are resized to at most 900 px JPEG before saving. Replacing a recording or photo deletes
  the old blob. The app asks the browser for persistent storage, and the parent area warns when
  space is low (under 50 MB free or over 80 % used).

### Tooling

- **Pinned versions:** Vite 8, React 19, TypeScript 6.0 (typescript-eslint does not yet support
  TS 7), Vitest 5, vite-plugin-pwa 2. `@playwright/test` 1.63 matches the browsers preinstalled
  in CI.
- **Build target is Chrome 87** (late 2020), to cover older Android phones.
- **Bundle:** activities and the parent area are lazy chunks, and drawings load with the first
  activity, then are prefetched when idle. First load is about 102 KB of gzipped JS, of which React
  is about 58 KB. Everything is precached by the service worker (about 0.9 MB including fonts).
- **Lighthouse 13 removed the PWA category.** Installability is verified with Chrome's own
  installability check (no errors) and a Playwright test that reloads the app in airplane mode.
  Lighthouse accessibility is 100 and best practices 100 on every route. Performance is 93–99 on
  the throttled mobile profile.
- **`content.ts` is excluded from Prettier** to keep its one-word-per-line table layout easy for
  non-programmers to edit.

## Phase 2 – Talker (picture communication board)

### Fixed places

- **One master board, 6 rows × 8 columns.** Each of the 40 core words has a hand-picked cell in
  `coreBoard` (content file). The grid size the parent picks reveals the top-left corner of that
  board. Growing the grid reveals more cells; no word ever changes row or column. Unit tests check
  this for every pair of sizes from 3 × 3 to 6 × 8.
- **The most useful words are nearest the top-left**, so a 3 × 3 grid shows I, want, more, help,
  go, stop, yes, no, all done.
- **Button size versus button place.** With the default setting, a bigger grid makes buttons
  smaller, so their place on the screen shifts even though their row and column do not. For
  families who want strict motor-planning stability there is an optional **final size**: the board
  is drawn at that size from day one and unrevealed cells are left empty, so buttons keep the same
  size and screen position as more are revealed. An end-to-end test compares pixel positions
  before and after revealing.
- **Folder, favourites and phrase pages use a fixed fill order:** the 3 × 3 corner first in reading
  order, then each bigger square's new column and row. Item n is always in the same cell, and the
  first 9 items are what a 3 × 3 grid shows.
- **No paging or scrolling inside the board.** Words beyond the revealed cells stay hidden until
  the grid grows. Paging would make a word change place when the grid later grew.
- **Phrases keep the cell of their own slot number**, so filling in phrase 3 later never moves
  phrase 5. Empty slots are not shown to the child (no dead buttons).

### Layout

- **Tabs and quick buttons are outside the grid**, always in the same place: 4 tabs (main words,
  favourites, more words, my phrases) and 5 quick buttons. On wide screens they share one row; on
  phones they are two rows. The top bar holds back, undo and clear, with the hidden parent corner
  still top-right.
- **Phones:** 4 × 4 gives buttons of about 90 px on a typical phone. On very small phones
  (360 × 640) the quick buttons are 66 px wide and 4 × 4 rows are about 69 px tall. The parent
  page measures the real screen and warns below 72 px. Larger boards are meant for tablets.

### Behaviour

- **The message is never changed.** The strip says the words in the order he tapped them, in any
  language, with no grammar fixing.
- **Speaking the strip:** if any word has a parent recording, the words are played one by one
  (recordings first). Otherwise the whole message goes to the device voice as one sentence.
- **Quick buttons always speak at once**, even in no-speech mode, because they are urgent
  ("I need a break", "Too loud"). They show a short banner over the strip and do not disturb the
  message he is building.
- **Auto-return to the main words** after choosing a word from a folder or favourites (on by
  default) keeps sentence building quick. It can be turned off. The phrases page stays open.
- **The Talker is exempt from the session timer.** The home tile opens it even after "All done",
  and the "All done" screen itself shows a Talk button. Communication is never taken away.
- **Parent model mode** logs taps as `modelled`, so later charts of "his most-used words" are not
  inflated by the parent's taps.
- **His phrases are not tied to a language.** They show in every language setting, and their
  recordings are stored once (language `*`). The device voice often mispronounces such phrases, so
  the parent page flags unrecorded ones.
- **"Don't want"** was added as a core word so he can refuse something. "Stop", "wait" and "turn"
  needed different words from each other in several languages; uncertain ones are flagged.
- **Switch scanning** is row-then-button, at a parent-set pace (0.8–4 s). The highlight is a steady
  outline that steps along; it never flashes. After two rounds with no choice it steps back out,
  so nobody gets trapped. The back button and the parent corner still work by touch.

## Android app (APK)

- **Capacitor 8** wraps the same web app in an Android project (`android/`). The built web files
  are copied into the APK and served from the phone itself, so the app works offline from the
  first launch. The Android build uses `vite build --mode android` into `dist-android/`. It has no
  service worker, because the files are already inside the app; the website build in `dist/` is
  unchanged.
- **Speech:** Android's built-in WebView has no Web Speech API, so inside the app speech goes to
  the phone's own text-to-speech engine through `@capacitor-community/text-to-speech`. The same
  fallback order and "never read a language with another language's voice" rule apply. On-device
  voices are preferred over network ones. The plugin is loaded only inside the app (dynamic
  import), so the website does not download it.
- **Platform check without an import:** `window.Capacitor.isNativePlatform()`, which Capacitor
  sets before our code runs. This keeps `@capacitor/core` out of the website's first load.
- **Back button:** on child screens the phone's Back button does nothing, so he cannot leave or jump
  around by accident; the on-screen back button is the way back. In the parent area it steps back
  to the parent menu, then to his home screen. Speech stops when the app goes to the background.
- **Photos:** in the app, a file input with `capture` opens only the camera, so the parent area now
  has **Take photo** and **Choose photo** (gallery) buttons. This also helps in browsers.
- **Screen layout:** `viewport-fit=cover` was removed, so pages always stay inside the safe area
  and nothing is drawn under the status bar or the gesture bar on Android 15+ edge-to-edge
  screens. The app theme is always light, with the same soft background behind the system bars and
  dark status-bar icons.
- **Permissions:** microphone and camera (requested only when the parent presses Record or Take
  photo), and `INTERNET`. Chakra makes no network calls. `INTERNET` stays because the WebView
  serves the bundled pages through a local `https://localhost` address. Removing it could not be
  tested on a device here, and a blank app would be worse.
- **No cloud backup:** `allowBackup="false"` plus data-extraction rules keep his recordings and
  photos out of Google's automatic backup and device-to-device copy. The cost is that a new phone
  starts empty until the Phase 6 backup file exists.
- **Signing:** a 4096-bit RSA release key (`chakra-release.jks`, valid 30 years) was generated for
  the family. It and its passwords (`android/keystore.properties`) are git-ignored and handed to the
  parent to keep, because losing them means an update would need an uninstall (losing his data).
  CI reads the same key from repository secrets. The APK is v2-signed, which covers Android 7.0+
  (minSdk 24).
- **Version:** `versionName` comes from `package.json` (0.2.0), and
  `versionCode = major×10000 + minor×100 + patch` (200), so every new version installs as an
  update.
- **Icons and splash** are redrawn from the app's own fan icon (`scripts/make-android-assets.mjs`),
  including an adaptive icon. No Capacitor artwork is left.
- **Not tested on a real phone or emulator yet:** the build machine has no hardware virtualisation.
  The APK was checked with Android's own tools (signature, manifest, permissions, bundled files),
  the Android-mode web build was run in Chromium, and the native speech and Back-button logic is
  unit-tested with the plugins mocked.

## Phase 3a – His 3D mela and Write

### Rewards that mean something

- A parent told us the turning fan after each task made no sense. Rewards now **add up to something he
  makes**: part of a spoke → a full wheel → a ride he builds in five counted pieces → his mela, which
  is his home screen. The rules are in `src/state/melaRules.ts` and are tested: they can never go down.
- The new ride is offered in the place of the “next” button and on the wheel. It is never forced.
- Every ride has one fixed place for ever, and rides near his favourite come first.
- The Talker earns nothing. It is his voice, not a task.

### 3D on cheap phones

- three.js, loaded only when a 3D screen opens. One canvas is shared by the whole app. Models are built
  in code (no downloads) and joined into very few draw calls. Quality drops by itself on slow phones.
- Small pictures (Talker, tiles, cards) are ready-made images of the same 3D models, so they cost
  nothing to show. `npm run pictures` makes them again after a drawing changes.
- Without WebGL, or with 3D switched off, everything still works with flat pictures.

### Write

- “Trace” became **Write**: the app asks aloud, he writes, the thing appears. The parent asked for this
  because he was not writing at all.
- **Exception to “one gentle prompt”:** Write asks again, twice by default, because he needs more
  inviting to start. It is limited and the parent chooses the number (0 to 4).
- **Loud but not sudden:** the asking voice has its own volume (full by default) and a soft chime first.
- He writes the first letter and the app does the rest, so the reward is always one letter away at the
  start. This is errorless: paint shows only on the letter, so it always comes out right.
- English capitals are drawn as pen lines with a starting dot. For the other scripts the dots come from
  the shape of the letter itself. We do **not** show an order there, because we have not had stroke
  order checked by a teacher of each script.
- The app does not read free handwriting. It knows which letter it asked for.
- The Write sentences in Hindi, Gujarati, Marathi, Tamil, Bengali and Odia are drafts that need a
  native speaker’s check.

### Android preview

- Without the signing key, `npm run android:apk` makes “Chakra Preview”, a separate app that installs
  beside the real one. It cannot replace the real app or see its data.
