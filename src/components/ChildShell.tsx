/**
 * Every child screen uses this frame: back button always top-left, his wheel in the middle,
 * the hidden parent corner always top-right. Same layout everywhere.
 */
import type { ReactNode } from 'react';
import { navigate } from '../app/router';
import { useUi } from '../i18n';
import { ChakraMeter } from './ChakraMeter';
import { BackIcon } from './icons';
import { GateCorner } from './ParentGate';

interface Props {
  title?: string;
  /** Where the back button goes. Omit on the home screen. */
  back?: string;
  /** Hide the wheel (while building, and when the mela is closed for the day). */
  noMeter?: boolean;
  className?: string;
  children: ReactNode;
}

export function ChildShell({ title, back, noMeter, className = '', children }: Props) {
  const ui = useUi();
  return (
    <div className={`child play ${className}`} onContextMenu={(e) => e.preventDefault()}>
      <header className="topbar">
        {back ? (
          <button
            type="button"
            className="round-btn"
            aria-label={ui.back}
            onClick={() => navigate(back)}
            data-testid="back"
          >
            <BackIcon />
          </button>
        ) : (
          <span />
        )}
        <div className="topbar-middle">
          {title && <h1>{title}</h1>}
          {!noMeter && <ChakraMeter />}
        </div>
        <GateCorner />
      </header>
      <main className="screen">{children}</main>
    </div>
  );
}
