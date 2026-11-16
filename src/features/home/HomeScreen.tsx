/**
 * Child home screen: a few big picture tiles. The parent chooses which tiles show
 * (start with 3–4). Same screen, same places, every time.
 */
import { navigate } from '../../app/router';
import { ChildShell } from '../../components/ChildShell';
import { useUi } from '../../i18n';
import { tileDrawings } from '../../illustrations/tiles';
import { checkpoint } from '../../state/session';
import { AVAILABLE_TILES, useSettings } from '../../state/settings';

export function HomeScreen() {
  const ui = useUi();
  const tiles = useSettings((s) => s.settings.homeTiles).filter((t) => AVAILABLE_TILES.includes(t));

  return (
    <ChildShell>
      <nav className="tile-grid" aria-label={ui.home}>
        {tiles.map((t) => {
          const draw = tileDrawings[t];
          return (
            <button
              key={t}
              type="button"
              className="tile"
              data-testid={`tile-${t}`}
              onClick={() => {
                // His voice is always available: the session timer never blocks the Talker.
                if (t === 'talk' || !checkpoint()) navigate(`/${t}`);
              }}
            >
              <span className="tile-pic" aria-hidden="true">
                <svg viewBox="0 0 100 100" className="ill">
                  {draw()}
                </svg>
              </span>
              <span className="tile-label">{ui.tiles[t]}</span>
            </button>
          );
        })}
      </nav>
    </ChildShell>
  );
}
