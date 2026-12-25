/**
 * Sentences: from 2 words to 5.
 *  - Listen: see and hear stored sentences (slowly, then at normal speed)
 *  - Make a sentence: pick a card for each slot; always ends in a real sentence
 *  - Put in order: errorless ordering game with ghost hints
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import { navigate, parts, useRoute } from '../../app/router';
import { sfx, speak, speakSequence } from '../../audio/engine';
import { ChildShell } from '../../components/ChildShell';
import { AgainIcon, NextIcon, PrevIcon, SlowIcon, SpeakerIcon } from '../../components/icons';
import { NextButton } from '../../components/NextButton';
import { Pic } from '../../components/Pic';
import { levelOf, type Card, type ResolvedSentence } from '../../content';
import type { Lang } from '../../content/types';
import { useLang, useUi } from '../../i18n';
import { rulesFor, startLadder, stepLadder, type LadderState } from '../../learning/difficulty';
import { usePrompt } from '../../learning/prompt';
import { shuffle, shuffleNotInOrder } from '../../learning/shuffle';
import { getMeta, setMeta } from '../../db/db';
import { logEvent } from '../../state/log';
import { allSentences, photoFor, sentenceFor, useLibrary, wordLabel } from '../../state/library';
import { checkpoint } from '../../state/session';
import { getProfileId, useSettings } from '../../state/settings';
import { useMela } from '../../state/mela';
import { SentenceTrain, type Slot } from './SentenceTrain';
import { SentenceCard } from './SentenceCard';
import {
  completed,
  FIX_MAX_LEVEL,
  ghostClass,
  matching,
  nextOptions,
  tapResult,
  visibleTray,
} from './sentenceLogic';

function usePool(): ResolvedSentence[] {
  const lang = useLang();
  const level = useSettings((s) => s.settings.sentenceLevel);
  const version = useLibrary((s) => s.version);
  return useMemo(
    () =>
      allSentences()
        .filter((s) => !s.madeIn || s.madeIn === lang)
        .map((s) => sentenceFor(s, lang))
        .filter((s) => levelOf(s.cards) === level),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [lang, level, version],
  );
}

/** Speak a card: use the word's recording when the card says exactly the word. */
function sayCard(card: Card, lang: Lang, sentenceId: string, i: number) {
  const label = wordLabel(card.picture, lang);
  const key = label.text === card.text ? `word:${card.picture}` : `card:${sentenceId}:${i}`;
  return speak({ key, text: card.text, lang });
}

/** Slowly first, then at normal speed. */
function saySentence(s: ResolvedSentence) {
  return speakSequence([
    { key: `sentence:${s.id}`, text: s.text, lang: s.lang, rate: 0.7 },
    { key: `sentence:${s.id}`, text: s.text, lang: s.lang, rate: 1 },
  ]);
}

/** The sentence is complete: whistle, and the train drives off while the app says it. */
function goTrain(s: ResolvedSentence) {
  sfx('toot');
  setTimeout(() => sfx('chug', 2.4), 500);
  void saySentence(s);
}

export default function SentencesScreen() {
  const [, mode] = parts(useRoute());
  if (mode === 'listen') return <ListenMode />;
  if (mode === 'build') return <BuildMode />;
  if (mode === 'fix') return <FixMode />;
  return <Menu />;
}

function Menu() {
  const ui = useUi();
  const items = [
    { id: 'listen', label: ui.listenSentences, pic: 'ears' },
    { id: 'build', label: ui.makeSentence, pic: 'train' },
    { id: 'fix', label: ui.fixOrder, pic: 'tile-sentences' },
  ];
  return (
    <ChildShell title={ui.tiles.sentences} back="/">
      <nav className="menu-list" aria-label={ui.tiles.sentences}>
        {items.map((it) => (
          <button
            key={it.id}
            type="button"
            className="tile clay"
            data-testid={`sent-${it.id}`}
            onClick={() => {
              if (!checkpoint()) navigate(`/sentences/${it.id}`);
            }}
          >
            <span className="tile-pic" aria-hidden="true">
              <Pic name={it.pic} />
            </span>
            <span className="tile-label">{it.label}</span>
          </button>
        ))}
      </nav>
    </ChildShell>
  );
}

// ── Listen ────────────────────────────────────────────────────────────────
let listenIndex = 0;

function ListenMode() {
  const ui = useUi();
  const lang = useLang();
  const pool = usePool();
  const [i, setI] = useState(() => (pool.length ? listenIndex % pool.length : 0));
  const s = pool[i];
  const [trips, setTrips] = useState(0);
  const slots = useMemo<Slot[]>(
    () => (s ? s.cards.map((card) => ({ card, state: 'in' })) : []),
    [s],
  );
  const go = (d: number) => {
    if (checkpoint()) return;
    const n = (i + d + pool.length) % pool.length;
    listenIndex = n;
    setI(n);
  };
  const ride = () => {
    if (!s) return;
    goTrain(s);
    setTrips((t) => t + 1);
    logEvent('sentences', 'listened', s.id);
  };
  if (!s)
    return (
      <ChildShell title={ui.listenSentences} back="/sentences">
        {null}
      </ChildShell>
    );
  return (
    <ChildShell title={ui.listenSentences} back="/sentences">
      <div className="viewer">
        {photoFor(`sentence:${s.id}`) && (
          <img
            className="sentence-photo"
            src={photoFor(`sentence:${s.id}`)}
            alt=""
            draggable={false}
          />
        )}
        <SentenceTrain
          key={s.id}
          slots={slots}
          lang={s.lang}
          trips={trips}
          text={s.text}
          onTap={ride}
          testId="strip"
        />
        <p className="word-label" lang={s.lang}>
          {s.text}
        </p>
        <div className="under-row">
          <button
            type="button"
            className="round-btn"
            aria-label={ui.previous}
            onClick={() => go(-1)}
            disabled={pool.length < 2}
          >
            <PrevIcon />
          </button>
          <button
            type="button"
            className="round-btn big accent"
            aria-label={ui.slowly}
            onClick={ride}
          >
            <SlowIcon />
          </button>
          <button
            type="button"
            className="round-btn"
            aria-label={ui.listen}
            onClick={() => void speak({ key: `sentence:${s.id}`, text: s.text, lang })}
          >
            <SpeakerIcon />
          </button>
          <button
            type="button"
            className="round-btn"
            aria-label={ui.next}
            onClick={() => go(1)}
            disabled={pool.length < 2}
          >
            <NextIcon />
          </button>
        </div>
      </div>
    </ChildShell>
  );
}

// ── Make a sentence ───────────────────────────────────────────────────────
function BuildMode() {
  const ui = useUi();
  const pool = usePool();
  const [picked, setPicked] = useState<Card[]>([]);
  const done = completed(pool, picked);
  const options = useMemo(
    () => (done ? [] : shuffle(nextOptions(pool, picked))),
    [pool, picked, done],
  );
  const remaining = matching(pool, picked);
  const slots = done
    ? picked.length
    : Math.max(picked.length + 1, Math.min(...remaining.map((r) => r.cards.length)));
  const lang = pool[0]?.lang ?? 'en';
  const [trips, setTrips] = useState(0);
  const [round, setRound] = useState(0);
  const wagons = useMemo<Slot[]>(
    () =>
      Array.from({ length: slots }, (_, k) =>
        picked[k] ? { card: picked[k]!, state: 'in' } : { card: null, state: 'ghost-none' },
      ),
    [slots, picked],
  );

  useEffect(() => {
    if (!done) return;
    // The last word drops in, then the whole sentence drives off.
    const t = setTimeout(() => {
      goTrain(done);
      setTrips((n) => n + 1);
    }, 650);
    useMela.getState().earn('sentence', undefined, 6400);
    logEvent('sentences', 'built', done.id);
    return () => clearTimeout(t);
  }, [done]);

  const pick = (c: Card) => {
    void sayCard(c, lang, 'build', picked.length);
    setPicked((p) => [...p, c]);
  };

  const again = () => {
    if (checkpoint()) return;
    setPicked([]);
    setRound((r) => r + 1);
  };

  return (
    <ChildShell title={ui.makeSentence} back="/sentences">
      <SentenceTrain
        key={round}
        slots={wagons}
        lang={lang}
        waiting={done ? null : picked.length}
        trips={trips}
        text={done?.text}
        onTap={() => {
          if (!done) return;
          goTrain(done);
          setTrips((n) => n + 1);
        }}
        testId="build-strip"
      />
      {done && (
        <p className="word-label" lang={done.lang}>
          {done.text}
        </p>
      )}
      <div className="tray" data-testid="build-tray">
        {options.map((c, k) => (
          <SentenceCard
            key={`${c.picture}-${k}`}
            card={c}
            lang={lang}
            onClick={() => pick(c)}
            testId={`opt-${c.picture}`}
          />
        ))}
      </div>
      <div className="under-row">
        {done && (
          <button
            type="button"
            className="round-btn accent"
            aria-label={ui.slowly}
            onClick={() => void saySentence(done)}
          >
            <SlowIcon />
          </button>
        )}
        {picked.length > 0 && (
          <button
            type="button"
            className="round-btn"
            aria-label={ui.again}
            onClick={again}
            data-testid="again"
          >
            <AgainIcon />
          </button>
        )}
        {done && <NextButton onNext={again} />}
      </div>
    </ChildShell>
  );
}

// ── Put in order (errorless) ──────────────────────────────────────────────
const LADDER_KEY = () => `ladder:fix:${getProfileId()}`;
let fixIndex = 0;

function FixMode() {
  const ui = useUi();
  const pool = usePool();
  const speed = useSettings((s) => s.settings.difficulty);
  const wait = useSettings((s) => s.settings.promptWaitSeconds);
  const [ladder, setLadder] = useState<LadderState>(startLadder());
  const [order] = useState(() => shuffle(pool.map((_, k) => k)));
  const [round, setRound] = useState(() => fixIndex);
  const s = pool[order[round % Math.max(1, order.length)] ?? 0];
  const [placed, setPlaced] = useState(0);
  const [hintOn, setHintOn] = useState(false);
  const prompted = useRef(false);
  const [trips, setTrips] = useState(0);

  useEffect(() => {
    void getMeta<LadderState>(LADDER_KEY()).then((l) => l && setLadder(l));
  }, []);

  const tray = useMemo(() => {
    if (!s) return [];
    const items = s.cards.map((card, target) => ({ item: card, target }));
    return shuffleNotInOrder(items);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [s?.id, round]);

  // New sentence: model it once, gently.
  useEffect(() => {
    setPlaced(0);
    setHintOn(false);
    prompted.current = false;
    if (!s) return;
    const t = setTimeout(
      () => void speak({ key: `sentence:${s.id}`, text: s.text, lang: s.lang }),
      400,
    );
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [s?.id, round]);

  const finished = !!s && placed >= s.cards.length;
  const ghost = ghostClass(ladder.level);
  const wagons = useMemo<Slot[]>(
    () => (s ? s.cards.map((card, k) => ({ card, state: k < placed ? 'in' : ghost })) : []),
    [s, placed, ghost],
  );
  const prompt = usePrompt(wait, `${s?.id}-${round}-${placed}`, !!s && !finished, () => {
    if (!s) return;
    prompted.current = true;
    setHintOn(true);
    void sayCard(s.cards[placed]!, s.lang, s.id, placed);
  });

  useEffect(() => {
    if (!finished || !s) return;
    const t = setTimeout(() => {
      goTrain(s);
      setTrips((n) => n + 1);
    }, 650);
    useMela.getState().earn('sentence', undefined, 6400);
    const outcome = prompted.current ? 'prompted' : 'independent';
    logEvent('sentences', outcome === 'independent' ? 'ordered-own' : 'ordered-prompted', s.id);
    setLadder((l) => {
      const next = stepLadder(l, outcome, rulesFor(speed, FIX_MAX_LEVEL));
      void setMeta(LADDER_KEY(), next);
      return next;
    });
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [finished]);

  if (!s)
    return (
      <ChildShell title={ui.fixOrder} back="/sentences">
        {null}
      </ChildShell>
    );

  const tap = (card: Card, target: number) => {
    prompt.touch();
    void sayCard(card, s.lang, s.id, target);
    if (tapResult(target, placed) === 'place') {
      setPlaced((p) => p + 1);
      setHintOn(false);
    }
    // Otherwise the card is only named – nothing is ever marked wrong.
  };

  const next = () => {
    if (checkpoint()) return;
    fixIndex = round + 1;
    setRound((r) => r + 1);
  };

  return (
    <ChildShell title={ui.fixOrder} back="/sentences">
      <SentenceTrain
        key={`${s.id}-${round}`}
        slots={wagons}
        lang={s.lang}
        waiting={finished ? null : placed}
        hint={hintOn ? placed : null}
        trips={trips}
        text={finished ? s.text : undefined}
        onTap={() => {
          if (!finished) return;
          goTrain(s);
          setTrips((n) => n + 1);
        }}
        testId="fix-strip"
      />
      {finished && (
        <p className="word-label" lang={s.lang}>
          {s.text}
        </p>
      )}
      <div className="tray" data-testid="fix-tray">
        {visibleTray(tray, placed, ladder.level).map(({ item, target }) => (
          <SentenceCard
            key={target}
            card={item}
            lang={s.lang}
            className={`${target < placed ? 'used' : ''}${hintOn && target === placed ? ' hint' : ''}`}
            onClick={target < placed ? undefined : () => tap(item, target)}
            testId={`tray-${target}`}
          />
        ))}
      </div>
      <div className="under-row">
        {finished && (
          <>
            <button
              type="button"
              className="round-btn"
              aria-label={ui.slowly}
              onClick={() => void saySentence(s)}
            >
              <SlowIcon />
            </button>
            <NextButton onNext={next} />
          </>
        )}
      </div>
    </ChildShell>
  );
}
