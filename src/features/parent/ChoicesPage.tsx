/** Choices set-up: pairs built from his real things, with your photos and voice. */
import { useState } from 'react';
import type { ChoicePair } from '../../content/types';
import { newId } from '../../db/db';
import { Picture } from '../../components/Picture';
import { uiFor } from '../../content';
import { allChoices, allWords, useLibrary, wordLabel } from '../../state/library';
import { useSettings } from '../../state/settings';
import { questionText } from '../choices/ChoicesScreen';
import { PhotoControl, RecordControl } from './MediaControls';
import { tipsFor, TIP_DISCLAIMER } from './tips';

export function ChoicesPage() {
  const settings = useSettings((s) => s.settings);
  const update = useSettings((s) => s.update);
  useLibrary((s) => s.version);
  const custom = useLibrary((s) => s.customChoices);
  const lang = settings.language;
  const ui = uiFor(lang);
  const pairs = allChoices();

  return (
    <>
      <p>
        He sees two big pictures and hears “
        {questionText(pairs[0] ?? { id: '', a: 'water', b: 'juice' }, lang, ui.or)}”. Whatever he
        taps is right: the app says “I want …” and gives a small reward.
      </p>
      <div className="panel">
        <label className="check">
          <input
            type="checkbox"
            checked={settings.choicesParentMode}
            onChange={(e) => update({ choicesParentMode: e.target.checked })}
          />
          <span>
            <strong>Parent mode</strong> – show “He said it!” (bigger reward) and “He tried!” (for
            attempts like “wa”) buttons.
          </span>
        </label>
      </div>

      <h2>Pairs</h2>
      {pairs.map((p) => (
        <PairRow key={p.id} pair={p} isCustom={custom.some((c) => c.id === p.id)} />
      ))}

      <AddPair />

      <section className="panel">
        <h2>Tips</h2>
        <ul>
          {tipsFor('choices').map((t) => (
            <li key={t.id}>
              <strong>{t.title}.</strong> {t.body}
            </li>
          ))}
        </ul>
        <p className="muted">{TIP_DISCLAIMER}</p>
      </section>
    </>
  );
}

function PairRow({ pair, isCustom }: { pair: ChoicePair; isCustom: boolean }) {
  const lang = useSettings((s) => s.settings.language);
  const ui = uiFor(lang);
  const q = questionText(pair, lang, ui.or);
  return (
    <div className="panel">
      <div className="btn-row">
        {[pair.a, pair.b].map((id) => (
          <span
            key={id}
            className="thumb"
            style={{ width: 64, height: 64, display: 'inline-block' }}
            aria-hidden="true"
          >
            <Picture wordId={id} photoKey={`choice-photo:${pair.id}:${id}`} />
          </span>
        ))}
        <strong lang={lang}>{q}</strong>
      </div>
      <p className="muted">Record the question in your voice:</p>
      <RecordControl itemKey={`choice:${pair.id}`} lang={lang} label={q} />
      <p className="muted">Photos of his real things for this pair (for example his own cup):</p>
      {[pair.a, pair.b].map((id) => (
        <div key={id} className="btn-row">
          <span>{wordLabel(id, lang).text}:</span>
          <PhotoControl
            itemKey={`choice-photo:${pair.id}:${id}`}
            label={wordLabel(id, lang).text}
          />
        </div>
      ))}
      {isCustom && (
        <button
          type="button"
          className="btn danger"
          onClick={() => void useLibrary.getState().removeCustom(pair.id)}
        >
          Delete this pair
        </button>
      )}
    </div>
  );
}

function AddPair() {
  const words = allWords();
  const [a, setA] = useState('water');
  const [b, setB] = useState('milk');
  return (
    <section className="panel" aria-labelledby="add-pair">
      <h2 id="add-pair">Add a pair</h2>
      <div className="btn-row">
        <div className="field">
          <label htmlFor="pa">First picture</label>
          <select id="pa" value={a} onChange={(e) => setA(e.target.value)}>
            {words.map((w) => (
              <option key={w.id} value={w.id}>
                {w.text.en}
              </option>
            ))}
          </select>
        </div>
        <div className="field">
          <label htmlFor="pb">Second picture</label>
          <select id="pb" value={b} onChange={(e) => setB(e.target.value)}>
            {words.map((w) => (
              <option key={w.id} value={w.id}>
                {w.text.en}
              </option>
            ))}
          </select>
        </div>
      </div>
      <p className="help">
        Errorless tip: make the two clearly different at first (water and a ball), then closer
        (water and milk).
      </p>
      <button
        type="button"
        className="btn primary"
        disabled={a === b}
        onClick={() =>
          void useLibrary.getState().addCustom('choice', { id: newId('custom-choice'), a, b })
        }
      >
        Add pair
      </button>
    </section>
  );
}
