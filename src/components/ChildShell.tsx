/**
 * Every child screen uses this frame: back button always top-left, the hidden parent
 * corner always top-right, one calm area in the middle. Same layout everywhere.
 */
import type { ReactNode } from 'react';
import { navigate } from '../app/router';
import { useUi } from '../i18n';
import { BackIcon } from './icons';
import { GateCorner } from './ParentGate';

interface Props {
  title?: string;
  /** Where the back button goes. Omit on the home screen. */
  back?: string;
  children: ReactNode;
}

export function ChildShell({ title, back, children }: Props) {
  const ui = useUi();
  return (
    <div className="child" onContextMenu={(e) => e.preventDefault()}>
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
        {title ? <h1>{title}</h1> : <span />}
        <GateCorner />
      </header>
      <main className="screen">{children}</main>
    </div>
  );
}
