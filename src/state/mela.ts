/**
 * His mela, saved on the device: how much of the wheel is lit, which rides he has built.
 * The rules live in melaRules.ts; this file remembers them and tells the screens.
 */
import { create } from 'zustand';
import { getMeta, setMeta } from '../db/db';
import { logEvent } from './log';
import {
  built,
  earn,
  newMela,
  nextRide,
  type Deed,
  type MelaState,
  type RideId,
} from './melaRules';
import { getProfileId, getSettings } from './settings';

interface MelaStore {
  loaded: boolean;
  mela: MelaState;
  /** What the wheel on screen shows: catches up with `mela` when the bead lands. */
  shown: MelaState;
  /** The latest good thing he did, so a spoke can fly to his wheel. */
  latest: { id: number; from: MelaState } | null;
  /** A ride that has just been built and should land in the mela. */
  arriving: RideId | null;
  load(profileId: string): Promise<void>;
  /** `after`: wait this long before the bead flies, so one thing happens at a time. */
  earn(deed: Deed, item?: string, after?: number): void;
  finishBuild(ride: RideId | null): void;
  arrived(): void;
}

const key = () => `mela:${getProfileId()}`;
const save = (m: MelaState) => void setMeta(key(), m).catch(() => undefined);

/** Words he has just looked at do not count twice in a row (no endless tapping). */
let recent: string[] = [];

export const useMela = create<MelaStore>((set, get) => ({
  loaded: false,
  mela: newMela('fan'),
  shown: newMela('fan'),
  latest: null,
  arriving: null,

  async load(profileId) {
    const stored = await getMeta<MelaState>(`mela:${profileId}`);
    recent = [];
    const mela = stored ?? newMela(getSettings().interest);
    set({ loaded: true, mela, shown: mela, latest: null, arriving: null });
  },

  earn(deed, item, after = 700) {
    if (deed === 'word' && item) {
      if (recent.includes(item)) return;
      recent = [item, ...recent].slice(0, 6);
    }
    const mela = earn(get().mela, deed);
    set({ mela });
    save(mela); // his at once, even if he leaves before the bead has landed
    setTimeout(() => {
      const from = get().shown;
      set({ shown: get().mela, latest: { id: Date.now() + Math.random(), from } });
    }, after);
  },

  finishBuild(ride) {
    const mela = built(get().mela, ride);
    if (mela === get().mela) return;
    set({ mela, shown: mela, arriving: ride });
    save(mela);
    logEvent('mela', 'ride-built', ride ?? 'decoration');
  },

  arrived: () => set({ arriving: null }),
}));

/** The ride he will build next (null once all ten stand: then he earns decorations). */
export const upcomingRide = (): RideId | null =>
  nextRide(useMela.getState().mela, getSettings().interest);
