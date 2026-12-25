/**
 * Choices: two big pictures, the app asks "Water or juice?". Whatever he taps is
 * right – it is a request – and the app says "I want water" with a small reward.
 *
 * Parent mode: the parent waits for him to SAY it, then taps "He said it!" (bigger
 * reward) or "He tried!" (for attempts like "wa"). Every attempt is logged.
 */
import { lazy, Suspense, useEffect, useMemo, useState } from 'react';
import { sfx, speak } from '../../audio/engine';
import { ChildShell } from '../../components/ChildShell';
import { AgainIcon } from '../../components/icons';
import { NextButton } from '../../components/NextButton';
import { Picture, useWordPhoto } from '../../components/Picture';
import { fill } from '../../content';
import type { ChoicePair, Lang } from '../../content/types';
import { pronounWord, useLang, useUi } from '../../i18n';
import { usePrompt } from '../../learning/prompt';
import { logEvent } from '../../state/log';
import { allChoices, getWord, useLibrary, wordLabel } from '../../state/library';
import { checkpoint } from '../../state/session';
import { useSettings } from '../../state/settings';
import { useMela } from '../../state/mela';
import { use3D } from '../../three/gl';

const ToyStage = lazy(() => import('../../three/ToyStage'));

let lastIndex = 0;

const capFirst = (s: string, lang: Lang) =>
  lang === 'en' ? s.charAt(0).toUpperCase() + s.slice(1) : s;

/** The full "I want …" sentence for a word in a language. */
export function wantSentence(
  wordId: string,
  lang: Lang,
  template: string,
): { text: string; lang: Lang } {
  const label = wordLabel(wordId, lang);
  const custom = getWord(wordId)?.want?.[lang];
  if (custom && label.lang === lang) return { text: custom, lang };
  return { text: fill(template, { x: label.text }), lang };
}

export function questionText(pair: ChoicePair, lang: Lang, template: string): string {
  const a = wordLabel(pair.a, lang).text;
  const b = wordLabel(pair.b, lang).text;
  return capFirst(fill(template, { a, b }), lang);
}

export default function ChoicesScreen() {
  const ui = useUi();
  const lang = useLang();
  const settings = useSettings((s) => s.settings);
  const pronoun = useSettings((s) => s.profile?.pronoun);
  const version = useLibrary((s) => s.version);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const pairs = useMemo(() => allChoices(), [version]);
  const [index, setIndex] = useState(() => (pairs.length ? lastIndex % pairs.length : 0));
  const [chosen, setChosen] = useState<string | null>(null);
  const [hint, setHint] = useState(false);
  const [praised, setPraised] = useState<'said' | 'tried' | null>(null);

  const pair = pairs[index];
  const question = pair ? questionText(pair, lang, ui.or) : '';

  const ask = () => {
    if (!pair) return;
    void speak({ key: `choice:${pair.id}`, text: question, lang });
  };

  // Ask once when a new pair appears.
  useEffect(() => {
    setChosen(null);
    setHint(false);
    setPraised(null);
    const t = setTimeout(ask, 400);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pair?.id, lang]);

  // If he waits, model once: ask again and softly highlight both pictures.
  const prompt = usePrompt(settings.promptWaitSeconds, pair?.id ?? '', !!pair && !chosen, () => {
    setHint(true);
    ask();
  });

  const choose = (wordId: string) => {
    if (!pair) return;
    prompt.touch();
    setChosen(wordId);
    setHint(false);
    const w = wantSentence(wordId, lang, ui.want);
    sfx(getWord(wordId)?.sound, 1.6);
    void speak({ key: `want:${wordId}`, text: w.text, lang: w.lang });
    if (!chosen) useMela.getState().earn('choice', undefined, 1100);
    logEvent('choices', 'chose', wordId, pair.id);
  };

  const praise = (kind: 'said' | 'tried') => {
    if (!pair) return;
    setPraised(kind);
    // Speaking lights a whole spoke, trying lights half of one.
    if (!praised) useMela.getState().earn(kind, undefined, 200);
    logEvent('choices', kind, chosen ?? pair.id, pair.id);
  };

  const next = () => {
    if (checkpoint()) return;
    const n = (index + 1) % Math.max(1, pairs.length);
    lastIndex = n;
    setIndex(n);
  };

  if (!pair) {
    return (
      <ChildShell title={ui.tiles.choices} back="/">
        <div className="all-done" />
      </ChildShell>
    );
  }

  const P = pronounWord(pronoun);
  return (
    <ChildShell title={ui.tiles.choices} back="/">
      <p className="question" lang={lang} data-testid="question">
        {question}
      </p>
      <div className="choice-row">
        {[pair.a, pair.b].map((id) => {
          const label = wordLabel(id, lang);
          const cls = [
            'choice',
            chosen === id ? 'chosen' : '',
            chosen && chosen !== id ? 'faded' : '',
            hint && !chosen ? 'hint' : '',
          ]
            .filter(Boolean)
            .join(' ');
          return (
            <button
              key={id}
              type="button"
              className={cls}
              onClick={() => choose(id)}
              data-testid={`choice-${id}`}
            >
              <span className="pic">
                <ChoicePicture
                  wordId={id}
                  photoKey={`choice-photo:${pair.id}:${id}`}
                  chosen={chosen === id}
                />
              </span>
              <span className="label" lang={label.lang}>
                {label.text}
              </span>
            </button>
          );
        })}
      </div>
      <div className="parent-bar">
        {settings.choicesParentMode && (
          <>
            <button
              type="button"
              className={`pill-btn${praised === 'said' ? ' solid' : ''}`}
              onClick={() => praise('said')}
              data-testid="said-it"
            >
              {fill(ui.saidIt, { P })}
            </button>
            <button
              type="button"
              className={`pill-btn${praised === 'tried' ? ' solid' : ''}`}
              onClick={() => praise('tried')}
              data-testid="tried"
            >
              {fill(ui.tried, { P })}
            </button>
          </>
        )}
        <button type="button" className="round-btn" aria-label={ui.again} onClick={ask}>
          <AgainIcon />
        </button>
        {(chosen || praised) && <NextButton onNext={next} />}
      </div>
    </ChildShell>
  );
}

/** The thing itself in 3D (or the parent's photo of his real one). */
function ChoicePicture({
  wordId,
  photoKey,
  chosen,
}: {
  wordId: string;
  photoKey: string;
  chosen: boolean;
}) {
  const photo = useWordPhoto(wordId, photoKey);
  const still = useSettings((s) => s.settings.reduceMotion);
  const live = use3D() && !photo && !wordId.startsWith('custom');
  if (!live) return <Picture wordId={wordId} photoKey={photoKey} animate={chosen} />;
  return (
    <Suspense fallback={<Picture wordId={wordId} photoKey={photoKey} />}>
      <ToyStage
        name={getWord(wordId)?.picture ?? wordId}
        play={chosen ? 1 : 0}
        still={still}
        table={false}
      />
    </Suspense>
  );
}
