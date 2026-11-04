/**
 * "All done": the session time is up. A fan slowly winds down and stops.
 * Calm, no countdown, nothing taken away. A grown-up starts a new session from the
 * parent area (hold the top-right corner).
 */
import { useEffect } from 'react';
import { sfx, speak } from '../../audio/engine';
import { ChildShell } from '../../components/ChildShell';
import { useLang, useUi } from '../../i18n';
import { Illustration } from '../../illustrations';

export default function AllDoneScreen() {
  const ui = useUi();
  const lang = useLang();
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
      </div>
    </ChildShell>
  );
}
