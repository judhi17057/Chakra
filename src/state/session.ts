/**
 * Session length. When time is up, the app finishes the current item first and then
 * shows a calm "all done" screen. Nothing is ever cut off mid-activity.
 */
import { create } from 'zustand';
import { navigate } from '../app/router';
import { getSettings } from './settings';

interface SessionState {
  startedAt: number;
  ended: boolean;
  restart(): void;
}

export const useSession = create<SessionState>((set) => ({
  startedAt: Date.now(),
  ended: false,
  restart() {
    set({ startedAt: Date.now(), ended: false });
  },
}));

export function sessionOver(now = Date.now()): boolean {
  const minutes = getSettings().sessionMinutes;
  if (!minutes) return false;
  return now - useSession.getState().startedAt >= minutes * 60_000;
}

/**
 * Call between items (next word, next choice, after a sentence is finished).
 * Returns true when the session ended and the all-done screen is showing.
 */
export function checkpoint(): boolean {
  if (useSession.getState().ended || sessionOver()) {
    useSession.setState({ ended: true });
    navigate('/done', { replace: true });
    return true;
  }
  return false;
}
