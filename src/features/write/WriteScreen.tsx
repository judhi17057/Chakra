/**
 * Write: the app asks out loud ("Please write FAN, then I will show you!"), he writes it
 * with his finger, and the real thing appears and works – because he wrote it.
 *
 * It starts with just the first letter over a dotted guide; the wheel writes the rest of
 * the word for him. As he manages on his own, he slowly writes more of it himself.
 */
import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { sfx, speakSequence } from '../../audio/engine';
import type { SpeakRequest } from '../../audio/speech';
import { ChildShell } from '../../components/ChildShell';
import { AgainIcon, NextIcon, PrevIcon, SpeakerIcon } from '../../components/icons';
import { NextButton } from '../../components/NextButton';
import { Picture, useWordPhoto } from '../../components/Picture';
import { favouriteIds, fill } from '../../content';
import type { Lang, Word } from '../../content/types';
import { getMeta, setMeta } from '../../db/db';
import { useLang, useUi } from '../../i18n';
import { rulesFor, startLadder, stepLadder, type LadderState } from '../../learning/difficulty';
import { usePrompt } from '../../learning/prompt';
import { boardText, forLevel, splitLetters, writable, WRITE_LEVELS } from '../../learning/writing';
import { allWords, getWord, hasLink, useLibrary, wordLabel } from '../../state/library';
import { logEvent } from '../../state/log';
import { useMela } from '../../state/mela';
import { checkpoint } from '../../state/session';
import { getProfileId, getSettings, useSettings } from '../../state/settings';
import { use3D } from '../../three/gl';
import { WritingPad } from './WritingPad';

const ToyStage = lazy(() => import('../../three/ToyStage'));

/** The parent's own voice asking (recorded once, used for every word). */
export const ASK_KEY = 'write:ask';
const LADDER_KEY = () => `ladder:write:${getProfileId()}`;
const COLOURS = ['#e0457b', '#f08a24', '#3f9140', '#117f8b', '#7a57b8'];

interface Item {
  word: Word;
  text: string;
  lang: Lang;
  letters: string[];
}

/** Things worth writing for: his favourites first, then things from his own categories. */
function writeItems(lang: Lang): Item[] {
  const s = getSettings();
  const favourites = favouriteIds(s.interest, s.interestExpansion, s.starred)
    .map((id) => getWord(id))
    .filter((w): w is Word => !!w);
  const others = allWords().filter(
    (w) => w.type === 'thing' && s.wordCategories.includes(w.category),
  );
  return [...new Set([...favourites, ...others])].flatMap((word) => {
    const label = wordLabel(word.id, lang);
    if (!writable(label.text)) return [];
    const text = boardText(label.text.trim(), label.lang);
    return [{ word, text, lang: label.lang, letters: splitLetters(text) }];
  });
}

let position = 0;

export default function WriteScreen() {
  const ui = useUi();
  const lang = useLang();
  const settings = useSettings((s) => s.settings);
  const version = useLibrary((s) => s.version);
  const [ladder, setLadder] = useState<LadderState | null>(null);
  const [index, setIndex] = useState(position);
  const [round, setRound] = useState(0);
  const [at, setAt] = useState(0);
  const [reminders, setReminders] = useState(0);
  const [show, setShow] = useState(0);
  const helped = useRef(false);

  useEffect(() => {
    void getMeta<LadderState>(LADDER_KEY())
      .catch(() => undefined)
      .then((l) => setLadder(l ?? startLadder()));
  }, []);

  // The step stays the same while a word is on the board, even if the ladder moves on.
  const chosen = settings.writeStep === 'auto' ? (ladder?.level ?? 0) : settings.writeStep;
  const [step, setStep] = useState<number | null>(null);
  useEffect(() => {
    if (ladder && step === null) setStep(chosen);
  }, [ladder, step, chosen]);
  const level = WRITE_LEVELS[step ?? 0] ?? WRITE_LEVELS[0]!;

  const items = useMemo(
    () => forLevel(writeItems(lang), (i) => i.letters.length, step ?? 0),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [lang, version, step, settings.interest, settings.starred, settings.wordCategories],
  );
  const item = items[index % Math.max(1, items.length)];
  const mine = item ? level.mine(item.letters.length) : 0;
  const written = !!item && at >= item.letters.length;
  const auto = at >= mine;

  const voice = (reqs: SpeakRequest[], loud: boolean) =>
    speakSequence(
      reqs.map((r) => ({ ...r, volume: loud ? settings.askVolume : undefined })),
      260,
    );

  /** "Please write FAN, then I will show you!" – clear and strong, after a soft chime. */
  const ask = (letter = 0) => {
    if (!item) return () => undefined;
    const label = wordLabel(item.word.id, lang);
    const word = { key: `word:${item.word.id}`, text: label.text, lang: label.lang };
    const own = hasLink(ASK_KEY, item.lang, 'audio');
    const sentence = fill(ui.write.ask, { x: label.text });
    sfx('chime');
    const t = setTimeout(
      () =>
        void voice(
          [
            { key: ASK_KEY, text: sentence, lang: item.lang },
            // The parent's recording cannot name each word, so the word follows it.
            ...(own ? [word] : []),
            { key: `letter:${item.letters[letter]}`, text: item.letters[letter]!, lang: item.lang },
          ],
          true,
        ),
      650,
    );
    return () => clearTimeout(t);
  };

  // A new word: ask for it.
  useEffect(() => {
    if (step === null || !item) return;
    setAt(0);
    setReminders(0);
    helped.current = false;
    return ask();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [item?.word.id, round, step, lang]);

  // He has not started: ask again (a set number of times, never on and on) and let the
  // wheel show the way. Any touch starts the quiet wait afresh.
  const wait = settings.promptWaitSeconds ? Math.max(settings.promptWaitSeconds, 5) + 4 : 0;
  const prompt = usePrompt(
    wait,
    `${item?.word.id}-${round}-${at}-${reminders}`,
    step !== null && !!item && !auto && !written && reminders < settings.writeReminders,
    () => {
      helped.current = true;
      setReminders((n) => n + 1);
      setShow((n) => n + 1);
      ask(at);
    },
  );

  const letterDone = () => {
    if (!item) return;
    sfx('snap');
    const next = at + 1;
    setAt(next);
    if (next < mine) {
      setReminders(0);
      void voice(
        [{ key: `letter:${item.letters[next]}`, text: item.letters[next]!, lang: item.lang }],
        true,
      );
    }
    if (next < item.letters.length) return;

    // Written! The thing itself comes out and works.
    const label = wordLabel(item.word.id, lang);
    sfx('chime');
    sfx(item.word.sound, 3);
    void voice(
      [
        { key: 'write:wrote', text: fill(ui.write.wrote, { x: label.text }), lang: item.lang },
        { key: `word:${item.word.id}`, text: label.text, lang: label.lang },
      ],
      false,
    );
    useMela.getState().earn('wrote', undefined, 3200);
    logEvent('write', 'wrote', item.word.id, helped.current ? 'after a reminder' : 'on his own');
    setLadder((l) => {
      const next = stepLadder(
        l ?? startLadder(),
        helped.current ? 'prompted' : 'independent',
        rulesFor(settings.difficulty, WRITE_LEVELS.length - 1),
      );
      void setMeta(LADDER_KEY(), next).catch(() => undefined);
      return next;
    });
  };

  const go = (d: number) => {
    if (checkpoint()) return;
    const n = (index + d + items.length) % Math.max(1, items.length);
    position = n;
    setAt(0);
    setIndex(n);
    setStep(chosen);
    setRound((r) => r + 1);
  };

  if (!item || step === null)
    return (
      <ChildShell title={ui.tiles.trace} back="/">
        {null}
      </ChildShell>
    );
  const label = wordLabel(item.word.id, lang);
  return (
    <ChildShell title={ui.tiles.trace} back="/">
      <div className={`write${written ? ' written' : ''}`} data-testid="write" data-step={step}>
        {written ? (
          <div className="write-thing" data-testid="write-thing">
            <Thing word={item.word} />
          </div>
        ) : (
          <div className="write-ask">
            {/* A pale shape of what is coming. */}
            <span className="write-coming" aria-hidden="true">
              <Picture wordId={item.word.id} />
            </span>
            <p lang={item.lang} data-testid="write-ask">
              {fill(ui.write.ask, { x: item.text })}
            </p>
            <button
              type="button"
              className="round-btn accent"
              aria-label={ui.listen}
              onClick={() => {
                prompt.touch();
                setShow((n) => n + 1);
                ask(Math.min(at, mine - 1));
              }}
              data-testid="speaker"
            >
              <SpeakerIcon />
            </button>
          </div>
        )}

        <p
          className={`write-word l${item.letters.length}`}
          lang={item.lang}
          role="img"
          aria-label={label.text}
          data-testid="write-word"
          data-written={Math.min(at, item.letters.length)}
        >
          {item.letters.map((l, i) => (
            <span
              key={i}
              aria-hidden="true"
              className={i < at ? 'in' : i === at ? 'now' : ''}
              style={i < at ? { background: COLOURS[i % 5] } : undefined}
            >
              {l}
            </span>
          ))}
        </p>

        {!written && (
          <div className="write-board">
            <WritingPad
              key={`${item.word.id}-${round}-${at}`}
              letter={item.letters[at]!}
              lang={item.lang}
              colour={COLOURS[at % 5]!}
              guide={level.guide}
              tolerance={settings.tracingTolerance}
              still={settings.reduceMotion}
              show={auto ? 0 : show}
              auto={auto}
              onTouch={() => prompt.touch()}
              onDone={letterDone}
            />
          </div>
        )}

        <div className="under-row">
          {written ? (
            <>
              <button
                type="button"
                className="round-btn"
                aria-label={ui.again}
                onClick={() => go(0)}
                data-testid="again"
              >
                <AgainIcon />
              </button>
              <NextButton onNext={() => go(1)} />
            </>
          ) : (
            <>
              <button
                type="button"
                className="round-btn"
                aria-label={ui.previous}
                onClick={() => go(-1)}
                data-testid="prev"
              >
                <PrevIcon />
              </button>
              <button
                type="button"
                className="round-btn"
                aria-label={ui.next}
                onClick={() => go(1)}
                data-testid="next"
              >
                <NextIcon />
              </button>
            </>
          )}
        </div>
      </div>
    </ChildShell>
  );
}

/** What he wrote, for real: it works at once, and he can push it round. */
function Thing({ word }: { word: Word }) {
  const photo = useWordPhoto(word.id);
  const still = useSettings((s) => s.settings.reduceMotion);
  const live = use3D() && !photo && !word.id.startsWith('custom');
  const [plays, setPlays] = useState(1);
  const play = () => {
    setPlays((n) => n + 1);
    sfx(word.sound, 2.8);
  };
  if (!live)
    return (
      <button type="button" className="write-flat" onClick={play} aria-label={word.text.en}>
        <Picture key={plays} wordId={word.id} animate />
      </button>
    );
  return (
    <Suspense fallback={<Picture wordId={word.id} />}>
      <ToyStage name={word.picture ?? word.id} play={plays} still={still} onTap={play} />
    </Suspense>
  );
}
