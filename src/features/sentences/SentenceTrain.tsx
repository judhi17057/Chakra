/**
 * The sentence, shown as a train: each word rides in its own wagon behind the engine.
 * With 3D off it is the flat row of picture cards.
 */
import { lazy, Suspense, useMemo } from 'react';
import type { Card } from '../../content';
import type { Lang } from '../../content/types';
import { useUi } from '../../i18n';
import { getWord } from '../../state/library';
import { useSettings } from '../../state/settings';
import { use3D } from '../../three/gl';
import type { Wagon } from '../../three/TrainStage';
import { SentenceCard } from './SentenceCard';

const TrainStage = lazy(() => import('../../three/TrainStage'));

export interface Slot {
  card: Card | null;
  /** 'in' = on board; otherwise how the waiting place hints at its word. */
  state: 'in' | 'ghost-strong' | 'ghost-faint' | 'ghost-none';
}

const GHOST: Record<Slot['state'], number> = {
  in: 0,
  'ghost-strong': 0.4,
  'ghost-faint': 0.18,
  'ghost-none': 0,
};

interface Props {
  slots: Slot[];
  lang: Lang;
  /** The wagon that softly waits for the next word. */
  waiting?: number | null;
  /** Change this number to make the train drive off with the sentence. */
  trips: number;
  hint?: number | null;
  text?: string;
  onTap?: () => void;
  testId: string;
}

export function SentenceTrain({
  slots,
  lang,
  waiting = null,
  trips,
  hint = null,
  text,
  onTap,
  testId,
}: Props) {
  const ui = useUi();
  const live = use3D();
  const still = useSettings((s) => s.settings.reduceMotion);
  const placed = slots.filter((s) => s.state === 'in').length;
  const wagons = useMemo<Wagon[]>(
    () =>
      slots.map(({ card, state }) => {
        if (!card || state === 'ghost-none') return { card: null, ghost: 0 };
        const word = getWord(card.picture);
        return {
          card: {
            picture: word?.picture ?? card.picture,
            text: card.text,
            type: word?.type ?? 'thing',
          },
          ghost: GHOST[state],
        };
      }),
    [slots],
  );

  if (live)
    return (
      <button
        type="button"
        className="train"
        lang={lang}
        aria-label={
          text ||
          slots
            .filter((s) => s.state === 'in')
            .map((s) => s.card?.text)
            .join(' ') ||
          ui.tiles.sentences
        }
        onClick={onTap}
        data-testid={testId}
        data-placed={placed}
      >
        <Suspense fallback={null}>
          <TrainStage wagons={wagons} waiting={waiting} depart={trips} still={still} />
        </Suspense>
      </button>
    );

  return (
    <div className="strip" onClick={onTap} data-testid={testId} data-placed={placed}>
      {slots.map(({ card, state }, k) =>
        state === 'in' && card ? (
          <SentenceCard key={k} card={card} lang={lang} className="placed" />
        ) : (
          <SentenceCard
            key={k}
            card={card ?? { picture: '', text: '' }}
            lang={lang}
            className={`slot ${state}${hint === k ? ' hint' : ''}`}
            hideText
          />
        ),
      )}
    </div>
  );
}
