/**
 * "All done": the session time is up. Evening comes to his mela: the sky turns soft, the
 * lamps glow and every ride slows down and stops. It is closed for today and will be there
 * tomorrow. Calm, no countdown, nothing taken away. A grown-up starts a new session from
 * the parent area. The Talker stays reachable: it is his voice.
 */
import { lazy, Suspense, useEffect } from 'react';
import { navigate } from '../../app/router';
import { sfx, speak } from '../../audio/engine';
import { ChildShell } from '../../components/ChildShell';
import { useLang, useUi } from '../../i18n';
import { tileDrawings } from '../../illustrations/tiles';
import { useMela } from '../../state/mela';
import { useSettings } from '../../state/settings';
import { use3D } from '../../three/gl';

const MelaStage = lazy(() => import('../../three/MelaStage'));

export default function AllDoneScreen() {
  const ui = useUi();
  const lang = useLang();
  const live = use3D();
  const still = useSettings((s) => s.settings.reduceMotion);
  const pictures3d = useSettings((s) => s.settings.pictures3d);
  const mela = useMela((s) => s.mela);
  const hasTalker = useSettings((s) => s.settings.homeTiles.includes('talk'));
  useEffect(() => {
    const t = setTimeout(() => {
      sfx('chime');
      void speak({ key: 'ui:allDone', text: ui.allDone, lang });
    }, 600);
    return () => clearTimeout(t);
  }, [ui.allDone, lang]);
  return (
    <ChildShell className="evening" noMeter>
      <div className="all-done" data-testid="all-done">
        <div className="evening-mela">
          {live ? (
            <Suspense fallback={null}>
              <MelaStage rides={mela.rides} extras={mela.extras} still={still} dusk />
            </Suspense>
          ) : (
            <img className="pic3d" src="./pics/mela.webp" alt="" />
          )}
        </div>
        <h2 lang={lang}>{ui.allDone}</h2>
        {hasTalker && (
          // Play time is over, but his voice is never taken away.
          <button
            type="button"
            className="tile talk-anyway"
            onClick={() => navigate('/talk')}
            data-testid="done-talk"
          >
            <span className="tile-pic" aria-hidden="true">
              {pictures3d ? (
                <img className="pic3d" src="./pics/tile-talk.webp" alt="" />
              ) : (
                <svg viewBox="0 0 100 100" className="ill">
                  {tileDrawings.talk()}
                </svg>
              )}
            </span>
            <span className="tile-label">{ui.tiles.talk}</span>
          </button>
        )}
      </div>
    </ChildShell>
  );
}
