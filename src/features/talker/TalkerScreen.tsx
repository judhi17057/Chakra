/**
 * Talker: his picture communication board. It gives him a voice for things he cannot
 * say yet – it supports speech, it does not replace it.
 *
 *  - Tap pictures to put words on the strip; tap the strip to say the whole message.
 *  - Core words keep ONE place forever (see board.ts); a bigger grid only reveals more.
 *  - Tabs: main words · his favourites · more words (folders) · his own phrases.
 *  - Quick buttons ("I need a break", "Too loud"…) always speak at once.
 *  - His message is never corrected, re-ordered or blocked.
 *  - The session timer never closes the Talker: his voice is not a reward.
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import { navigate } from '../../app/router';
import { speak, speakSequence } from '../../audio/engine';
import { BackIcon, SpeakerIcon } from '../../components/icons';
import { GateCorner } from '../../components/ParentGate';
import { Picture } from '../../components/Picture';
import { favouriteIds, quickPhrases, resolveText, talkerFolders } from '../../content';
import { CATEGORY_PICTURE } from '../../content/pictures';
import type { CategoryId, Lang, Phrase } from '../../content/types';
import { useLang, useUi } from '../../i18n';
import { Illustration } from '../../illustrations';
import { logEvent } from '../../state/log';
import { allWords, getWord, hasRecording, useLibrary, wordLabel } from '../../state/library';
import { useSettings } from '../../state/settings';
import { interestTheme } from '../../themes/interests';
import {
  corePlaces,
  isRevealed,
  layoutSize,
  messageText,
  placeBySlot,
  placeInOrder,
  type Chip,
  type Placed,
} from './board';
import { scanNormalise, scanSelect, scanStart, scanTick } from './scan';
import { useTalker, type TalkerPage } from './talkerStore';

type Folder = Exclude<CategoryId, 'favourites'>;

type Btn =
  | { kind: 'word'; id: string }
  | { kind: 'folder'; id: Folder }
  | { kind: 'phrase'; phrase: Phrase };

const UndoIcon = () => (
  <svg viewBox="0 0 100 100" aria-hidden="true">
    <path
      d="M36 26 L82 26 Q88 26 88 32 L88 68 Q88 74 82 74 L36 74 L12 50 Z"
      fill="none"
      stroke="currentColor"
      strokeWidth={6}
      strokeLinejoin="round"
    />
    <path
      d="M48 40 L68 60 M68 40 L48 60"
      stroke="currentColor"
      strokeWidth={6}
      strokeLinecap="round"
    />
  </svg>
);

const ClearIcon = () => (
  <svg viewBox="0 0 100 100" aria-hidden="true">
    <path
      d="M26 34 L30 84 Q30 88 36 88 L64 88 Q70 88 70 84 L74 34 M18 30 L82 30 M40 30 L42 18 L58 18 L60 30 M42 46 L43 74 M58 46 L57 74"
      fill="none"
      stroke="currentColor"
      strokeWidth={6}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

/** Say the whole message: recordings where the parent made them, otherwise the device voice. */
async function sayMessage(chips: Chip[]) {
  if (!chips.length) return 'text' as const;
  const first = chips[0]!;
  const oneVoice =
    chips.length > 1 &&
    chips.every((c) => c.lang === first.lang) &&
    !chips.some((c) => hasRecording(c.key, c.lang));
  if (oneVoice) {
    // One natural sentence from the device voice.
    return speak({ key: 'talker:message', text: messageText(chips), lang: first.lang });
  }
  const results = await speakSequence(
    chips.map((c) => ({ key: c.key, text: c.text, lang: c.lang })),
    120,
  );
  return results.every((r) => r === 'text') ? ('text' as const) : ('recording' as const);
}

export default function TalkerScreen() {
  const ui = useUi();
  const lang = useLang();
  const s = useSettings((st) => st.settings);
  const version = useLibrary((l) => l.version);
  const phrases = useLibrary((l) => l.phrases);
  const { chips, page, add, undo, clear, go } = useTalker();
  const [toast, setToast] = useState<{ text: string; lang: Lang; picture: string } | null>(null);
  const [silent, setSilent] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const chipsEnd = useRef<HTMLSpanElement>(null);

  const layout = layoutSize(s.talkerRows, s.talkerCols, s.talkerFinalRows, s.talkerFinalCols);

  // The buttons of the open page, each with its fixed place.
  const placed: Placed<Btn>[] = useMemo(() => {
    const words = (ids: string[]) =>
      ids.filter((id) => getWord(id)).map((id): Btn => ({ kind: 'word', id }));
    if (page === 'core')
      return corePlaces().map((p) => ({ ...p, item: { kind: 'word', id: p.item } }));
    if (page === 'favourites')
      return placeInOrder(words(favouriteIds(s.interest, s.interestExpansion, s.starred)));
    if (page === 'more')
      return placeInOrder(talkerFolders.map((id): Btn => ({ kind: 'folder', id })));
    if (page === 'phrases')
      return placeBySlot(phrases.filter((p) => p.text.trim())).map((p) => ({
        ...p,
        item: { kind: 'phrase', phrase: p.item },
      }));
    const cat = page.slice('folder:'.length);
    return placeInOrder(
      words(
        allWords()
          .filter((w) => w.category === cat)
          .map((w) => w.id),
      ),
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, version, phrases, s.interest, s.interestExpansion, s.starred]);

  const at = (row: number, col: number) =>
    isRevealed({ row, col }, s.talkerRows, s.talkerCols)
      ? placed.find((p) => p.row === row && p.col === col)?.item
      : undefined;

  // Keep the newest chip in view.
  useEffect(() => {
    chipsEnd.current?.scrollIntoView?.({ block: 'nearest', inline: 'end' });
    setSilent(false);
  }, [chips.length]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(t);
  }, [toast]);

  const logAs = s.talkerModelMode ? 'modelled' : 'tapped';

  const tapWord = (id: string) => {
    const label = wordLabel(id, lang);
    add({ kind: 'word', id, key: `word:${id}`, text: label.text, lang: label.lang, picture: id });
    if (s.talkerSpeakOnTap) void speak({ key: `word:${id}`, text: label.text, lang: label.lang });
    logEvent('talker', logAs, id);
    if (s.talkerAutoHome && page !== 'core') go('core');
  };

  const tapPhrase = (p: Phrase) => {
    add({
      kind: 'phrase',
      id: p.id,
      key: `phrase:${p.id}`,
      text: p.text,
      lang,
      picture: p.picture || 'phrase',
      meaning: p.meaning,
    });
    // A phrase is a whole message: it is said exactly as he says it, at once.
    if (s.talkerSpeakOnTap) void speak({ key: `phrase:${p.id}`, text: p.text, lang });
    logEvent('talker', logAs, `phrase:${p.id}`, p.text);
  };

  const tapQuick = (id: string) => {
    const q = quickPhrases.find((x) => x.id === id);
    if (!q) return;
    const r = resolveText(q.text, lang);
    setToast({ text: r.text, lang: r.lang, picture: q.picture });
    // Quick phrases always speak, even in no-speech mode: they are urgent.
    void speak({ key: `quick:${q.id}`, text: r.text, lang: r.lang });
    logEvent('talker', s.talkerModelMode ? 'modelled' : 'quick', `quick:${q.id}`, r.text);
  };

  const say = async () => {
    if (!chips.length) return;
    logEvent('talker', s.talkerModelMode ? 'modelled' : 'spoke', undefined, messageText(chips));
    const source = await sayMessage(chips);
    setSilent(source === 'text');
  };

  useScanning(s.talkerScan, s.talkerScanSeconds, root);

  const activeTab: TalkerPage = page.startsWith('folder:') ? 'more' : page;
  const tabs: { id: TalkerPage; label: string; picture: string }[] = [
    { id: 'core', label: ui.talker.core, picture: 'me' },
    {
      id: 'favourites',
      label: ui.categories.favourites,
      picture: interestTheme(s.interest).picture,
    },
    { id: 'more', label: ui.talker.more, picture: 'folder' },
    { id: 'phrases', label: ui.talker.phrases, picture: 'phrase' },
  ];

  return (
    <div
      className="child talker"
      ref={root}
      onContextMenu={(e) => e.preventDefault()}
      data-testid="talker"
    >
      <div className="talker-top" data-scan-group data-scan-order={90}>
        <button
          type="button"
          className="round-btn"
          aria-label={ui.back}
          onClick={() => navigate('/')}
          data-testid="back"
          data-scan-exempt
        >
          <BackIcon />
        </button>
        <span className="spacer" />
        <button
          type="button"
          className="round-btn"
          aria-label={ui.talker.undo}
          onClick={undo}
          disabled={!chips.length}
          data-testid="talk-undo"
          data-scan
        >
          <UndoIcon />
        </button>
        <button
          type="button"
          className="round-btn"
          aria-label={ui.talker.clear}
          onClick={clear}
          disabled={!chips.length}
          data-testid="talk-clear"
          data-scan
        >
          <ClearIcon />
        </button>
      </div>
      <GateCorner />

      <div className="talker-strip-wrap" data-scan-group data-scan-order={80}>
        <button
          type="button"
          className={`talker-strip${silent ? ' text-only' : ''}`}
          onClick={() => void say()}
          aria-label={chips.length ? `${ui.talker.say}: ${messageText(chips)}` : ui.talker.say}
          data-testid="talk-strip"
          data-scan
        >
          <span className="chips" lang={lang}>
            {chips.length === 0 && s.talkerModelMode && (
              <span className="placeholder">{ui.talker.modelTip}</span>
            )}
            {chips.map((c, i) => (
              <span key={i} className={`chip ${c.kind}`} lang={c.lang}>
                <span className="pic">
                  <Picture wordId={c.picture} photoKey={c.kind === 'phrase' ? c.key : undefined} />
                </span>
                <span className="label">{c.text}</span>
                {c.meaning && <span className="meaning">{c.meaning}</span>}
              </span>
            ))}
            <span ref={chipsEnd} />
          </span>
          <span className="say-icon" aria-hidden="true">
            <SpeakerIcon />
          </span>
        </button>
        {toast && (
          <div className="talker-toast" role="status" lang={toast.lang} data-testid="talk-toast">
            <span className="pic">
              <Illustration name={toast.picture} />
            </span>
            {toast.text}
          </div>
        )}
      </div>

      <main
        className="talker-grid"
        style={{
          gridTemplateColumns: `repeat(${layout.cols}, minmax(0, 1fr))`,
          gridTemplateRows: `repeat(${layout.rows}, minmax(0, 1fr))`,
        }}
        data-testid="talk-grid"
        data-page={page}
      >
        {Array.from({ length: layout.rows }, (_, row) => (
          <div key={row} className="talker-row" data-scan-group data-scan-order={row}>
            {Array.from({ length: layout.cols }, (_, col) => {
              const b = at(row, col);
              if (!b) return <span key={col} className="talker-empty" aria-hidden="true" />;
              if (b.kind === 'word')
                return <WordButton key={col} id={b.id} lang={lang} onTap={tapWord} />;
              if (b.kind === 'folder')
                return (
                  <button
                    key={col}
                    type="button"
                    className="talker-btn folder"
                    onClick={() => go(`folder:${b.id}`)}
                    data-testid={`talk-folder-${b.id}`}
                    data-scan
                  >
                    <span className="pic">
                      <Picture wordId={CATEGORY_PICTURE[b.id]} drawingOnly />
                    </span>
                    <span className="label">{ui.categories[b.id]}</span>
                  </button>
                );
              return (
                <button
                  key={col}
                  type="button"
                  className="talker-btn phrase"
                  onClick={() => tapPhrase(b.phrase)}
                  data-testid={`talk-phrase-${b.phrase.slot}`}
                  data-scan
                >
                  <span className="pic">
                    <Picture
                      wordId={b.phrase.picture || 'phrase'}
                      photoKey={`phrase:${b.phrase.id}`}
                    />
                  </span>
                  <span className="label">{b.phrase.text}</span>
                </button>
              );
            })}
          </div>
        ))}
      </main>

      <div className="talker-dock">
        <nav
          className="talker-tabs"
          aria-label={ui.tiles.talk}
          data-scan-group
          data-scan-order={60}
        >
          {tabs.map((t) => (
            <button
              key={t.id}
              type="button"
              className="talker-tab"
              aria-current={activeTab === t.id ? 'page' : undefined}
              onClick={() => go(t.id)}
              data-testid={`talk-tab-${t.id}`}
              data-scan
            >
              <span className="pic">
                <Illustration name={t.picture} />
              </span>
              <span className="label">{t.label}</span>
            </button>
          ))}
        </nav>
        <div className="talker-quick" data-scan-group data-scan-order={70}>
          {quickPhrases.map((q) => {
            const r = resolveText(q.text, lang);
            return (
              <button
                key={q.id}
                type="button"
                className="talker-quick-btn"
                onClick={() => tapQuick(q.id)}
                data-testid={`talk-quick-${q.id}`}
                lang={r.lang}
                data-scan
              >
                <span className="pic">
                  <Illustration name={q.picture} />
                </span>
                <span className="label">{r.text}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function WordButton({ id, lang, onTap }: { id: string; lang: Lang; onTap: (id: string) => void }) {
  const word = getWord(id);
  const label = wordLabel(id, lang);
  return (
    <button
      type="button"
      className={`talker-btn t-${word?.type ?? 'thing'}`}
      onClick={() => onTap(id)}
      data-testid={`talk-${id}`}
      lang={label.lang}
      data-scan
    >
      <span className="pic">
        <Picture wordId={id} />
      </span>
      <span className="label">{label.text}</span>
    </button>
  );
}

/**
 * Switch-access scanning. Highlights groups, then buttons, in turn. Any real tap on the
 * board (or Space / Enter from a Bluetooth switch) means "choose this one". The back
 * button and the hidden parent corner still work by touch.
 */
function useScanning(
  enabled: boolean,
  seconds: number,
  root: React.RefObject<HTMLDivElement | null>,
) {
  useEffect(() => {
    const el = root.current;
    if (!enabled || !el) return;
    let state = scanStart();

    const groups = () =>
      Array.from(el.querySelectorAll<HTMLElement>('[data-scan-group]'))
        .sort((a, b) => Number(a.dataset.scanOrder ?? 0) - Number(b.dataset.scanOrder ?? 0))
        .map((g) => ({
          el: g,
          items: Array.from(g.querySelectorAll<HTMLElement>('[data-scan]:not([disabled])')),
        }));

    const paint = () => {
      el.querySelectorAll('.scan-on, .scan-group-on').forEach((n) =>
        n.classList.remove('scan-on', 'scan-group-on'),
      );
      const gs = groups();
      state = scanNormalise(
        state,
        gs.map((g) => g.items.length),
      );
      const g = gs[state.group];
      if (!g) return;
      if (state.mode === 'groups') g.el.classList.add('scan-group-on');
      else g.items[state.item]?.classList.add('scan-on');
    };

    let timer = setInterval(tick, Math.max(0.5, seconds) * 1000);
    function tick() {
      state = scanTick(
        state,
        groups().map((g) => g.items.length),
      );
      paint();
    }
    const select = () => {
      const gs = groups();
      const choice = scanSelect(
        state,
        gs.map((g) => g.items.length),
      );
      state = choice.state;
      if (choice.press) gs[choice.press[0]]?.items[choice.press[1]]?.click();
      clearInterval(timer);
      timer = setInterval(tick, Math.max(0.5, seconds) * 1000);
      // Let the page update before highlighting again.
      setTimeout(paint, 0);
    };
    const exempt = (t: EventTarget | null) =>
      t instanceof Element && !!t.closest('.gate-corner, .gate-backdrop, [data-scan-exempt]');
    const onClick = (e: MouseEvent) => {
      if (!e.isTrusted || exempt(e.target)) return; // our own .click() passes through
      e.preventDefault();
      e.stopPropagation();
      select();
    };
    const onKey = (e: KeyboardEvent) => {
      if ((e.key !== ' ' && e.key !== 'Enter') || e.repeat || exempt(e.target)) return;
      e.preventDefault();
      select();
    };
    el.addEventListener('click', onClick, true);
    window.addEventListener('keydown', onKey, true);
    paint();
    return () => {
      clearInterval(timer);
      el.removeEventListener('click', onClick, true);
      window.removeEventListener('keydown', onKey, true);
      el.querySelectorAll('.scan-on, .scan-group-on').forEach((n) =>
        n.classList.remove('scan-on', 'scan-group-on'),
      );
    };
  }, [enabled, seconds, root]);
}
