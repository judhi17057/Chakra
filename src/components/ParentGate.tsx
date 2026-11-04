/**
 * Hidden parent area entrance: press and hold the top-right corner for 3 seconds,
 * then answer a simple adult sum. The child never sees a settings button.
 */
import { useEffect, useRef, useState } from 'react';
import { navigate } from '../app/router';
import { HOLD_MS, makeGateQuestion, type GateQuestion } from './parentGate';

export function GateCorner() {
  const [holding, setHolding] = useState(false);
  const [question, setQuestion] = useState<GateQuestion | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const start = () => {
    clearTimeout(timer.current);
    setHolding(true);
    timer.current = setTimeout(() => {
      setHolding(false);
      setQuestion(makeGateQuestion());
    }, HOLD_MS);
  };
  const cancel = () => {
    clearTimeout(timer.current);
    setHolding(false);
  };
  useEffect(() => {
    return () => clearTimeout(timer.current);
  }, []);

  return (
    <>
      <button
        type="button"
        className={`gate-corner${holding ? ' holding' : ''}`}
        aria-label="Parent area: press and hold for 3 seconds"
        data-testid="gate-corner"
        onPointerDown={start}
        onPointerUp={cancel}
        onPointerLeave={cancel}
        onPointerCancel={cancel}
        onKeyDown={(e) => {
          if ((e.key === 'Enter' || e.key === ' ') && !e.repeat) {
            e.preventDefault();
            start();
          }
        }}
        onKeyUp={cancel}
        onContextMenu={(e) => e.preventDefault()}
      >
        <span className="hold-ring" />
      </button>
      {question && (
        <GateDialog
          q={question}
          onClose={() => setQuestion(null)}
          onRetry={() => setQuestion(makeGateQuestion())}
        />
      )}
    </>
  );
}

function GateDialog({
  q,
  onClose,
  onRetry,
}: {
  q: GateQuestion;
  onClose: () => void;
  onRetry: () => void;
}) {
  const first = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    first.current?.focus();
  }, [q]);
  return (
    <div className="gate-backdrop" role="presentation" onClick={onClose}>
      <div
        className="gate"
        role="dialog"
        aria-modal="true"
        aria-labelledby="gate-title"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 id="gate-title">For grown-ups</h2>
        <p>
          Tap the answer to{' '}
          <strong data-testid="gate-sum">
            {q.a} + {q.b}
          </strong>
        </p>
        <div className="answers">
          {q.options.map((n, i) => (
            <button
              key={n}
              ref={i === 0 ? first : undefined}
              type="button"
              onClick={() => {
                if (n === q.answer) {
                  onClose();
                  navigate('/parent');
                } else {
                  onRetry();
                }
              }}
            >
              {n}
            </button>
          ))}
        </div>
        <button type="button" className="btn" onClick={onClose}>
          Close
        </button>
      </div>
    </div>
  );
}
