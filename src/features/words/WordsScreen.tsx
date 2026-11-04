/**
 * Words: pick a category, then one big picture at a time. Tap the picture to hear the
 * word and watch it move (the fan turns, the wheel rolls). Swipe or use the big arrows.
 */
import { useMemo, useState } from 'react';
import { parts, navigate, useRoute } from '../../app/router';
import { sfx, speak } from '../../audio/engine';
import { ChildShell } from '../../components/ChildShell';
import { NextIcon, PrevIcon, SpeakerIcon } from '../../components/icons';
import { Picture } from '../../components/Picture';
import { useSwipe } from '../../components/useSwipe';
import { favouriteIds } from '../../content';
import type { CategoryId, Word } from '../../content/types';
import { useLang, useUi } from '../../i18n';
import { letterLink } from '../../learning/letters';
import { logEvent } from '../../state/log';
import { allWords, getWord, useLibrary, wordLabel } from '../../state/library';
import { checkpoint } from '../../state/session';
import { useSettings } from '../../state/settings';
import { interestTheme } from '../../themes/interests';

/** Picture shown on each category tile. */
const CATEGORY_PICTURE: Record<Exclude<CategoryId, 'favourites'>, string> = {
  food: 'food',
  home: 'home',
  toys: 'ball',
  body: 'hands',
  people: 'mummy',
  animals: 'cow',
  vehicles: 'bus',
  places: 'park',
  actions: 'run',
  describe: 'big',
  feelings: 'happy',
};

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
  const [animKey, setAnimKey] = useState(0);
  const [animating, setAnimating] = useState(false);
  const [textOnly, setTextOnly] = useState(false);

  const word = list[index];
  const label = word ? wordLabel(word.id, lang) : null;

  const go = (delta: number) => {
    if (!list.length) return;
    if (checkpoint()) return;
    const next = (index + delta + list.length) % list.length;
    positions.set(cat, next);
    setIndex(next);
    setAnimating(false);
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
    setAnimKey((k) => k + 1);
    setAnimating(true);
    sfx(word.sound, 2.4);
    void say();
    logEvent('words', 'viewed', word.id);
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
          className="picture-card"
          onClick={tapPicture}
          aria-label={showLetter ? letterLink(label.text, label.lang) : label.text}
          data-testid="word-picture"
          key={`${word.id}-${animKey}`}
        >
          <Picture wordId={word.id} animate={animating} />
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
        </div>
      </div>
    </ChildShell>
  );
}
