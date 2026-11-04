/** Settings for the active child. Changes save automatically on this device. */
import { interests, languages, uiFor } from '../../content';
import type { CategoryId, Lang, TileId } from '../../content/types';
import { resetProfileData } from '../../db/db';
import { allWords, getWord, useLibrary } from '../../state/library';
import {
  ALL_CATEGORIES,
  ALL_TILES,
  AVAILABLE_TILES,
  DEFAULT_SETTINGS,
  useSettings,
  type Settings,
} from '../../state/settings';
import { tipsFor, TIP_DISCLAIMER } from './tips';

function Toggle({
  label,
  help,
  checked,
  onChange,
}: {
  label: string;
  help?: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <div className="field">
      <label className="check">
        <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} />
        <span>{label}</span>
      </label>
      {help && <span className="help">{help}</span>}
    </div>
  );
}

export function SettingsPage() {
  const s = useSettings((st) => st.settings);
  const profile = useSettings((st) => st.profile);
  const update = useSettings((st) => st.update);
  const updateProfile = useSettings((st) => st.updateProfile);
  const set = <K extends keyof Settings>(k: K, v: Settings[K]) =>
    update({ [k]: v } as Partial<Settings>);
  const en = uiFor('en');

  const toggleIn = <T,>(list: T[], item: T, on: boolean, order: T[]) => {
    const next = on ? [...new Set([...list, item])] : list.filter((x) => x !== item);
    return order.filter((x) => next.includes(x));
  };

  return (
    <>
      <section className="panel" aria-labelledby="s-child">
        <h2 id="s-child">Child</h2>
        <div className="field">
          <label htmlFor="child-name">Child’s name (used later for tracing his name)</label>
          <input
            id="child-name"
            type="text"
            value={profile?.name ?? ''}
            onChange={(e) => void updateProfile({ name: e.target.value })}
          />
        </div>
        <div className="field">
          <label htmlFor="pronoun">Pronoun on parent buttons (“He said it!”)</label>
          <select
            id="pronoun"
            value={profile?.pronoun ?? 'he'}
            onChange={(e) =>
              void updateProfile({ pronoun: e.target.value as 'he' | 'she' | 'they' })
            }
          >
            <option value="he">He</option>
            <option value="she">She</option>
            <option value="they">They</option>
          </select>
        </div>
      </section>

      <section className="panel" aria-labelledby="s-lang">
        <h2 id="s-lang">Language</h2>
        <div className="field">
          <label htmlFor="lang">Language on his screens (one at a time)</label>
          <select
            id="lang"
            value={s.language}
            onChange={(e) => set('language', e.target.value as Lang)}
            data-testid="setting-language"
          >
            {languages.map((l) => (
              <option key={l.code} value={l.code}>
                {l.name} – {l.nativeName}
              </option>
            ))}
          </select>
          <span className="help">
            English is the main language. Other languages are drafts – see Audio &amp; language
            check.
          </span>
        </div>
        <Toggle
          label="Home-word audio"
          help="Keep English pictures and labels, but play YOUR recording of the word in your home language (e.g. picture of water, your voice says “pani”). Record those words with the language below selected on the Words page."
          checked={s.homeWordAudio}
          onChange={(v) => set('homeWordAudio', v)}
        />
        {s.homeWordAudio && (
          <div className="field">
            <label htmlFor="home-lang">Home language for recordings</label>
            <select
              id="home-lang"
              value={s.homeLanguage}
              onChange={(e) => set('homeLanguage', e.target.value as Lang)}
            >
              {languages
                .filter((l) => l.code !== 'en')
                .map((l) => (
                  <option key={l.code} value={l.code}>
                    {l.name}
                  </option>
                ))}
            </select>
          </div>
        )}
      </section>

      <section className="panel" aria-labelledby="s-sound">
        <h2 id="s-sound">Sound and motion</h2>
        <div className="field">
          <label htmlFor="vol">Volume: {Math.round(s.volume * 100)}%</label>
          <input
            id="vol"
            type="range"
            min={0}
            max={1}
            step={0.05}
            value={s.volume}
            onChange={(e) => set('volume', Number(e.target.value))}
          />
        </div>
        <Toggle label="Mute all sound" checked={s.muted} onChange={(v) => set('muted', v)} />
        <div className="field">
          <label htmlFor="rate">Speaking speed (device voice): {s.speechRate.toFixed(2)}</label>
          <input
            id="rate"
            type="range"
            min={0.6}
            max={1.2}
            step={0.05}
            value={s.speechRate}
            onChange={(e) => set('speechRate', Number(e.target.value))}
          />
        </div>
        <Toggle
          label="Reduce motion"
          help="Turns off every animation. The device’s own “reduce motion” setting is always respected too."
          checked={s.reduceMotion}
          onChange={(v) => set('reduceMotion', v)}
        />
      </section>

      <section className="panel" aria-labelledby="s-session">
        <h2 id="s-session">Session and help</h2>
        <div className="field">
          <label htmlFor="session">Session length</label>
          <select
            id="session"
            value={s.sessionMinutes}
            onChange={(e) => set('sessionMinutes', Number(e.target.value))}
          >
            {[0, 5, 10, 15, 20, 30].map((m) => (
              <option key={m} value={m}>
                {m === 0 ? 'No limit' : `${m} minutes`}
              </option>
            ))}
          </select>
          <span className="help">
            When time is up he finishes the current item, then sees a calm “All done” with a fan
            slowly stopping.
          </span>
        </div>
        <div className="field">
          <label htmlFor="wait">Wait before a gentle hint: {s.promptWaitSeconds} seconds</label>
          <input
            id="wait"
            type="range"
            min={0}
            max={20}
            step={1}
            value={s.promptWaitSeconds}
            onChange={(e) => set('promptWaitSeconds', Number(e.target.value))}
          />
          <span className="help">
            After this quiet time the app shows the answer once (says it, softly highlights it). It
            never repeats. 0 = never hint.
          </span>
        </div>
        <div className="field">
          <label htmlFor="diff">How quickly games get harder</label>
          <select
            id="diff"
            value={s.difficulty}
            onChange={(e) => set('difficulty', e.target.value as Settings['difficulty'])}
          >
            <option value="gentle">Gentle (4 on his own in a row)</option>
            <option value="steady">Steady (3 on his own in a row)</option>
          </select>
          <span className="help">
            Difficulty always starts easy, rises slowly and drops back quietly when he needs help.
          </span>
        </div>
        <div className="field">
          <label htmlFor="tol">
            Tracing tolerance (for Trace, coming later): {s.tracingTolerance}
          </label>
          <input
            id="tol"
            type="range"
            min={1}
            max={5}
            step={1}
            value={s.tracingTolerance}
            onChange={(e) => set('tracingTolerance', Number(e.target.value))}
          />
        </div>
      </section>

      <section className="panel" aria-labelledby="s-tiles">
        <h2 id="s-tiles">Home screen tiles</h2>
        <p className="help">Fewer tiles keep his home screen calm. Start with 3 or 4.</p>
        {ALL_TILES.map((t: TileId) => {
          const available = AVAILABLE_TILES.includes(t);
          return (
            <label key={t} className="check">
              <input
                type="checkbox"
                disabled={!available}
                checked={available && s.homeTiles.includes(t)}
                onChange={(e) =>
                  set('homeTiles', toggleIn(s.homeTiles, t, e.target.checked, ALL_TILES))
                }
              />
              <span>
                {en.tiles[t]}{' '}
                {!available && <span className="badge">coming in a later update</span>}
              </span>
            </label>
          );
        })}
      </section>

      <section className="panel" aria-labelledby="s-words">
        <h2 id="s-words">Words and pictures</h2>
        <h3>Categories he sees in Words</h3>
        {ALL_CATEGORIES.map((c: CategoryId) => (
          <label key={c} className="check">
            <input
              type="checkbox"
              checked={s.wordCategories.includes(c)}
              onChange={(e) =>
                set(
                  'wordCategories',
                  toggleIn(s.wordCategories, c, e.target.checked, ALL_CATEGORIES),
                )
              }
            />
            <span>{en.categories[c]}</span>
          </label>
        ))}
        <Toggle
          label="Show the first letter (“F – fan”)"
          checked={s.showLetterLink}
          onChange={(v) => set('showLetterLink', v)}
        />
        <Toggle
          label="Use my photos instead of drawings when I have added one"
          checked={s.usePhotos}
          onChange={(v) => set('usePhotos', v)}
        />
        <div className="field">
          <label htmlFor="level">Sentence level</label>
          <select
            id="level"
            value={s.sentenceLevel}
            onChange={(e) => set('sentenceLevel', Number(e.target.value) as 2 | 3 | 4)}
            data-testid="setting-level"
          >
            <option value={2}>2 words (“Fan is spinning”)</option>
            <option value={3}>3 words (“I want water”)</option>
            <option value={4}>4–5 words (“I want more water”)</option>
          </select>
        </div>
        <Toggle
          label="Choices: parent mode"
          help="Shows “He said it!” and “He tried!” buttons so you can reward spoken words and attempts."
          checked={s.choicesParentMode}
          onChange={(v) => set('choicesParentMode', v)}
        />
      </section>

      <InterestSection />

      <section className="panel" aria-labelledby="s-tips">
        <h2 id="s-tips">A few tips</h2>
        <ul>
          {tipsFor('general')
            .slice(0, 4)
            .map((t) => (
              <li key={t.id}>
                <strong>{t.title}.</strong> {t.body}
              </li>
            ))}
        </ul>
        <p className="muted">{TIP_DISCLAIMER}</p>
      </section>

      <ResetSection />
    </>
  );
}

function InterestSection() {
  const s = useSettings((st) => st.settings);
  const update = useSettings((st) => st.update);
  useLibrary((l) => l.version);
  const builtIn = interests.find((i) => i.id === s.interest);
  const words = allWords();
  const name = (id: string) => getWord(id)?.text.en ?? id;
  return (
    <section className="panel" aria-labelledby="s-interest">
      <h2 id="s-interest">His favourite (interest engine)</h2>
      <p className="help">
        Rewards, colours and My favourites follow his current favourite, so learning lives inside
        his world.
      </p>
      <div className="field">
        <label htmlFor="interest">Current favourite</label>
        <select
          id="interest"
          value={s.interest}
          onChange={(e) => update({ interest: e.target.value, interestExpansion: 0 })}
          data-testid="setting-interest"
        >
          <option value="fan">Fans</option>
          <option value="wheel">Wheels</option>
          <option value="washer">Washing machines</option>
          <optgroup label="Another favourite">
            {words
              .filter((w) => !['fan', 'wheel', 'washing-machine'].includes(w.id))
              .map((w) => (
                <option key={w.id} value={w.id}>
                  {w.text.en}
                </option>
              ))}
          </optgroup>
        </select>
      </div>
      {builtIn && (
        <div className="field">
          <span className="label" id="exp-label">
            Interest expansion: link his favourite to related words, one step at a time
          </span>
          <p className="help">Always included: {builtIn.pack.map(name).join(', ')}.</p>
          <div className="btn-row" role="group" aria-labelledby="exp-label">
            <button
              type="button"
              className="btn"
              disabled={s.interestExpansion <= 0}
              onClick={() => update({ interestExpansion: s.interestExpansion - 1 })}
            >
              One step back
            </button>
            <button
              type="button"
              className="btn primary"
              disabled={s.interestExpansion >= builtIn.expansion.length}
              onClick={() => update({ interestExpansion: s.interestExpansion + 1 })}
            >
              Add the next related word
            </button>
          </div>
          <p>
            Added so far:{' '}
            {s.interestExpansion === 0 ? (
              <em>none yet</em>
            ) : (
              builtIn.expansion.slice(0, s.interestExpansion).map(name).join(' → ')
            )}
            {s.interestExpansion < builtIn.expansion.length && (
              <span className="muted">
                {' '}
                (next: {name(builtIn.expansion[s.interestExpansion]!)})
              </span>
            )}
          </p>
        </div>
      )}
    </section>
  );
}

function ResetSection() {
  const profileId = useSettings((st) => st.profile?.id);
  return (
    <section className="panel" aria-labelledby="s-reset">
      <h2 id="s-reset">Reset</h2>
      <div className="btn-row">
        <button
          type="button"
          className="btn"
          onClick={() => useSettings.getState().update({ ...DEFAULT_SETTINGS })}
        >
          Reset settings only
        </button>
        <button
          type="button"
          className="btn danger"
          onClick={async () => {
            if (!profileId) return;
            if (
              !window.confirm(
                'Delete ALL photos, recordings, custom words, sentences and the activity log for this child? This cannot be undone.',
              )
            )
              return;
            await resetProfileData(profileId);
            useSettings.getState().update({ ...DEFAULT_SETTINGS });
            await useLibrary.getState().load(profileId);
          }}
        >
          Delete all data for this child
        </button>
      </div>
    </section>
  );
}
