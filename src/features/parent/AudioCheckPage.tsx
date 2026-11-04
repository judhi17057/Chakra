/**
 * Audio & language check: which device voices exist, what is missing or needs a
 * native-speaker review, which words have your voice, and what played without sound.
 */
import { useEffect, useState } from 'react';
import { clearSilentItems, silentItems, type SilentItem } from '../../audio/engine';
import { onVoicesChanged, ttsSupported, voiceStatus, type VoiceStatus } from '../../audio/tts';
import { LANG_CODES, languages, missingTranslations, reviewList } from '../../content';
import { mediaBytes } from '../../db/db';
import { formatBytes, requestPersist, storageInfo, type StorageInfo } from '../../db/storage';
import { allWords, hasLink, useLibrary } from '../../state/library';
import { useSettings } from '../../state/settings';

const langName = (code: string) => languages.find((l) => l.code === code)?.name ?? code;

export function AudioCheckPage() {
  const lang = useSettings((s) => s.settings.language);
  useLibrary((s) => s.version);
  const [voices, setVoices] = useState<VoiceStatus[]>(() => voiceStatus(LANG_CODES));
  const [silent, setSilent] = useState<SilentItem[]>([]);
  useEffect(() => {
    const off = onVoicesChanged(() => setVoices(voiceStatus(LANG_CODES)));
    return () => {
      off();
    };
  }, []);
  useEffect(() => {
    void silentItems().then(setSilent);
  }, []);
  const missing = missingTranslations(lang);
  const review = reviewList(lang);
  const words = allWords();
  const unrecorded = words.filter((w) => !hasLink(`word:${w.id}`, lang, 'audio'));
  const noSound = !voices.find((v) => v.lang === lang)?.voice;

  return (
    <>
      <section className="panel" aria-labelledby="a-voices">
        <h2 id="a-voices">Device voices (text-to-speech)</h2>
        {!ttsSupported() && (
          <p className="notice">
            This browser has no text-to-speech. Only your recordings can play.
          </p>
        )}
        <p className="help">
          Sound order for every word:{' '}
          <strong>your recording → the device voice → words on screen only</strong>. On Android you
          can add voices in the phone’s Settings → System → Languages → Text-to-speech → Google
          speech services → Install voice data (download the voice while online; it then works
          offline).
        </p>
        <table className="table">
          <thead>
            <tr>
              <th scope="col">Language</th>
              <th scope="col">Voice on this device</th>
            </tr>
          </thead>
          <tbody>
            {voices.map((v) => (
              <tr key={v.lang} data-testid={`voice-${v.lang}`}>
                <td>{langName(v.lang)}</td>
                <td>
                  {v.voice ? (
                    <>
                      <span className="badge ok">found</span> {v.voice}{' '}
                      {!v.onDevice && <span className="badge warn">may need internet</span>}
                    </>
                  ) : (
                    <span className="badge warn">
                      missing – record your voice or install a voice
                    </span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {noSound && (
          <p className="notice">
            There is no device voice for {langName(lang)}. Words you have not recorded will be shown
            as text only (the word is highlighted instead of spoken).
          </p>
        )}
      </section>

      <section className="panel" aria-labelledby="a-silent">
        <h2 id="a-silent">Shown without sound</h2>
        <p className="help">
          These came up for him with no recording and no device voice, so he only saw the words.
        </p>
        {silent.length === 0 ? (
          <p>Nothing so far.</p>
        ) : (
          <>
            <ul>
              {silent.slice(0, 50).map((s) => (
                <li key={`${s.key}|${s.lang}`}>
                  <span lang={s.lang}>{s.text}</span>{' '}
                  <span className="muted">({langName(s.lang)})</span>
                </li>
              ))}
            </ul>
            <button
              type="button"
              className="btn"
              onClick={async () => {
                await clearSilentItems();
                setSilent([]);
              }}
            >
              Clear this list
            </button>
          </>
        )}
      </section>

      <section className="panel" aria-labelledby="a-rec">
        <h2 id="a-rec">Your recordings in {langName(lang)}</h2>
        <p>
          {words.length - unrecorded.length} of {words.length} words have your voice.
        </p>
        {unrecorded.length > 0 && (
          <details>
            <summary>Words without your recording ({unrecorded.length})</summary>
            <p>{unrecorded.map((w) => w.text.en).join(', ')}</p>
          </details>
        )}
      </section>

      <section className="panel" aria-labelledby="a-missing">
        <h2 id="a-missing">Missing translations in {langName(lang)}</h2>
        {lang === 'en' ? (
          <p>English is complete.</p>
        ) : missing.length === 0 ? (
          <p>Every built-in word, sentence and screen label has {langName(lang)} text.</p>
        ) : (
          <ul>
            {missing.map((m) => (
              <li key={`${m.kind}-${m.id}`}>
                {m.kind}: {m.english} <span className="muted">(shows in English)</span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="panel" aria-labelledby="a-review">
        <h2 id="a-review">Needs a native speaker’s check</h2>
        <p className="help">
          {languages.find((l) => l.code === lang)?.note ?? 'English text is the original.'} These
          items are the ones we are least sure about. Fix them in{' '}
          <code>src/content/content.ts</code> or rename words on the Words page.
        </p>
        {review.length === 0 ? (
          <p>None flagged.</p>
        ) : (
          <ul>
            {review.map((m) => (
              <li key={`${m.kind}-${m.id}`}>
                {m.kind}: {m.english}
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}

export function StoragePage() {
  const profileId = useSettings((s) => s.profile?.id);
  const [info, setInfo] = useState<StorageInfo | null>(null);
  const [mine, setMine] = useState(0);
  const refresh = async () => {
    setInfo(await storageInfo());
    if (profileId) setMine(await mediaBytes(profileId));
  };
  useEffect(() => {
    void refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profileId]);
  if (!info) return <p>Checking…</p>;
  return (
    <>
      {info.low && (
        <p className="notice" role="alert">
          The device is running low on space for Chakra. Remove some photos or recordings you no
          longer need, or free space on the phone.
        </p>
      )}
      <table className="table">
        <tbody>
          <tr>
            <th scope="row">Photos and recordings for this child</th>
            <td>{formatBytes(mine)}</td>
          </tr>
          <tr>
            <th scope="row">Everything Chakra stores (app + data)</th>
            <td>{formatBytes(info.usage)}</td>
          </tr>
          <tr>
            <th scope="row">Space the browser allows</th>
            <td>{info.quota ? formatBytes(info.quota) : 'unknown'}</td>
          </tr>
          <tr>
            <th scope="row">Protected from automatic clean-up</th>
            <td>{info.persisted ? 'Yes' : 'Not yet'}</td>
          </tr>
        </tbody>
      </table>
      {!info.persisted && (
        <button
          type="button"
          className="btn"
          onClick={async () => {
            await requestPersist();
            await refresh();
          }}
        >
          Ask the browser to keep Chakra’s data
        </button>
      )}
      <p className="muted">
        Installing Chakra to the home screen usually makes the browser keep its data. Backup to a
        file comes in a later update.
      </p>
    </>
  );
}
