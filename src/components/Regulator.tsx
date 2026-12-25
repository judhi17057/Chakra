/** The speed knob from an Indian ceiling-fan regulator: 0, 1, 2, 3. He is in charge of it. */
import { sfx } from '../audio/engine';
import { useUi } from '../i18n';

export function Regulator({ value, onChange }: { value: number; onChange: (v: number) => void }) {
  const ui = useUi();
  const set = (v: number) => {
    sfx('click');
    onChange(v);
  };
  return (
    <div className="regulator" role="group" aria-label={ui.mela.speed} data-testid="regulator">
      <button
        type="button"
        className="knob"
        aria-label={`${ui.mela.speed} ${(value + 1) % 4}`}
        onClick={() => set((value + 1) % 4)}
        style={{ transform: `rotate(${-120 + value * 80}deg)` }}
      >
        <span />
      </button>
      {[0, 1, 2, 3].map((n) => (
        <button
          key={n}
          type="button"
          className="notch"
          aria-pressed={value === n}
          onClick={() => set(n)}
          data-testid={`speed-${n}`}
        >
          {n}
        </button>
      ))}
    </div>
  );
}
