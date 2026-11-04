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
- Rewards are calm:
  - fan: spins in a corner
  - wheel: rolls across the bottom
  - washer: its drum turns

  A "big" reward (He said it!) is larger and in the centre. There is no confetti and nothing
  flashes.

- **Interest expansion** is a parent-controlled step counter over a fixed related-word chain per
  interest (fan → wind → kite → tree → leaves …). It adds words to My favourites one at a time.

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
  activity, then are prefetched when idle. First load is about 99 KB of gzipped JS, of which React
  is about 58 KB. Everything is precached by the service worker (about 0.9 MB including fonts).
- **Lighthouse 13 removed the PWA category.** Installability is verified with Chrome's own
  installability check (no errors) and a Playwright test that reloads the app in airplane mode.
  Lighthouse accessibility is 100 and best practices 100 on every route. Performance is 93–99 on
  the throttled mobile profile.
- **`content.ts` is excluded from Prettier** to keep its one-word-per-line table layout easy for
  non-programmers to edit.
