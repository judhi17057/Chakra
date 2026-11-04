/**
 * Interest engine rewards: the fan spins up, the wheel rolls across, the washing machine
 * runs a little cycle. Rewards are only ever given – never taken away – and are calm:
 * no confetti, no flashing, soft sound.
 */
import { useEffect } from 'react';
import { create } from 'zustand';
import { sfx } from '../audio/engine';
import type { SoundName } from '../content/types';
import { Illustration } from '../illustrations';
import { getWord } from '../state/library';
import { getSettings, useSettings } from '../state/settings';
import { interestTheme } from './interests';

type Size = 'small' | 'big';

interface RewardState {
  active: { id: number; size: Size } | null;
  give(size?: Size): void;
  clear(): void;
}

export const useReward = create<RewardState>((set) => ({
  active: null,
  give(size = 'small') {
    set({ active: { id: Date.now(), size } });
  },
  clear() {
    set({ active: null });
  },
}));

export function giveReward(size: Size = 'small'): void {
  useReward.getState().give(size);
}

export function RewardLayer() {
  const active = useReward((s) => s.active);
  const clear = useReward((s) => s.clear);
  const interest = useSettings((s) => s.settings.interest);
  const theme = interestTheme(interest);

  useEffect(() => {
    if (!active) return;
    const big = active.size === 'big';
    const seconds = big ? 4.2 : 2.6;
    sfx(theme.sound as SoundName, seconds);
    const chime = setTimeout(() => sfx('chime'), seconds * 1000 - 400);
    const done = setTimeout(clear, (big ? 5 : 3.4) * 1000);
    return () => {
      clearTimeout(chime);
      clearTimeout(done);
    };
  }, [active, theme.sound, clear]);

  if (!active) return null;
  const motion = getWord(theme.picture)?.motion;
  const reduce = getSettings().reduceMotion;
  return (
    <div className={`reward ${active.size} ${theme.style}`} aria-hidden="true" data-testid="reward">
      <div className="reward-pic" key={active.id}>
        <Illustration name={theme.picture} animate={!reduce} mode="loop" motion={motion} />
      </div>
    </div>
  );
}
