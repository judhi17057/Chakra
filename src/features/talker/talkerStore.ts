/** What is on the Talker right now: the message strip and which page is open. */
import { create } from 'zustand';
import type { CategoryId } from '../../content/types';
import type { Chip } from './board';

export type TalkerPage =
  'core' | 'favourites' | 'more' | 'phrases' | `folder:${Exclude<CategoryId, 'favourites'>}`;

interface TalkerState {
  chips: Chip[];
  page: TalkerPage;
  add(chip: Chip): void;
  undo(): void;
  clear(): void;
  go(page: TalkerPage): void;
}

/** Kept while the app is open, so his message is still there if he looks at something else. */
export const useTalker = create<TalkerState>((set) => ({
  chips: [],
  page: 'core',
  add: (chip) => set((s) => ({ chips: [...s.chips, chip] })),
  undo: () => set((s) => ({ chips: s.chips.slice(0, -1) })),
  clear: () => set({ chips: [] }),
  go: (page) => set({ page }),
}));
