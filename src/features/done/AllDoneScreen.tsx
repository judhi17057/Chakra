/**
 * "All done": the session time is up. A fan slowly winds down and stops.
 * Calm, no countdown, nothing taken away. A grown-up starts a new session from the
 * parent area (hold the top-right corner). The Talker stays reachable: it is his voice.
 */
import { useEffect } from 'react';
import { navigate } from '../../app/router';
import { sfx, speak } from '../../audio/engine';
import { ChildShell } from '../../components/ChildShell';
import { useLang, useUi } from '../../i18n';
import { Illustration } from '../../illustrations';
import { tileDrawings } from '../../illustrations/tiles';
import { useSettings } from '../../state/settings';

export default function AllDoneScreen() {
  const ui = useUi();
  const lang = useLang();
  const hasTalker = useSettings((s) => s.settings.homeTiles.includes('talk'));
  useEffect(() => {
    const t = setTimeout(() => {
      sfx('chime');
      void speak({ key: 'ui:allDone', text: ui.allDone, lang });
    }, 600);
    return () => clearTimeout(t);
  }, [ui.allDone, lang]);
  return (
    <ChildShell>
      <div className="all-done" data-testid="all-done">
        <div className="fan">
          <Illustration name="fan" />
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
              <svg viewBox="0 0 100 100" className="ill">
                {tileDrawings.talk()}
              </svg>
            </span>
            <span className="tile-label">{ui.tiles.talk}</span>
          </button>
        )}
      </div>
    </ChildShell>
  );
}
