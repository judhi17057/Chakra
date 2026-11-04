/**
 * Words, photos and voice: record your own voice for any word, add a photo of the real
 * thing, rename family words ("Dadi" → "Ba"), star words into My favourites, add new words.
 */
import { useMemo, useState } from 'react';
import { languages, resolveText } from '../../content';
import type { CategoryId, Lang, Word, WordType } from '../../content/types';
import { newId } from '../../db/db';
import { Picture } from '../../components/Picture';
import { allWords, hasLink, photoFor, useLibrary, wordLabel } from '../../state/library';
import { ALL_CATEGORIES, useSettings } from '../../state/settings';
import { uiFor } from '../../content';
import { PhotoControl, RecordControl } from './MediaControls';
import { TYPE_NAMES } from './strings';
import { tipsFor, TIP_DISCLAIMER } from './tips';

type Cat = Exclude<CategoryId, 'favourites'>;
const CATS = ALL_CATEGORIES.filter((c): c is Cat => c !== 'favourites');

export function WordsPage() {
  const settings = useSettings((s) => s.settings);
  const update = useSettings((s) => s.update);
  const version = useLibrary((s) => s.version);
  const [lang, setLang] = useState<Lang>(
    settings.homeWordAudio && settings.language === 'en'
      ? settings.homeLanguage
      : settings.language,
  );
  const [cat, setCat] = useState<Cat | 'all' | 'family'>('all');
  const [q, setQ] = useState('');
  const en = uiFor('en');

  const list = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return allWords().filter((w) => {
      if (cat === 'family' && !w.editable) return false;
      if (cat !== 'all' && cat !== 'family' && w.category !== cat) return false;
      if (!needle) return true;
      return (
        Object.values(w.text).some((t) => t?.toLowerCase().includes(needle)) ||
        w.id.includes(needle)
      );
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cat, q, version]);

  const recorded = allWords().filter((w) => hasLink(`word:${w.id}`, lang, 'audio')).length;

  return (
    <>
      <p>
        Your voice is the best voice. Recordings play first, before the device voice. You have
        recorded{' '}
        <strong>
          {recorded} of {allWords().length}
        </strong>{' '}
        words in {languages.find((l) => l.code === lang)?.name}.
      </p>
      <div className="panel">
        <div className="field">
          <label htmlFor="rec-lang">Record and rename in</label>
          <select id="rec-lang" value={lang} onChange={(e) => setLang(e.target.value as Lang)}>
            {languages.map((l) => (
              <option key={l.code} value={l.code}>
                {l.name}
                {l.code === settings.language ? ' (on his screens now)' : ''}
                {settings.homeWordAudio && l.code === settings.homeLanguage
                  ? ' (home-word audio)'
                  : ''}
              </option>
            ))}
          </select>
        </div>
        <div className="btn-row">
          <div className="field">
            <label htmlFor="cat">Show</label>
            <select
              id="cat"
              value={cat}
              onChange={(e) => setCat(e.target.value as Cat | 'all' | 'family')}
            >
              <option value="all">All words</option>
              <option value="family">Family words (rename these)</option>
              {CATS.map((c) => (
                <option key={c} value={c}>
                  {en.categories[c]}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label htmlFor="search">Search</label>
            <input
              id="search"
              type="text"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="e.g. fan"
            />
          </div>
        </div>
      </div>

      <div role="list" aria-label="Words">
        {list.map((w) => (
          <WordRow
            key={w.id}
            w={w}
            lang={lang}
            starred={settings.starred.includes(w.id)}
            onStar={(on) =>
              update({
                starred: on
                  ? [...settings.starred, w.id]
                  : settings.starred.filter((x) => x !== w.id),
              })
            }
          />
        ))}
      </div>

      <AddWord lang={lang} />

      <section className="panel">
        <h2>Tips</h2>
        <ul>
          {tipsFor('words').map((t) => (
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

function WordRow({
  w,
  lang,
  starred,
  onStar,
}: {
  w: Word;
  lang: Lang;
  starred: boolean;
  onStar: (on: boolean) => void;
}) {
  const label = wordLabel(w.id, lang);
  const [editing, setEditing] = useState(false);
  const [text, setText] = useState(label.text);
  const hasPhoto = !!photoFor(`word:${w.id}`);
  const isCustom = w.id.startsWith('custom');
  return (
    <div className="word-row" role="listitem">
      <span className="thumb" aria-hidden="true">
        <Picture wordId={w.id} />
      </span>
      <div>
        <strong lang={label.lang}>{label.text}</strong>{' '}
        {lang !== 'en' && <span className="muted">({resolveText(w.text, 'en').text})</span>}{' '}
        {label.fallback && <span className="badge warn">no {lang} text yet – shows English</span>}
        {w.review?.includes(lang) && <span className="badge warn">needs native check</span>}
        {w.editable && <span className="badge">family word</span>}
        {hasPhoto && <span className="badge ok">photo</span>}
        {hasLink(`word:${w.id}`, lang, 'audio') && <span className="badge ok">your voice</span>}
        <div className="btn-row" style={{ marginTop: 6 }}>
          <RecordControl itemKey={`word:${w.id}`} lang={lang} label={label.text} />
          <PhotoControl itemKey={`word:${w.id}`} label={label.text} />
        </div>
        {editing && (
          <div className="btn-row" style={{ marginTop: 6 }}>
            <label className="visually-hidden" htmlFor={`rename-${w.id}`}>
              New name
            </label>
            <input
              id={`rename-${w.id}`}
              type="text"
              value={text}
              onChange={(e) => setText(e.target.value)}
              lang={lang}
            />
            <button
              type="button"
              className="btn primary"
              onClick={async () => {
                await useLibrary
                  .getState()
                  .rename(w.id, lang, text === resolveText(w.text, lang).text ? '' : text);
                setEditing(false);
              }}
            >
              Save name
            </button>
            <button
              type="button"
              className="btn"
              onClick={async () => {
                await useLibrary.getState().rename(w.id, lang, '');
                setText(resolveText(w.text, lang).text);
                setEditing(false);
              }}
            >
              Use original
            </button>
          </div>
        )}
      </div>
      <div className="btn-row" style={{ flexDirection: 'column', alignItems: 'stretch' }}>
        <button
          type="button"
          className="btn"
          onClick={() => setEditing((e) => !e)}
          aria-label={`Rename: ${label.text}`}
        >
          Rename
        </button>
        <button
          type="button"
          className="btn"
          aria-pressed={starred}
          onClick={() => onStar(!starred)}
          aria-label={`${starred ? '★ Favourite' : '☆ Favourite'}: ${label.text}`}
        >
          {starred ? '★ Favourite' : '☆ Favourite'}
        </button>
        {isCustom && (
          <button
            type="button"
            className="btn danger"
            onClick={() => void useLibrary.getState().removeCustom(w.id)}
          >
            Delete word
          </button>
        )}
      </div>
    </div>
  );
}

function AddWord({ lang }: { lang: Lang }) {
  const [text, setText] = useState('');
  const [english, setEnglish] = useState('');
  const [category, setCategory] = useState<Cat>('home');
  const [type, setType] = useState<WordType>('thing');
  const [saved, setSaved] = useState('');
  const en = uiFor('en');
  return (
    <section className="panel" aria-labelledby="add-word">
      <h2 id="add-word">Add a new word</h2>
      <p className="help">
        Add his own things – his blue cup, the neighbour’s dog. After saving, find it in the list to
        add a photo and your voice.
      </p>
      <div className="field">
        <label htmlFor="nw-text">Word in {languages.find((l) => l.code === lang)?.name}</label>
        <input
          id="nw-text"
          type="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          lang={lang}
        />
      </div>
      {lang !== 'en' && (
        <div className="field">
          <label htmlFor="nw-en">Word in English (optional)</label>
          <input
            id="nw-en"
            type="text"
            value={english}
            onChange={(e) => setEnglish(e.target.value)}
          />
        </div>
      )}
      <div className="btn-row">
        <div className="field">
          <label htmlFor="nw-cat">Category</label>
          <select id="nw-cat" value={category} onChange={(e) => setCategory(e.target.value as Cat)}>
            {CATS.map((c) => (
              <option key={c} value={c}>
                {en.categories[c]}
              </option>
            ))}
          </select>
        </div>
        <div className="field">
          <label htmlFor="nw-type">Kind of word (sets its colour)</label>
          <select id="nw-type" value={type} onChange={(e) => setType(e.target.value as WordType)}>
            {Object.entries(TYPE_NAMES).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>
        </div>
      </div>
      <div className="btn-row">
        <button
          type="button"
          className="btn primary"
          disabled={!text.trim()}
          onClick={async () => {
            const word: Word = {
              id: newId('custom'),
              category,
              type,
              text: { en: (lang === 'en' ? text : english || text).trim(), [lang]: text.trim() },
            };
            await useLibrary.getState().addCustom('word', word);
            setSaved(`Saved “${text.trim()}”.`);
            setText('');
            setEnglish('');
          }}
        >
          Save word
        </button>
        <span aria-live="polite">{saved}</span>
      </div>
    </section>
  );
}
