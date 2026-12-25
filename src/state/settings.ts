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
  /** Live 3D scenes and 3D pictures. Off = the original flat drawings. */
  pictures3d: boolean;
  /** 0 = no limit. */
  sessionMinutes: number;
  /** Seconds of quiet before the app gently shows the answer once. */
  promptWaitSeconds: number;
  /** Text-to-speech speed for normal speech. */
  speechRate: number;
  /** Write: how far the finger may wander from the letter, 1 (tight) – 5 (very wide). */
  tracingTolerance: number;
  /** Write: how loud the app asks him to write, 0–1 (separate from the main volume). */
  askVolume: number;
  /** Write: how many times it asks again when he has not started. */
  writeReminders: number;
  /** Write: how much of the word he writes; 'auto' grows slowly (see WRITE_LEVELS). */
  writeStep: 'auto' | 0 | 1 | 2 | 3 | 4;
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

  // ── Talker ──
  /** Buttons showing now: rows (3–6) and columns (3–8) of the fixed board. */
  talkerRows: number;
  talkerCols: number;
  /**
   * Optional final board size. When bigger than what is showing, buttons are drawn at their
   * final size and place from day one, and hidden places stay empty (0 = same as showing).
   */
  talkerFinalRows: number;
  talkerFinalCols: number;
  /** false = "no-speech mode": the board only speaks when the strip is tapped. */
  talkerSpeakOnTap: boolean;
  /** Parent is modelling: taps are logged as the parent's, with a "Model, don't demand" tip. */
  talkerModelMode: boolean;
  /** Go back to the main words after choosing a word from a folder. */
  talkerAutoHome: boolean;
  /** Switch-access scanning: buttons are highlighted in turn; one tap or switch selects. */
  talkerScan: boolean;
  talkerScanSeconds: number;
}

/** Activities built so far. Others appear in settings as "coming in a later update". */
export const AVAILABLE_TILES: TileId[] = ['talk', 'words', 'choices', 'sentences', 'trace'];
export const ALL_TILES: TileId[] = [
  'talk',
  'words',
  'choices',
  'sentences',
  'trace',
  'play',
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
  pictures3d: true,
  sessionMinutes: 10,
  promptWaitSeconds: 5,
  speechRate: 0.9,
  tracingTolerance: 4,
  askVolume: 1,
  writeReminders: 2,
  writeStep: 'auto',
  difficulty: 'gentle',
  interest: 'fan',
  interestExpansion: 0,
  homeTiles: ['talk', 'words', 'choices', 'sentences', 'trace'],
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
  talkerRows: 4,
  talkerCols: 4,
  talkerFinalRows: 0,
  talkerFinalCols: 0,
  talkerSpeakOnTap: true,
  talkerModelMode: false,
  talkerAutoHome: true,
  talkerScan: false,
  talkerScanSeconds: 1.5,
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
/** A change that has not safely reached the database yet. */
let unsaved: { id: string; settings: Settings } | null = null;
const UNSAVED_KEY = 'chakra.unsaved';

function save(): void {
  const change = unsaved;
  if (!change) return;
  void saveSettings(change.id, change.settings).then(
    () => {
      if (unsaved !== change) return;
      unsaved = null;
      // Safely stored: an older kept copy must never come back later.
      try {
        localStorage.removeItem(UNSAVED_KEY);
      } catch {
        /* nothing was kept */
      }
    },
    () => undefined,
  );
}

/**
 * Leaving the app straight after changing something must not lose the change. A database
 * write can be cut off as the page closes, so the change waits in localStorage instead.
 */
function keepUnsaved(): void {
  if (!unsaved) return;
  try {
    localStorage.setItem(UNSAVED_KEY, JSON.stringify(unsaved));
  } catch {
    /* private mode: the normal save is still on its way */
  }
}
function takeUnsaved(id: string): Settings | undefined {
  try {
    const kept = JSON.parse(localStorage.getItem(UNSAVED_KEY) ?? 'null') as typeof unsaved;
    localStorage.removeItem(UNSAVED_KEY);
    return kept?.id === id ? kept.settings : undefined;
  } catch {
    return undefined;
  }
}
if (typeof window !== 'undefined') {
  window.addEventListener('pagehide', keepUnsaved);
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') keepUnsaved();
  });
}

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
    const kept = takeUnsaved(profile.id);
    if (kept) await saveSettings(profile.id, kept);
    const stored = kept ?? (await loadSettings<Partial<Settings>>(profile.id));
    // The Talker did not exist when these settings were saved: show its tile once.
    if (stored?.homeTiles && !('talkerRows' in stored) && !stored.homeTiles.includes('talk'))
      stored.homeTiles = ['talk', ...stored.homeTiles];
    // The same for Write.
    if (stored?.homeTiles && !('askVolume' in stored) && !stored.homeTiles.includes('trace'))
      stored.homeTiles = [...stored.homeTiles, 'trace'];
    set({ ready: true, profile, settings: { ...DEFAULT_SETTINGS, ...stored } });
  },

  update(patch) {
    const settings = { ...get().settings, ...patch };
    set({ settings });
    const id = get().profile?.id;
    if (!id) return;
    clearTimeout(saveTimer);
    unsaved = { id, settings };
    saveTimer = setTimeout(save, 250);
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
