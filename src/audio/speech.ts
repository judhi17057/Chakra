/**
 * Speech fallback order (the heart of the audio engine, kept pure for testing):
 *
 *   1. the parent's own recording for this item in this language
 *   2. the device's text-to-speech voice for this language, if one exists
 *   3. on-screen text only – and the parent is told (it is listed in the parent area)
 *
 * With "Home-word audio" on (English screens), a parent recording in the home
 * language is tried first for single words, e.g. picture of water, parent says "pani".
 */
import type { Lang } from '../content/types';

export type SpeechSource = 'recording' | 'tts' | 'text';

export interface SpeakRequest {
  /** Item key, e.g. "word:water", "sentence:fan-spinning", "want:water". */
  key: string;
  text: string;
  /** The language `text` is in (may be English when a translation is missing). */
  lang: Lang;
  /** Speed multiplier: 1 = normal, 0.7 = slow. */
  rate?: number;
  /** Louder or softer than the normal volume, 0–1 (used when the app asks him to write). */
  volume?: number;
}

export interface SpeakContext {
  activeLang: Lang;
  homeWordAudio: boolean;
  homeLanguage: Lang;
  volume: number;
  baseRate: number;
}

export interface SpeechDeps {
  getRecording(key: string, lang: Lang): Promise<Blob | undefined>;
  playBlob(blob: Blob, opts: { rate: number; volume: number }): Promise<boolean>;
  hasVoice(lang: Lang): boolean;
  speakTTS(text: string, lang: Lang, opts: { rate: number; volume: number }): Promise<boolean>;
  /** Called when nothing could be played, so the parent can be told. */
  onSilent?(req: SpeakRequest): void;
}

export function createSpeaker(deps: SpeechDeps) {
  return async function speak(req: SpeakRequest, ctx: SpeakContext): Promise<SpeechSource> {
    const rate = req.rate ?? 1;
    const volume = req.volume ?? ctx.volume;

    // 0. Home-word audio: English picture, home-language parent voice (single words only).
    if (
      ctx.homeWordAudio &&
      ctx.activeLang === 'en' &&
      ctx.homeLanguage !== 'en' &&
      req.key.startsWith('word:')
    ) {
      const home = await deps.getRecording(req.key, ctx.homeLanguage);
      if (home && (await deps.playBlob(home, { rate, volume }))) return 'recording';
    }

    // 1. Parent recording.
    const rec = await deps.getRecording(req.key, req.lang);
    if (rec && (await deps.playBlob(rec, { rate, volume }))) return 'recording';

    // 2. Text-to-speech, only if a real voice for this language is installed.
    if (req.text.trim() && deps.hasVoice(req.lang)) {
      const ok = await deps.speakTTS(req.text, req.lang, { rate: rate * ctx.baseRate, volume });
      if (ok) return 'tts';
    }

    // 3. Text only. Never silent without telling the parent.
    deps.onSilent?.(req);
    return 'text';
  };
}
