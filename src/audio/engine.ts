/**
 * Wires the pure speech fallback (speech.ts) to the real device: IndexedDB recordings,
 * the audio element, text-to-speech, the settings and a "played silently" list for parents.
 */
import type { Lang } from '../content/types';
import { getLinkedBlob, getMeta, setMeta } from '../db/db';
import { getProfileId, getSettings } from '../state/settings';
import { hasRecording, recordingLang } from '../state/library';
import { playBlob, stopRecordingPlayback } from './media';
import { playSfx, playSpoke, setSfxVolume } from './sfx';
import { createSpeaker, type SpeakRequest, type SpeechSource } from './speech';
import { cancelTTS, hasVoice, speakTTS } from './tts';

export interface SilentItem {
  key: string;
  lang: Lang;
  text: string;
  ts: number;
}

const SILENT_KEY = 'silent-items';
let silent: SilentItem[] | null = null;

async function rememberSilent(req: SpeakRequest): Promise<void> {
  if (!silent) silent = (await getMeta<SilentItem[]>(SILENT_KEY)) ?? [];
  const id = `${req.key}|${req.lang}`;
  silent = [
    { key: req.key, lang: req.lang, text: req.text, ts: Date.now() },
    ...silent.filter((s) => `${s.key}|${s.lang}` !== id),
  ].slice(0, 200);
  await setMeta(SILENT_KEY, silent);
}

export async function silentItems(): Promise<SilentItem[]> {
  if (!silent) silent = (await getMeta<SilentItem[]>(SILENT_KEY)) ?? [];
  return silent;
}

export async function clearSilentItems(): Promise<void> {
  silent = [];
  await setMeta(SILENT_KEY, silent);
}

const speaker = createSpeaker({
  async getRecording(key, lang) {
    // Avoid a database read when we already know nothing is recorded.
    if (!hasRecording(key, lang)) return undefined;
    return getLinkedBlob(getProfileId(), key, recordingLang(key, lang), 'audio');
  },
  playBlob,
  hasVoice,
  speakTTS,
  onSilent(req) {
    void rememberSilent(req);
  },
});

let generation = 0;

/** Stop anything that is speaking now. */
export function stopSpeech(): void {
  generation++;
  cancelTTS();
  stopRecordingPlayback();
}

function effectiveVolume(): number {
  const s = getSettings();
  return s.muted ? 0 : s.volume;
}

/**
 * Say something, using the fallback order. Returns where the sound came from;
 * 'text' means nothing could be played (show the words clearly instead).
 * A newer call interrupts an older one.
 */
export async function speak(req: SpeakRequest): Promise<SpeechSource> {
  stopSpeech();
  const mine = generation;
  const s = getSettings();
  setSfxVolume(s.volume, s.muted);
  if (s.muted) return 'text';
  const source = await speaker(req, {
    activeLang: s.language,
    homeWordAudio: s.homeWordAudio,
    homeLanguage: s.homeLanguage,
    volume: effectiveVolume(),
    baseRate: s.speechRate,
  });
  return mine === generation ? source : 'recording';
}

/** Speak several things one after another (e.g. slow sentence, then normal speed). */
export async function speakSequence(reqs: SpeakRequest[], gapMs = 500): Promise<SpeechSource[]> {
  const out: SpeechSource[] = [];
  stopSpeech();
  const mine = generation;
  for (const r of reqs) {
    if (mine !== generation) break;
    const s = getSettings();
    if (s.muted) {
      out.push('text');
      continue;
    }
    out.push(
      await speaker(r, {
        activeLang: s.language,
        homeWordAudio: s.homeWordAudio,
        homeLanguage: s.homeLanguage,
        volume: effectiveVolume(),
        baseRate: s.speechRate,
      }),
    );
    if (mine !== generation) break;
    await new Promise((res) => setTimeout(res, gapMs));
  }
  return out;
}

export function sfx(name: Parameters<typeof playSfx>[0], seconds?: number): number {
  const s = getSettings();
  setSfxVolume(s.volume, s.muted);
  return playSfx(name, seconds);
}

/** The note for spoke `n` (1–5); a little tune when the wheel is full. */
export function spokeSound(n: number, full: boolean): void {
  const s = getSettings();
  setSfxVolume(s.volume, s.muted);
  playSpoke(n, full);
}
