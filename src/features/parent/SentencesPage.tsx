/** Sentences set-up: level, recordings, and your own sentences with photos and voice. */
import { useState } from 'react';
import { languages, levelOf } from '../../content';
import type { Sentence } from '../../content/types';
import { newId } from '../../db/db';
import { allSentences, allWords, sentenceFor, useLibrary, wordLabel } from '../../state/library';
import { useSettings } from '../../state/settings';
import { PhotoControl, RecordControl } from './MediaControls';
import { tipsFor, TIP_DISCLAIMER } from './tips';

export function SentencesPage() {
  const settings = useSettings((s) => s.settings);
  const update = useSettings((s) => s.update);
  useLibrary((s) => s.version);
  const lang = settings.language;
  const custom = useLibrary((s) => s.customSentences);
  const list = allSentences()
    .filter((s) => !s.madeIn || s.madeIn === lang)
    .map((s) => ({ raw: s, r: sentenceFor(s, lang) }));
  const atLevel = list.filter(({ r }) => levelOf(r.cards) === settings.sentenceLevel);

  return (
    <>
      <div className="panel">
        <div className="field">
          <label htmlFor="lvl">Level he practises now</label>
          <select
            id="lvl"
            value={settings.sentenceLevel}
            onChange={(e) => update({ sentenceLevel: Number(e.target.value) as 2 | 3 | 4 })}
          >
            <option value={2}>2 words</option>
            <option value={3}>3 words</option>
            <option value={4}>4–5 words</option>
          </select>
          <span className="help">
            {atLevel.length} sentences at this level in{' '}
            {languages.find((l) => l.code === lang)?.name}. Move up only when this level feels easy
            for him.
          </span>
        </div>
      </div>

      <AddSentence />

      <h2>Sentences at this level</h2>
      {atLevel.map(({ raw, r }) => (
        <div key={raw.id} className="panel">
          <strong lang={r.lang}>{r.text}</strong>{' '}
          {r.fallback && <span className="badge warn">shows English</span>}
          {raw.review?.includes(lang) && <span className="badge warn">needs native check</span>}
          <div className="btn-row" style={{ marginTop: 6 }}>
            <RecordControl itemKey={`sentence:${raw.id}`} lang={lang} label={r.text} />
            {custom.some((c) => c.id === raw.id) && (
              <button
                type="button"
                className="btn danger"
                onClick={() => void useLibrary.getState().removeCustom(raw.id)}
              >
                Delete
              </button>
            )}
          </div>
        </div>
      ))}

      <section className="panel">
        <h2>Tips</h2>
        <ul>
          {tipsFor('sentences').map((t) => (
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

interface Draft {
  picture: string;
  text: string;
}

function AddSentence() {
  const lang = useSettings((s) => s.settings.language);
  const words = allWords();
  const [cards, setCards] = useState<Draft[]>([
    { picture: 'me', text: wordLabel('me', lang).text },
    { picture: 'want', text: wordLabel('want', lang).text },
  ]);
  const [saved, setSaved] = useState<string | null>(null);
  const setCard = (i: number, patch: Partial<Draft>) =>
    setCards((cs) => cs.map((c, k) => (k === i ? { ...c, ...patch } : c)));
  const move = (i: number, d: number) =>
    setCards((cs) => {
      const j = i + d;
      if (j < 0 || j >= cs.length) return cs;
      const next = [...cs];
      [next[i], next[j]] = [next[j]!, next[i]!];
      return next;
    });

  const save = async () => {
    const line = cards
      .map((c) => `${c.picture}: ${c.text.replace(/[|:]/g, ' ').trim()}`)
      .join(' | ');
    const s: Sentence = {
      id: newId('custom-sentence'),
      cards: { en: line, [lang]: line },
      madeIn: lang,
    };
    await useLibrary.getState().addCustom('sentence', s);
    setSaved(s.id);
  };

  return (
    <section className="panel" aria-labelledby="add-sentence">
      <h2 id="add-sentence">Make your own sentence</h2>
      <p className="help">
        Put the cards in the order you say them in {languages.find((l) => l.code === lang)?.name}.
        Each card has a picture and the words on it. You can also use this for his own phrases (like
        “go running”) – write them exactly as he says them.
      </p>
      {cards.map((c, i) => (
        <div key={i} className="btn-row" style={{ marginBottom: 8 }}>
          <span>{i + 1}.</span>
          <label className="visually-hidden" htmlFor={`pic-${i}`}>
            Picture for card {i + 1}
          </label>
          <select
            id={`pic-${i}`}
            value={c.picture}
            onChange={(e) =>
              setCard(i, { picture: e.target.value, text: wordLabel(e.target.value, lang).text })
            }
          >
            {words.map((w) => (
              <option key={w.id} value={w.id}>
                {w.text.en}
              </option>
            ))}
          </select>
          <label className="visually-hidden" htmlFor={`txt-${i}`}>
            Words on card {i + 1}
          </label>
          <input
            id={`txt-${i}`}
            type="text"
            value={c.text}
            lang={lang}
            onChange={(e) => setCard(i, { text: e.target.value })}
          />
          <button
            type="button"
            className="btn"
            onClick={() => move(i, -1)}
            aria-label={`Move card ${i + 1} earlier`}
          >
            ↑
          </button>
          <button
            type="button"
            className="btn"
            onClick={() => move(i, 1)}
            aria-label={`Move card ${i + 1} later`}
          >
            ↓
          </button>
          {cards.length > 2 && (
            <button
              type="button"
              className="btn"
              onClick={() => setCards((cs) => cs.filter((_, k) => k !== i))}
              aria-label={`Remove card ${i + 1}`}
            >
              ✕
            </button>
          )}
        </div>
      ))}
      <div className="btn-row">
        {cards.length < 5 && (
          <button
            type="button"
            className="btn"
            onClick={() =>
              setCards((cs) => [...cs, { picture: 'water', text: wordLabel('water', lang).text }])
            }
          >
            Add a card
          </button>
        )}
        <button
          type="button"
          className="btn primary"
          disabled={cards.some((c) => !c.text.trim())}
          onClick={save}
        >
          Save sentence
        </button>
      </div>
      {saved && (
        <div className="notice" style={{ marginTop: 12 }}>
          <p>Saved: {cards.map((c) => c.text).join(' ')}. Add your voice and a photo:</p>
          <RecordControl itemKey={`sentence:${saved}`} lang={lang} label="your sentence" />
          <PhotoControl itemKey={`sentence:${saved}`} label="your sentence" />
        </div>
      )}
    </section>
  );
}
