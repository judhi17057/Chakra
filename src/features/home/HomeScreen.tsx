/**
 * Child home: his own mela, turning gently, with a few big picture tiles under it.
 * Every ride he builds appears here, so home itself shows how far he has come.
 */
import { lazy, Suspense } from 'react';
import { navigate } from '../../app/router';
import { ChildShell } from '../../components/ChildShell';
import type { TileId } from '../../content/types';
import { useUi } from '../../i18n';
import { tileDrawings } from '../../illustrations/tiles';
import { useMela } from '../../state/mela';
import { checkpoint } from '../../state/session';
import { AVAILABLE_TILES, useSettings } from '../../state/settings';
import { use3D } from '../../three/gl';

const MelaStage = lazy(() => import('../../three/MelaStage'));

/** 3D picture for each tile. */
const TILE_PIC: Partial<Record<TileId, string>> = {
  talk: 'tile-talk',
  words: 'blocks',
  choices: 'tile-choices',
  sentences: 'train',
  trace: 'tile-trace',
};

export function HomeScreen() {
  const ui = useUi();
  const settings = useSettings((s) => s.settings);
  const live = use3D();
  const mela = useMela((s) => s.mela);
  const loaded = useMela((s) => s.loaded);
  const tiles = settings.homeTiles.filter((t) => AVAILABLE_TILES.includes(t));

  return (
    <ChildShell className="home">
      <button
        type="button"
        className="home-mela"
        aria-label={ui.mela.title}
        onClick={() => navigate('/mela')}
        data-testid="open-mela"
      >
        {live && loaded ? (
          <Suspense fallback={null}>
            <MelaStage rides={mela.rides} extras={mela.extras} still={settings.reduceMotion} />
          </Suspense>
        ) : (
          <img className="pic3d" src="./pics/mela.webp" alt="" draggable={false} />
        )}
      </button>
      <nav className={`home-tiles n${tiles.length}`} aria-label={ui.home}>
        {tiles.map((t) => (
          <button
            key={t}
            type="button"
            className={`tile clay ${t}`}
            data-testid={`tile-${t}`}
            onClick={() => {
              // His voice is always available: the session timer never blocks the Talker.
              if (t === 'talk' || !checkpoint()) navigate(`/${t}`);
            }}
          >
            <span className="tile-pic" aria-hidden="true">
              {settings.pictures3d && TILE_PIC[t] ? (
                <img
                  className="pic3d"
                  src={`./pics/${TILE_PIC[t]}.webp`}
                  alt=""
                  draggable={false}
                />
              ) : (
                <svg viewBox="0 0 100 100" className="ill">
                  {tileDrawings[t]()}
                </svg>
              )}
            </span>
            <span className="tile-label">{ui.tiles[t]}</span>
          </button>
        ))}
      </nav>
    </ChildShell>
  );
}
