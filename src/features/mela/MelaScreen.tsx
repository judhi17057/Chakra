/**
 * My mela: walk round the island, visit any ride, say its name, choose its speed. Every
 * ride stands in the same place for ever.
 */
import { lazy, Suspense, useEffect, useMemo, useState } from 'react';
import { sfx, speak } from '../../audio/engine';
import { ChildShell } from '../../components/ChildShell';
import { NextIcon, PrevIcon } from '../../components/icons';
import { Pic } from '../../components/Pic';
import { Regulator } from '../../components/Regulator';
import type { SoundName } from '../../content/types';
import { useLang, useUi } from '../../i18n';
import { getWord, useWordLabelOf } from '../../state/library';
import { useMela } from '../../state/mela';
import { PLOTS, RIDE_WORD, type RideId } from '../../state/melaRules';
import { useSettings } from '../../state/settings';
import { use3D } from '../../three/gl';

const MelaStage = lazy(() => import('../../three/MelaStage'));

export default function MelaScreen() {
  const ui = useUi();
  const lang = useLang();
  const still = useSettings((s) => s.settings.reduceMotion);
  const live = use3D();
  const mela = useMela((s) => s.mela);
  const [arriving] = useState(() => useMela.getState().arriving);
  const [focus, setFocus] = useState<RideId | null>(arriving);
  const [speed, setSpeed] = useState(1);
  const labelOf = useWordLabelOf();
  useEffect(() => useMela.getState().arrived(), []);

  // Visit rides in the order they stand on the island.
  const standing = useMemo(() => PLOTS.filter((p) => mela.rides.includes(p)), [mela.rides]);

  const visit = (id: RideId | null) => {
    setFocus(id);
    if (!id) return;
    setSpeed((v) => v || 1);
    const w = RIDE_WORD[id];
    const l = labelOf(w, lang);
    sfx((getWord(w)?.sound ?? 'hum') as SoundName, 2.4);
    void speak({ key: `word:${w}`, text: l.text, lang: l.lang });
  };
  const step = (d: number) => {
    const i = focus ? standing.indexOf(focus) : d > 0 ? -1 : 0;
    visit(standing[(i + d + standing.length) % standing.length] ?? null);
  };
  const name = focus ? labelOf(RIDE_WORD[focus], lang) : null;

  return (
    <ChildShell title={ui.mela.title} back="/">
      <div
        className="mela"
        data-testid="mela"
        data-rides={mela.rides.length}
        data-focus={focus ?? ''}
      >
        <div className="mela-stage">
          {live ? (
            <Suspense fallback={null}>
              <MelaStage
                rides={mela.rides}
                extras={mela.extras}
                still={still}
                arriving={arriving}
                focus={focus}
                speed={speed}
                onPick={visit}
              />
            </Suspense>
          ) : (
            <div className="flat-mela">
              {standing.map((r) => (
                <button
                  key={r}
                  type="button"
                  className={r === focus ? 'on' : ''}
                  onClick={() => visit(r)}
                  aria-label={labelOf(RIDE_WORD[r], lang).text}
                >
                  <Pic name={`ride-${r}`} />
                </button>
              ))}
            </div>
          )}
        </div>
        <div className="mela-dock">
          <div className="mela-name">
            <button
              type="button"
              className="round-btn"
              aria-label={ui.previous}
              onClick={() => step(-1)}
              data-testid="prev"
            >
              <PrevIcon />
            </button>
            <p className="word-label" lang={name?.lang} data-testid="ride-name">
              {name?.text}
            </p>
            <button
              type="button"
              className="round-btn accent"
              aria-label={ui.next}
              onClick={() => step(1)}
              data-testid="next"
            >
              <NextIcon />
            </button>
          </div>
          <div className={focus ? '' : 'waiting'}>
            <Regulator value={speed} onChange={setSpeed} />
          </div>
        </div>
      </div>
    </ChildShell>
  );
}
