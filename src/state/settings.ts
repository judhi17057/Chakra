/**
 * Settings for the active child profile, kept in a small Zustand store and saved to
 * IndexedDB. Only the active profile id lives in localStorage (to start quickly).
 */
import { create } from 'zustand';
import type { CategoryId, Lang, TileId } from '../content/types';
import {
  listProfiles,
  loadSettings,
  newId,
  saveProfile,
  saveSettings,
  type Profile,
} from '../db/db';

export interface Settings {
  /** The ONE language used on child screens. */
  language: Lang;
  /** English pictures and labels, but the parent's home-language recording plays. */
  homeWordAudio: boolean;
  homeLanguage: Lang;
  volume: number;
  muted: boolean;
  reduceMotion: boolean;
  /** 0 = no limit. */
  sessionMinutes: number;
  /** Seconds of quiet before the app gently shows the answer once. */
  promptWaitSeconds: number;
  /** Text-to-speech speed for normal speech. */
  speechRate: number;
  /** For Trace (later phase): how far the finger may wander, 1 (tight) – 5 (very wide). */
  tracingTolerance: number;
  /** How quickly games get harder: 'gentle' needs more successes first. */
  difficulty: 'gentle' | 'steady';
  /** Current favourite: 'fan', 'wheel', 'washer' or any word id. */
  interest: string;
  /** How many related words are added to My favourites. */
  interestExpansion: number;
  homeTiles: TileId[];
  wordCategories: CategoryId[];
  /** Extra words starred into My favourites. */
  starred: string[];
  showLetterLink: boolean;
  usePhotos: boolean;
  sentenceLevel: 2 | 3 | 4;
  choicesParentMode: boolean;
  /** Parent quick-start steps ticked off. */
  quickStart: string[];
}

/** Activities built so far. Others appear in settings as "coming in a later update". */
export const AVAILABLE_TILES: TileId[] = ['words', 'choices', 'sentences'];
export const ALL_TILES: TileId[] = [
  'talk',
  'words',
  'choices',
  'sentences',
  'play',
  'trace',
  'things',
  'day',
];
export const ALL_CATEGORIES: CategoryId[] = [
  'favourites',
  'food',
  'home',
  'toys',
  'body',
  'people',
  'animals',
  'vehicles',
  'places',
  'actions',
  'describe',
  'feelings',
];

export const DEFAULT_SETTINGS: Settings = {
  language: 'en',
  homeWordAudio: false,
  homeLanguage: 'gu',
  volume: 0.7,
  muted: false,
  reduceMotion: false,
  sessionMinutes: 10,
  promptWaitSeconds: 5,
  speechRate: 0.9,
  tracingTolerance: 4,
  difficulty: 'gentle',
  interest: 'fan',
  interestExpansion: 0,
  homeTiles: ['words', 'choices', 'sentences'],
  wordCategories: [
    'favourites',
    'food',
    'home',
    'people',
    'animals',
    'vehicles',
    'actions',
    'feelings',
  ],
  starred: [],
  showLetterLink: true,
  usePhotos: true,
  sentenceLevel: 2,
  choicesParentMode: false,
  quickStart: [],
};

const PROFILE_KEY = 'chakra.activeProfile';

function readActiveId(): string | null {
  try {
    return localStorage.getItem(PROFILE_KEY);
  } catch {
    return null;
  }
}

function writeActiveId(id: string): void {
  try {
    localStorage.setItem(PROFILE_KEY, id);
  } catch {
    /* private mode: fine, we fall back to the first profile */
  }
}

interface SettingsState {
  ready: boolean;
  profile: Profile | null;
  settings: Settings;
  init(): Promise<void>;
  update(patch: Partial<Settings>): void;
  updateProfile(patch: Partial<Omit<Profile, 'id'>>): Promise<void>;
}

let saveTimer: ReturnType<typeof setTimeout> | undefined;

export const useSettings = create<SettingsState>((set, get) => ({
  ready: false,
  profile: null,
  settings: DEFAULT_SETTINGS,

  async init() {
    let profiles = await listProfiles();
    if (!profiles.length) {
      const first: Profile = {
        id: newId('profile'),
        name: '',
        pronoun: 'he',
        createdAt: Date.now(),
      };
      await saveProfile(first);
      profiles = [first];
    }
    const wanted = readActiveId();
    const profile = profiles.find((p) => p.id === wanted) ?? profiles[0]!;
    writeActiveId(profile.id);
    const stored = await loadSettings<Partial<Settings>>(profile.id);
    set({ ready: true, profile, settings: { ...DEFAULT_SETTINGS, ...stored } });
  },

  update(patch) {
    const settings = { ...get().settings, ...patch };
    set({ settings });
    const id = get().profile?.id;
    if (!id) return;
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => void saveSettings(id, settings), 250);
  },

  async updateProfile(patch) {
    const p = get().profile;
    if (!p) return;
    const next = { ...p, ...patch };
    await saveProfile(next);
    set({ profile: next });
  },
}));

/** Read settings outside React. */
export const getSettings = () => useSettings.getState().settings;
export const getProfileId = () => useSettings.getState().profile?.id ?? 'none';
