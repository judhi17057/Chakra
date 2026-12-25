/** The "next" arrow. When his wheel is full it becomes his new ride, ready to build. */
import { navigate } from '../app/router';
import { useUi } from '../i18n';
import { upcomingRide, useMela } from '../state/mela';
import { NextIcon } from './icons';
import { Pic } from './Pic';

export function BuildNow() {
  const ui = useUi();
  const ready = useMela((s) => s.shown.ready > 0);
  if (!ready) return null;
  const ride = upcomingRide();
  return (
    <button
      type="button"
      className="build-now"
      onClick={() => navigate('/build')}
      aria-label={ui.mela.build}
      data-testid="build-now"
    >
      <Pic name={ride ? `ride-${ride}` : 'mela'} />
    </button>
  );
}

export function NextButton({ onNext }: { onNext: () => void }) {
  const ui = useUi();
  const ready = useMela((s) => s.shown.ready > 0);
  if (ready) return <BuildNow />;
  return (
    <button
      type="button"
      className="round-btn accent"
      aria-label={ui.next}
      onClick={onNext}
      data-testid="next"
    >
      <NextIcon />
    </button>
  );
}
