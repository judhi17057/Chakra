/**
 * Gentle prompting: after a quiet wait (default 5 s) the app models the answer ONCE.
 * It never nags or repeats. Any tap restarts the wait until the prompt has happened.
 */
import { useEffect, useMemo, useRef } from 'react';

export interface PromptTimer {
  /** Start (or restart) waiting for a new item. */
  arm(): void;
  /** The child did something: restart the wait if the prompt has not happened yet. */
  touch(): void;
  stop(): void;
  readonly fired: boolean;
}

export function createPromptTimer(waitMs: number, onPrompt: () => void): PromptTimer {
  let timer: ReturnType<typeof setTimeout> | undefined;
  let fired = false;
  let armed = false;
  const schedule = () => {
    clearTimeout(timer);
    timer = setTimeout(() => {
      if (!armed || fired) return;
      fired = true;
      onPrompt();
    }, waitMs);
  };
  return {
    arm() {
      fired = false;
      armed = true;
      if (waitMs > 0) schedule();
    },
    touch() {
      if (armed && !fired && waitMs > 0) schedule();
    },
    stop() {
      armed = false;
      clearTimeout(timer);
    },
    get fired() {
      return fired;
    },
  };
}

/**
 * React hook: re-arms whenever `itemKey` changes, stops when `active` is false.
 * Returns the timer so the screen can call touch() on taps and read `fired`.
 */
export function usePrompt(
  waitSeconds: number,
  itemKey: string,
  active: boolean,
  onPrompt: () => void,
): PromptTimer {
  const cb = useRef(onPrompt);
  useEffect(() => {
    cb.current = onPrompt;
  });
  const timer = useMemo(
    () => createPromptTimer(waitSeconds * 1000, () => cb.current()),
    [waitSeconds],
  );
  useEffect(() => {
    if (active) timer.arm();
    else timer.stop();
    return () => timer.stop();
  }, [timer, itemKey, active]);
  return timer;
}
