/** "For parents" and "Privacy" pages – plain language, no medical claims. */
import { TYPE_NAMES } from './strings';
import { tips, TIP_DISCLAIMER } from './tips';

const TYPE_VARS: Record<string, string> = {
  person: 'person',
  action: 'action',
  describe: 'describe',
  thing: 'thing',
  place: 'place',
  social: 'social',
};

export function ForParentsPage() {
  return (
    <>
      <section className="panel" aria-labelledby="fp-what">
        <h2 id="fp-what">What Chakra is</h2>
        <p>
          Chakra is a calm home-practice and communication support tool, built around a child’s own
          interests (fans, wheels, washing machines…). It offers pictures, words, choices and
          sentences in a gentle, positive way. There is no “wrong” anywhere, nothing is ever taken
          away, and it works fully offline.
        </p>
        <h3>What Chakra is not</h3>
        <p>
          <strong>
            Chakra is not a medical, diagnostic or therapy tool. It does not replace a speech
            therapist, occupational therapist, special educator or developmental paediatrician.
          </strong>{' '}
          It makes no claims to treat, cure or diagnose anything.
        </p>
        <p className="notice">
          Please get an assessment from a developmental paediatrician, a speech-language therapist
          and an occupational therapist, and ask them which goals and which language to focus on at
          home. Show them this app and the activity log if it helps.
        </p>
      </section>

      <section className="panel" aria-labelledby="fp-tips">
        <h2 id="fp-tips">Coaching tips</h2>
        <ul>
          {tips.map((t) => (
            <li key={t.id}>
              <strong>{t.title}.</strong> {t.body}
            </li>
          ))}
        </ul>
        <p className="muted">{TIP_DISCLAIMER}</p>
      </section>

      <section className="panel" aria-labelledby="fp-colours">
        <h2 id="fp-colours">Colour key for word cards</h2>
        <p>
          Every kind of word has the same colour everywhere in the app, so he can find words by
          colour.
        </p>
        <div className="colour-key">
          {Object.entries(TYPE_NAMES).map(([k, v]) => (
            <span
              key={k}
              style={{
                background: `var(--type-${TYPE_VARS[k]})`,
                borderColor: `var(--type-${TYPE_VARS[k]}-line)`,
              }}
            >
              {v}
            </span>
          ))}
        </div>
      </section>

      <section className="panel" aria-labelledby="fp-how">
        <h2 id="fp-how">How it works</h2>
        <ul>
          <li>
            <strong>Sound:</strong> your recording plays first; if there is none, the device voice
            for the language; if there is none, the word is shown clearly on screen (and listed for
            you under Audio &amp; language check).
          </li>
          <li>
            <strong>Errorless learning:</strong> games start with only the right choice, add a
            clearly different second choice, and get harder only when he succeeds on his own several
            times in a row. They quietly get easier again when he needs help.
          </li>
          <li>
            <strong>Gentle help:</strong> after a quiet wait (5 seconds unless you change it) the
            app shows the answer once. It never nags.
          </li>
          <li>
            <strong>Rewards:</strong> tied to his favourite – the fan spins up, the wheel rolls
            across, the washing machine runs a cycle. No points, streaks or anything to lose.
          </li>
          <li>
            <strong>The Talker</strong> is his picture voice. Every word keeps one fixed place; a
            bigger grid only reveals more. It never corrects or re-orders what he says, his own
            phrases are kept exactly as he says them, and the session timer never closes it. Using
            pictures to talk supports speech – it does not replace it.
          </li>
          <li>
            <strong>The parent area</strong> is opened by holding the top-right corner for 3 seconds
            and answering a sum.
          </li>
        </ul>
      </section>

      <section className="panel" aria-labelledby="fp-lock">
        <h2 id="fp-lock">Keep him inside the app</h2>
        <ul>
          <li>
            <strong>Android:</strong> Settings → Security → App pinning (or “Screen pinning”) → turn
            on. Open Chakra, open Recent apps, tap the Chakra icon → Pin. To unpin, hold Back and
            Overview together.
          </li>
          <li>
            <strong>iPad / iPhone:</strong> Settings → Accessibility → Guided Access → turn on. Open
            Chakra and triple-click the side or Home button.
          </li>
        </ul>
      </section>
    </>
  );
}

export function PrivacyPage() {
  return (
    <section className="panel">
      <h2>Your data stays on this device</h2>
      <ul>
        <li>No accounts, no ads, no analytics, no trackers.</li>
        <li>After it is installed, Chakra makes no network calls. It works in airplane mode.</li>
        <li>
          Photos, recordings, custom words and the activity log are stored only in this browser on
          this device.
        </li>
        <li>
          The camera and microphone are used only when you press “Take photo” or “Record”, and only
          after you allow it.
        </li>
        <li>
          Nothing is ever uploaded. Clearing the browser’s data for this site, or “Delete all data”
          in Settings, removes everything.
        </li>
        <li>
          Speech uses the device’s text-to-speech voices. On-device voices work offline. A few
          voices marked “may need internet” (on the Audio check page) are provided by the browser or
          phone maker and may send the word to their service when online – record your own voice to
          avoid this.
        </li>
      </ul>
    </section>
  );
}
