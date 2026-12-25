# Manual QA checklist

Run on a real low-cost Android phone (Chrome) and, if possible, an iPad (Safari). Tick each line.
Automated checks (`npm test`, `npm run test:e2e`) cover much of this, but a human eye and ear
matter here.

## Never-ever rules (check on every screen)

- [ ] **No screen anywhere says "wrong"**, "try again", "incorrect", or shows red/failure states
      (also checked automatically by `src/test/noWrong.test.ts`).
- [ ] **No flashing, flickering, shaking or strobing anywhere.** The bead and the rides move gently. Nothing moves
      fast.
- [ ] No sudden loud sound. All sounds are soft and fade in and out at default volume.
- [ ] No countdowns or visible timers on child screens.
- [ ] Nothing earned is ever taken away. There are no points or streaks.
- [ ] No external links and no way to leave the app from child screens.

## Install and offline

- [ ] Open the site online → Install app / Add to Home Screen → the icon appears.
- [ ] Airplane mode on → open from the icon → home, Words, Choices, Sentences, parent area all
      work.
- [ ] Fonts show correctly offline in every language (no boxes or tofu).

## Android app (APK)

- [ ] The APK installs on an Android 7+ phone ("Install anyway" if Play Protect asks).
- [ ] The launcher icon and the splash screen show the Chakra fan (no Capacitor logo).
- [ ] It opens and works with airplane mode on, from the very first launch.
- [ ] Nothing is hidden under the status bar or the gesture bar, in portrait and landscape.
- [ ] Words speak with the phone's voice (English, and every language with voice data installed).
      Audio & language check lists the phone's voices; missing ones are flagged.
- [ ] Record asks for the microphone once; the recording plays back. Take photo opens the
      camera; Choose photo opens the gallery.
- [ ] The phone's Back button does nothing on child screens. In the parent area it goes to the
      parent menu, then to his home screen.
- [ ] Speech stops when the app is sent to the background.
- [ ] A new version signed with the same key installs over the old one, and his photos,
      recordings, phrases and settings are still there.

## Child-proofing

- [ ] Pinch and double-tap do not zoom on child screens. Pull-down does not refresh.
- [ ] Long-press on pictures shows no menu or text selection.
- [ ] A quick tap on the top-right corner does nothing. Holding it 3 s shows the sum. A wrong
      answer shows a new sum. The right answer opens the parent area.
- [ ] Screen pinning (Android) / Guided Access (iPad) works with the app.

## Home

- [ ] Shows only the tiles chosen in Settings (default: Words, Choices, Sentences).
- [ ] Tiles are big (≥ 72 px) with a picture and a small label in the active language.

## Words

- [ ] Category tiles show only the categories chosen in Settings.
- [ ] One big picture at a time. Tapping it says the word, the picture moves gently (fan turns,
      wheel rolls) and a soft matching sound plays.
- [ ] The speaker button replays the word. Big arrows and swiping both change words.
- [ ] Letter link shows "F – fan" (or the first letter in the active script). It can be turned
      off in Settings.
- [ ] My favourites follows the chosen interest. "Add the next related word" adds words one at a
      time.
- [ ] A photo added for a word replaces the drawing (when "Use my photos" is on).

## Choices

- [ ] Two big pictures. The question is spoken ("Water or juice?").
- [ ] Either picture gives "I want …" and lights half a spoke on his wheel (once per round).
- [ ] With no tap for 5 s, the question is asked once more and both pictures glow softly. It never
      repeats again.
- [ ] Parent mode: "He said it!" lights a whole spoke and "He tried!" half of one. Both appear in
      the Activity log.
- [ ] Choice photos (his real cup) show for that pair.

## Sentences

- [ ] Listen: cards in the active language's order. The slow button speaks slowly, then at normal
      speed.
- [ ] Make a sentence: every path ends in a real sentence, which is read slowly then normally.
- [ ] Put in order: starts with only one card offered. Tapping a card that is not next only says
      the word. The level goes up slowly after successes and back down quietly.
- [ ] Changing the level in Settings changes the sentence length.
- [ ] A parent-made sentence (with voice and photo) appears only in the language it was made in.

## Write

- [ ] On a real phone: the voice asks clearly, after the chime. Is it loud enough? Is it too loud?
- [ ] Settings → Write → “Hear how loud it is” matches what he hears.
- [ ] Your own recording plays instead, followed by the word.
- [ ] Do nothing: it asks again twice, the wheel shows the way, then it stays quiet.
- [ ] Scribbling, resting a palm on the board, or writing backwards never causes a problem.
- [ ] After the first letter the wheel writes the rest, and the real thing appears and works.
- [ ] Try each language you use. The letter on the board is the right shape.

## Mela

- [ ] Five spokes → the “next” button becomes the new ride. He can ignore it and carry on.
- [ ] Build with the pieces and with the numbers. Speed 0 to 3 works. The ride is in his mela afterwards.
- [ ] Close the app during building, after the last piece: the ride is still there.
- [ ] On his phone: is it smooth after ten minutes? Does the phone get warm? If so, switch 3D off.

## Talker

- [ ] Tapping pictures adds them to the strip; tapping the strip says the whole message.
- [ ] Undo removes one word; Clear empties the strip.
- [ ] **A parent can build a 4-word message ("I want more fan") in under 10 seconds.**
- [ ] **Buttons are in the same places after closing and reopening the app.**
- [ ] Changing the grid from 3 × 3 to 4 × 4 to 5 × 5 only adds buttons; none changes row or
      column. With a "final size" set, buttons do not change size or screen position either.
- [ ] Word colours match the colour key (people yellow, actions green, describing blue, things
      orange, places purple, social pink).
- [ ] Every folder button has a picture; folder words appear; the board returns to main words
      after a choice (unless that setting is off).
- [ ] Quick buttons speak with one tap, show a banner, and do not change the strip.
- [ ] A phrase saved in Parent area → Talker appears on My phrases exactly as typed, with its
      meaning under it on the strip. Empty phrase places are not shown.
- [ ] No-speech mode: taps are silent; the strip tap speaks. Quick buttons still speak.
- [ ] Parent model mode: the empty strip shows "Model, don't demand"; taps are logged as the
      parent's.
- [ ] "Buttons without sound" in the parent Talker page lists anything that cannot speak.
- [ ] After "All done", the Talk button still opens the Talker.
- [ ] Switch scanning: rows then buttons are highlighted steadily (no flashing); Space/Enter or a
      tap chooses; the back button and parent corner still work by touch.
- [ ] On the real device, the parent page does not warn about buttons under 72 px for the chosen
      grid.

## Audio

- [ ] Your recording plays before the device voice.
- [ ] A language with no device voice shows the word highlighted (no silence without telling). The
      item then appears in Parent area → Audio & language check → Shown without sound.
- [ ] Missing voices are listed per language.
- [ ] Volume, mute and speaking speed work.
- [ ] Home-word audio: English screen, your Gujarati/Hindi recording plays for single words.

## Session

- [ ] With a 5-minute session, after time is up the current item finishes. Then "All done" shows
      a fan slowly winding down, with no back button.
- [ ] "Back to child screens" in the parent area starts a new session.

## Motion

- [ ] Settings → Reduce motion stops all animation (spokes still fill and chime).
- [ ] The device's "Remove animations" / "Reduce motion" setting is respected.

## Languages (repeat for each: hi, gu, mr, ta, bn, or)

- [ ] Every child-screen label is in that language only (no mixing), except items listed as
      missing.
- [ ] A native speaker has checked the items under "Needs a native speaker's check".

## Parent area

- [ ] Keyboard only: every control can be reached with Tab and used with Enter/Space.
- [ ] Recording asks for microphone permission only when Record is pressed. Photos ask for the
      camera only when Take photo is pressed. Choose photo opens the gallery.
- [ ] Storage page shows usage. A warning appears when space is low.
- [ ] "For parents" says plainly that Chakra is not a medical tool and recommends professional
      assessment.
- [ ] Delete all data asks for confirmation and removes photos, recordings and the log.

## Performance (throttled low-end phone)

- [ ] First open under ~3 s on a 4G connection. Activities open instantly once loaded.
- [ ] Animations stay smooth (no stutter) on a low-RAM phone.
