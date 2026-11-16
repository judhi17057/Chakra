/**
 * Talker set-up: how many buttons show, how the board behaves, your voice for the quick
 * buttons, and HIS OWN phrases exactly as he says them.
 */
import { useEffect, useState } from 'react';
import { hasVoice, onVoicesChanged } from '../../audio/tts';
import { coreBoard, languages, phraseStarters, quickPhrases, resolveText } from '../../content';
import type { Lang, Phrase } from '../../content/types';
import { newId } from '../../db/db';
import { allWords, getWord, hasRecording, useLibrary, wordLabel } from '../../state/library';
import { useSettings, type Settings } from '../../state/settings';
import {
  estimateButtonSize,
  isRevealed,
  layoutSize,
  MASTER_COLS,
  MASTER_ROWS,
  MIN_COLS,
  MIN_ROWS,
  MIN_TOUCH,
  revealedCount,
} from '../talker/board';
import { PhotoControl, RecordControl } from './MediaControls';
import { TYPE_NAMES } from './strings';
import { TIP_DISCLAIMER } from './tips';

const range = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, i) => a + i);

export function TalkerPage() {
  const s = useSettings((st) => st.settings);
  const update = useSettings((st) => st.update);
  const set = <K extends keyof Settings>(k: K, v: Settings[K]) =>
    update({ [k]: v } as Partial<Settings>);
  const layout = layoutSize(s.talkerRows, s.talkerCols, s.talkerFinalRows, s.talkerFinalCols);
  const size = estimateButtonSize(window.innerWidth, window.innerHeight, layout.rows, layout.cols);
  const tooSmall = size.width < MIN_TOUCH || size.height < MIN_TOUCH;

  return (
    <>
      <p>
        The Talker gives him a voice for things he cannot say yet. Using pictures to talk supports
        speech – it does not replace it. Turn on the <strong>Talk</strong> tile in Settings → Home
        screen tiles.
      </p>
      <p className="notice">
        <strong>Model, don’t demand.</strong> Tap the pictures yourself while you talk to him (“
        <em>want</em> … <em>more</em> … water”), without asking him to copy. Children learn the
        board by seeing it used, just as they learn speech by hearing it.
      </p>

      <section className="panel" aria-labelledby="t-size">
        <h2 id="t-size">How many buttons he sees</h2>
        <p className="help">
          Every word has <strong>one fixed place</strong> on the board. A bigger grid only{' '}
          <em>reveals</em> more places – nothing ever moves, so his fingers can remember where words
          are. Start small and reveal more when he is ready.
        </p>
        <div className="btn-row">
          <div className="field">
            <label htmlFor="t-rows">Rows showing</label>
            <select
              id="t-rows"
              value={s.talkerRows}
              onChange={(e) => set('talkerRows', Number(e.target.value))}
              data-testid="talker-rows"
            >
              {range(MIN_ROWS, MASTER_ROWS).map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label htmlFor="t-cols">Columns showing</label>
            <select
              id="t-cols"
              value={s.talkerCols}
              onChange={(e) => set('talkerCols', Number(e.target.value))}
              data-testid="talker-cols"
            >
              {range(MIN_COLS, MASTER_COLS).map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>
          </div>
        </div>
        <p>
          Showing <strong>{revealedCount(s.talkerRows, s.talkerCols)}</strong> places on every page.
          On this screen each button is about {size.width} × {size.height} px.
        </p>
        {tooSmall && (
          <p className="notice" role="alert">
            These buttons are smaller than the {MIN_TOUCH} px we recommend for small fingers on this
            screen. Choose fewer rows or columns, or use a tablet for a bigger board.
          </p>
        )}

        <h3>Main words board</h3>
        <p className="help">
          Highlighted words are showing now. Grey ones are waiting in their places.
        </p>
        <div style={{ overflowX: 'auto' }}>
          <div
            className="board-map"
            role="group"
            aria-label="Main words board"
            style={{ gridTemplateColumns: `repeat(${MASTER_COLS}, minmax(52px, 1fr))` }}
          >
            {coreBoard.flatMap((line, row) =>
              line.map((id, col) => {
                const shown = !!id && isRevealed({ row, col }, s.talkerRows, s.talkerCols);
                return (
                  <span key={`${row}-${col}`} className={shown ? 'shown' : undefined}>
                    {id ? (getWord(id)?.text.en ?? id) : '·'}
                    {id && !shown && <span className="visually-hidden"> (hidden for now)</span>}
                  </span>
                );
              }),
            )}
          </div>
        </div>

        <h3>Optional: plan the final size now</h3>
        <p className="help">
          If you already know the size you are heading for (for example 5 × 6 on a tablet), choose
          it here. The board is then drawn at that size from today, with the hidden places left
          empty – so even the size of each button never changes as you reveal more.
        </p>
        <div className="btn-row">
          <div className="field">
            <label htmlFor="t-frows">Final rows</label>
            <select
              id="t-frows"
              value={s.talkerFinalRows}
              onChange={(e) => set('talkerFinalRows', Number(e.target.value))}
            >
              <option value={0}>Same as showing</option>
              {range(MIN_ROWS, MASTER_ROWS).map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label htmlFor="t-fcols">Final columns</label>
            <select
              id="t-fcols"
              value={s.talkerFinalCols}
              onChange={(e) => set('talkerFinalCols', Number(e.target.value))}
            >
              <option value={0}>Same as showing</option>
              {range(MIN_COLS, MASTER_COLS).map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>
          </div>
        </div>
      </section>

      <section className="panel" aria-labelledby="t-modes">
        <h2 id="t-modes">How the board behaves</h2>
        <Check
          label="Say each word when it is tapped"
          help="Turn this off for “no-speech mode”: the board stays quiet and only speaks when the strip at the top is tapped. Helpful if every sound is too much. Quick buttons always speak."
          checked={s.talkerSpeakOnTap}
          onChange={(v) => set('talkerSpeakOnTap', v)}
          testId="talker-speak"
        />
        <Check
          label="Parent model mode"
          help="Turn on while YOU are tapping to show him how the board works. Your taps are logged as yours (not his), and the empty strip reminds you: “Model, don’t demand”."
          checked={s.talkerModelMode}
          onChange={(v) => set('talkerModelMode', v)}
          testId="talker-model"
        />
        <Check
          label="Go back to the main words after choosing from a folder"
          help="Makes sentences quicker to build: I → want → (folder) water → back to main words."
          checked={s.talkerAutoHome}
          onChange={(v) => set('talkerAutoHome', v)}
        />
        <Check
          label="Switch scanning"
          help="For children who cannot point. Rows, then buttons, are highlighted in turn; one tap anywhere, or a Bluetooth switch (Space or Enter), chooses. The back button and the parent corner still work by touch."
          checked={s.talkerScan}
          onChange={(v) => set('talkerScan', v)}
          testId="talker-scan"
        />
        {s.talkerScan && (
          <div className="field">
            <label htmlFor="t-scan">
              Time on each highlight: {s.talkerScanSeconds.toFixed(1)} seconds
            </label>
            <input
              id="t-scan"
              type="range"
              min={0.8}
              max={4}
              step={0.1}
              value={s.talkerScanSeconds}
              onChange={(e) => set('talkerScanSeconds', Number(e.target.value))}
            />
          </div>
        )}
        <h3>Colour key</h3>
        <div className="colour-key">
          {Object.entries(TYPE_NAMES).map(([k, v]) => (
            <span
              key={k}
              style={{ background: `var(--type-${k})`, borderColor: `var(--type-${k}-line)` }}
            >
              {v}
            </span>
          ))}
        </div>
      </section>

      <QuickSection />
      <PhrasesSection />
      <AudioFlags />

      <p className="muted">{TIP_DISCLAIMER}</p>
    </>
  );
}

function Check({
  label,
  help,
  checked,
  onChange,
  testId,
}: {
  label: string;
  help: string;
  checked: boolean;
  onChange: (v: boolean) => void;
  testId?: string;
}) {
  return (
    <div className="field">
      <label className="check">
        <input
          type="checkbox"
          checked={checked}
          onChange={(e) => onChange(e.target.checked)}
          data-testid={testId}
        />
        <span>{label}</span>
      </label>
      <span className="help">{help}</span>
    </div>
  );
}

function QuickSection() {
  const lang = useSettings((st) => st.settings.language);
  useLibrary((l) => l.version);
  return (
    <section className="panel" aria-labelledby="t-quick">
      <h2 id="t-quick">Quick buttons</h2>
      <p className="help">
        Always on the board. One tap says the whole phrase straight away, so he can ask for a break
        or say something is too loud. Record them in your voice (
        {languages.find((l) => l.code === lang)?.name}).
      </p>
      {quickPhrases.map((q) => {
        const r = resolveText(q.text, lang);
        return (
          <div key={q.id} className="word-row" style={{ gridTemplateColumns: '1fr' }}>
            <div>
              <strong lang={r.lang}>{r.text}</strong>{' '}
              {q.review?.includes(lang) && <span className="badge warn">needs native check</span>}
              <div className="btn-row" style={{ marginTop: 6 }}>
                <RecordControl itemKey={`quick:${q.id}`} lang={r.lang} label={r.text} />
              </div>
            </div>
          </div>
        );
      })}
    </section>
  );
}

function PhrasesSection() {
  const phrases = useLibrary((l) => l.phrases);
  // Extra places the parent opened with "Add another phrase" (beyond the 15 starters).
  const [opened, setOpened] = useState<number[]>([]);
  const taken = new Set(phrases.map((p) => p.slot));
  const extraSlots = [
    ...new Set([
      ...phrases.filter((p) => p.slot >= phraseStarters.length).map((p) => p.slot),
      ...opened,
    ]),
  ].sort((a, b) => a - b);
  const addPlace = () => {
    for (let n = phraseStarters.length; n < MASTER_ROWS * MASTER_COLS; n++) {
      if (!taken.has(n) && !opened.includes(n)) {
        setOpened((o) => [...o, n]);
        return;
      }
    }
  };
  return (
    <section className="panel" aria-labelledby="t-phrases">
      <h2 id="t-phrases">My Phrases – his own words</h2>
      <p>
        Many autistic children learn language in whole chunks: lines they have heard and repeat
        (sometimes called echolalia, scripts or gestalt language). These phrases are real
        communication. Write each one <strong>exactly as he says it</strong> – never corrected – and
        what it <strong>means to him</strong>. It becomes a button he can use, and other people can
        read the meaning.
      </p>
      <p className="help">
        Each phrase keeps its own place on the board. Empty places are not shown to him. Record
        every phrase in your voice: the device voice often cannot say his words properly.
      </p>
      {phraseStarters.map((st) => (
        <PhraseSlot
          key={st.slot}
          slot={st.slot}
          hint={st.hint}
          defaultPicture={st.picture}
          phrase={phrases.find((p) => p.slot === st.slot)}
        />
      ))}
      {extraSlots.map((slot) => (
        <PhraseSlot
          key={slot}
          slot={slot}
          hint="Another phrase of his"
          defaultPicture="phrase"
          phrase={phrases.find((p) => p.slot === slot)}
        />
      ))}
      <button type="button" className="btn" onClick={addPlace}>
        Add another phrase
      </button>
    </section>
  );
}

function PhraseSlot({
  slot,
  hint,
  defaultPicture,
  phrase,
}: {
  slot: number;
  hint: string;
  defaultPicture: string;
  phrase: Phrase | undefined;
}) {
  const [text, setText] = useState(phrase?.text ?? '');
  const [meaning, setMeaning] = useState(phrase?.meaning ?? '');
  const [picture, setPicture] = useState(phrase?.picture ?? defaultPicture);
  const [note, setNote] = useState('');
  const words = allWords();
  const dirty =
    text !== (phrase?.text ?? '') ||
    meaning !== (phrase?.meaning ?? '') ||
    picture !== (phrase?.picture ?? defaultPicture);

  const save = async () => {
    const p: Phrase = {
      id: phrase?.id ?? newId('phrase'),
      slot,
      text: text.trim(),
      meaning: meaning.trim(),
      picture,
    };
    await useLibrary.getState().addCustom('phrase', p);
    setNote('Saved.');
  };

  return (
    <div className="panel" data-testid={`phrase-slot-${slot}`}>
      <p className="muted" style={{ margin: 0 }}>
        {slot + 1}. {hint}
      </p>
      <div className="field">
        <label htmlFor={`ph-text-${slot}`}>Exactly as he says it</label>
        <input
          id={`ph-text-${slot}`}
          type="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="e.g. go running"
        />
      </div>
      <div className="field">
        <label htmlFor={`ph-mean-${slot}`}>What it means to him</label>
        <input
          id={`ph-mean-${slot}`}
          type="text"
          value={meaning}
          onChange={(e) => setMeaning(e.target.value)}
          placeholder="e.g. I want to go outside"
        />
      </div>
      <div className="field">
        <label htmlFor={`ph-pic-${slot}`}>Picture</label>
        <select id={`ph-pic-${slot}`} value={picture} onChange={(e) => setPicture(e.target.value)}>
          <option value="phrase">Speech bubble</option>
          {words.map((w) => (
            <option key={w.id} value={w.id}>
              {w.text.en}
            </option>
          ))}
        </select>
      </div>
      <div className="btn-row">
        <button
          type="button"
          className="btn primary"
          disabled={!text.trim() || !dirty}
          onClick={save}
        >
          Save phrase
        </button>
        {phrase && (
          <button
            type="button"
            className="btn danger"
            onClick={async () => {
              await useLibrary.getState().removeCustom(phrase.id);
              setText('');
              setMeaning('');
              setNote('Removed.');
            }}
          >
            Remove
          </button>
        )}
        <span aria-live="polite" className="muted">
          {note}
        </span>
      </div>
      {phrase && (
        <div className="btn-row" style={{ marginTop: 8 }}>
          <RecordControl itemKey={`phrase:${phrase.id}`} lang="*" label={phrase.text} />
          <PhotoControl itemKey={`phrase:${phrase.id}`} label={phrase.text} />
        </div>
      )}
    </div>
  );
}

/** Every button should have sound: your recording or a device voice. This lists the ones that do not. */
function AudioFlags() {
  const lang = useSettings((st) => st.settings.language);
  const phrases = useLibrary((l) => l.phrases);
  useLibrary((l) => l.version);
  const [, refresh] = useState(0);
  useEffect(() => {
    const off = onVoicesChanged(() => refresh((n) => n + 1));
    return () => {
      off();
    };
  }, []);
  const voice = hasVoice(lang);
  const langName = languages.find((l) => l.code === lang)?.name ?? lang;
  const silentWords = voice
    ? []
    : allWords().filter((w) => !hasRecording(`word:${w.id}`, wordLabel(w.id, lang).lang as Lang));
  const silentQuick = voice ? [] : quickPhrases.filter((q) => !hasRecording(`quick:${q.id}`, lang));
  const unrecordedPhrases = phrases.filter(
    (p) => p.text.trim() && !hasRecording(`phrase:${p.id}`, lang),
  );
  const nothing = !silentWords.length && !silentQuick.length && !unrecordedPhrases.length;

  return (
    <section className="panel" aria-labelledby="t-audio">
      <h2 id="t-audio">Buttons without sound</h2>
      {voice ? (
        <p>
          This device has a voice for {langName}, so every word and quick button can speak. Your own
          recordings always play first.
        </p>
      ) : (
        <p className="notice">
          This device has <strong>no voice for {langName}</strong>. Buttons you have not recorded
          will only show their word. Record them on the Words page, or install a voice (see Audio
          &amp; language check).
        </p>
      )}
      {nothing && <p data-testid="talker-flags-none">All buttons have sound.</p>}
      {silentQuick.length > 0 && (
        <p>
          <span className="badge warn">no sound</span> Quick buttons:{' '}
          {silentQuick.map((q) => q.text.en).join(', ')}
        </p>
      )}
      {silentWords.length > 0 && (
        <details>
          <summary>
            <span className="badge warn">no sound</span> {silentWords.length} word buttons
          </summary>
          <p>{silentWords.map((w) => w.text.en).join(', ')}</p>
        </details>
      )}
      {unrecordedPhrases.length > 0 && (
        <p data-testid="talker-flags-phrases">
          <span className="badge warn">{voice ? 'device voice only' : 'no sound'}</span> His phrases
          not recorded yet: {unrecordedPhrases.map((p) => `“${p.text}”`).join(', ')}
        </p>
      )}
    </section>
  );
}
