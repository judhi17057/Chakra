/**
 * Words: pick a category, then one big picture at a time. Tap the picture to hear the
 * word and watch it move (the fan turns, the wheel rolls). Swipe or use the big arrows.
 */
import { lazy, Suspense, useMemo, useState } from 'react';
import { parts, navigate, useRoute } from '../../app/router';
import { sfx, speak } from '../../audio/engine';
import { ChildShell } from '../../components/ChildShell';
import { NextIcon, PrevIcon, SpeakerIcon } from '../../components/icons';
import { BuildNow } from '../../components/NextButton';
import { Picture, useWordPhoto } from '../../components/Picture';
import { useSwipe } from '../../components/useSwipe';
import { favouriteIds } from '../../content';
import { CATEGORY_PICTURE } from '../../content/pictures';
import type { CategoryId, Word } from '../../content/types';
import { useLang, useUi } from '../../i18n';
import { letterLink } from '../../learning/letters';
import { logEvent } from '../../state/log';
import { allWords, getWord, useLibrary, wordLabel } from '../../state/library';
import { checkpoint } from '../../state/session';
import { useMela } from '../../state/mela';
import { useSettings } from '../../state/settings';
import { use3D } from '../../three/gl';
import { interestTheme } from '../../themes/interests';

const ToyStage = lazy(() => import('../../three/ToyStage'));

export function wordsFor(cat: CategoryId): Word[] {
  const s = useSettings.getState().settings;
  if (cat === 'favourites') {
    return favouriteIds(s.interest, s.interestExpansion, s.starred)
      .map((id) => getWord(id))
      .filter((w): w is Word => !!w);
  }
  return allWords().filter((w) => w.category === cat);
}

export default function WordsScreen() {
  const route = useRoute();
  const [, cat] = parts(route);
  if (cat) return <WordViewer cat={cat as CategoryId} />;
  return <CategoryGrid />;
}

function CategoryGrid() {
  const ui = useUi();
  const cats = useSettings((s) => s.settings.wordCategories);
  const interest = useSettings((s) => s.settings.interest);
  return (
    <ChildShell title={ui.tiles.words} back="/">
      <nav className="tile-grid small" aria-label={ui.tiles.words}>
        {cats.map((c) => (
          <button
            key={c}
            type="button"
            className="tile"
            data-testid={`cat-${c}`}
            onClick={() => {
              if (!checkpoint()) navigate(`/words/${c}`);
            }}
          >
            <span className="tile-pic" aria-hidden="true">
              <Picture
                wordId={c === 'favourites' ? interestTheme(interest).picture : CATEGORY_PICTURE[c]}
                drawingOnly
              />
            </span>
            <span className="tile-label">{ui.categories[c]}</span>
          </button>
        ))}
      </nav>
    </ChildShell>
  );
}

/** Remember where he was in each category during this visit. */
const positions = new Map<string, number>();

function WordViewer({ cat }: { cat: CategoryId }) {
  const ui = useUi();
  const lang = useLang();
  const showLetter = useSettings((s) => s.settings.showLetterLink);
  const version = useLibrary((s) => s.version);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const list = useMemo(() => wordsFor(cat), [cat, version]);
  const [index, setIndex] = useState(() =>
    Math.min(positions.get(cat) ?? 0, Math.max(0, list.length - 1)),
  );
  const [plays, setPlays] = useState(0);
  const [textOnly, setTextOnly] = useState(false);

  const word = list[index];
  const label = word ? wordLabel(word.id, lang) : null;
  const still = useSettings((s) => s.settings.reduceMotion);
  const photo = useWordPhoto(word?.id ?? '');
  // A real photo stays a photo; a word the parent added without a photo has no 3D model.
  const live = use3D() && !photo && !!word && !word.id.startsWith('custom');

  const go = (delta: number) => {
    if (!list.length) return;
    if (checkpoint()) return;
    const next = (index + delta + list.length) % list.length;
    positions.set(cat, next);
    setIndex(next);
    setPlays(0);
    setTextOnly(false);
  };
  const swipe = useSwipe(
    () => go(1),
    () => go(-1),
  );

  const say = async () => {
    if (!word || !label) return;
    const source = await speak({ key: `word:${word.id}`, text: label.text, lang: label.lang });
    setTextOnly(source === 'text');
  };

  const tapPicture = () => {
    if (!word) return;
    setPlays((k) => k + 1);
    sfx(word.sound, 2.8);
    void say();
    logEvent('words', 'viewed', word.id);
    useMela.getState().earn('word', word.id, 1500);
  };

  if (!word || !label) {
    return (
      <ChildShell title={ui.categories[cat]} back="/words">
        <div className="all-done" />
      </ChildShell>
    );
  }

  return (
    <ChildShell title={ui.categories[cat]} back="/words">
      <div className="viewer" {...swipe}>
        <button
          type="button"
          className={`picture-card${live ? ' live' : ''}`}
          onClick={(e) => {
            // The 3D stage handles fingers itself (tap or push); this is for keyboards,
            // switches and flat pictures.
            if (!live || e.detail === 0) tapPicture();
          }}
          aria-label={showLetter ? letterLink(label.text, label.lang) : label.text}
          data-testid="word-picture"
        >
          {live ? (
            <Suspense fallback={<Picture wordId={word.id} />}>
              <ToyStage
                name={word.picture ?? word.id}
                play={plays}
                still={still}
                onTap={tapPicture}
              />
            </Suspense>
          ) : (
            <Picture key={plays} wordId={word.id} animate={plays > 0} />
          )}
          {showLetter && (
            <span className="letter-link" aria-hidden="true" lang={label.lang}>
              {letterLink(label.text, label.lang)}
            </span>
          )}
        </button>
        <p
          className={`word-label${textOnly ? ' text-only' : ''}`}
          lang={label.lang}
          data-testid="word-label"
        >
          {label.text}
        </p>
        <div className="under-row">
          <button
            type="button"
            className="round-btn"
            aria-label={ui.previous}
            onClick={() => go(-1)}
            disabled={list.length < 2}
            data-testid="prev"
          >
            <PrevIcon />
          </button>
          <button
            type="button"
            className="round-btn big accent"
            aria-label={ui.listen}
            onClick={() => void say()}
            data-testid="speaker"
          >
            <SpeakerIcon />
          </button>
          <button
            type="button"
            className="round-btn"
            aria-label={ui.next}
            onClick={() => go(1)}
            disabled={list.length < 2}
            data-testid="next"
          >
            <NextIcon />
          </button>
          <BuildNow />
        </div>
      </div>
    </ChildShell>
  );
}
