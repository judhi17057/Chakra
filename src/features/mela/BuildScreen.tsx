/**
 * He filled his wheel, so he builds a ride: five pieces, counted aloud as each one flies
 * into place. Then HE switches it on, chooses the speed, and takes it to his mela.
 */
import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { navigate } from '../../app/router';
import { sfx, speak } from '../../audio/engine';
import { ChildShell } from '../../components/ChildShell';
import { Pic } from '../../components/Pic';
import { Regulator } from '../../components/Regulator';
import type { SoundName } from '../../content/types';
import { useLang, useUi } from '../../i18n';
import { usePrompt } from '../../learning/prompt';
import { getWord, wordLabel } from '../../state/library';
import { upcomingRide, useMela } from '../../state/mela';
import { RIDE_WORD, SPOKES } from '../../state/melaRules';
import { useSettings } from '../../state/settings';
import { use3D } from '../../three/gl';

const YardStage = lazy(() => import('../../three/YardStage'));

export default function BuildScreen() {
  const ui = useUi();
  const lang = useLang();
  const still = useSettings((s) => s.settings.reduceMotion);
  const wait = useSettings((s) => s.settings.promptWaitSeconds);
  const live = use3D();
  const ready = useMela((s) => s.mela.ready);
  const finish = useMela((s) => s.finishBuild);
  const [ride] = useState(upcomingRide);
  const [canBuild] = useState(ready > 0);
  const [placed, setPlaced] = useState(0);
  const [speed, setSpeed] = useState(0);
  const [hint, setHint] = useState(0);
  const saved = useRef(false);
  const done = placed >= SPOKES;
  const word = ride ? RIDE_WORD[ride] : 'mela';
  const label = wordLabel(word, lang);

  // Nothing to build yet, or all ten rides stand (then a decoration goes straight in).
  useEffect(() => {
    if (canBuild && ride) return;
    if (canBuild && !saved.current) {
      saved.current = true;
      finish(null);
    }
    navigate('/mela', { replace: true });
  }, [canBuild, ride, finish]);

  const prompt = usePrompt(wait, `piece-${placed}`, !!ride && canBuild && !done, () =>
    setHint((h) => h + 1),
  );

  const place = () => {
    if (placed >= SPOKES) return;
    prompt.touch();
    const n = placed + 1;
    setPlaced(n);
    setTimeout(() => sfx('snap'), still ? 0 : 900);
    if (n < SPOKES) {
      void speak({ key: `number:${n}`, text: String(n), lang });
      return;
    }
    // The ride is his the moment the last piece goes in, whatever happens next.
    if (!saved.current && ride) {
      saved.current = true;
      finish(ride);
    }
    void speak({ key: `number:${n}`, text: String(n), lang });
    setTimeout(
      () => {
        setSpeed(1);
        sfx('chime');
        sfx((getWord(word)?.sound ?? 'hum') as SoundName, 3);
        void speak({ key: `word:${word}`, text: label.text, lang: label.lang });
      },
      still ? 700 : 1700,
    );
  };

  if (!ride || !canBuild) return <ChildShell back="/">{null}</ChildShell>;
  return (
    <ChildShell title={done ? label.text : ui.mela.build} back="/" noMeter>
      <div className="yard" data-testid="yard" data-placed={placed}>
        <div className="yard-stage">
          {live ? (
            <Suspense fallback={null}>
              <YardStage
                ride={ride}
                still={still}
                placed={placed}
                hint={hint}
                speed={speed}
                onPiece={place}
              />
            </Suspense>
          ) : (
            <div className={`flat-ride p${placed}`}>
              <Pic name={`ride-${ride}`} />
            </div>
          )}
        </div>
        {!done ? (
          <div className="pieces" role="group" aria-label={ui.mela.build}>
            {Array.from({ length: SPOKES }, (_, i) => (
              <button
                key={i}
                type="button"
                className={`piece c${i}${i < placed ? ' in' : ''}${i === placed && hint > 0 ? ' hint' : ''}`}
                onClick={place}
                disabled={i < placed}
                aria-label={String(i + 1)}
                data-testid={`piece-${i + 1}`}
              >
                {i + 1}
              </button>
            ))}
          </div>
        ) : (
          <div className="ride-controls">
            <Regulator
              value={speed}
              onChange={(v) => {
                setSpeed(v);
                if (v) sfx((getWord(word)?.sound ?? 'hum') as SoundName, 2.4);
              }}
            />
            <button
              type="button"
              className="go-mela"
              onClick={() => navigate('/mela', { replace: true })}
              data-testid="to-mela"
              aria-label={ui.mela.title}
            >
              <Pic name="mela" />
              <span>{ui.mela.title}</span>
            </button>
          </div>
        )}
      </div>
    </ChildShell>
  );
}
