/**
 * Device text-to-speech. We only speak a language when the device really has a voice
 * for it – otherwise a Gujarati word read by an English voice would sound wrong.
 * Missing voices are listed in the parent area.
 *
 * In a browser this uses the Web Speech API. Inside the Android app the WebView has no
 * speech, so it uses the phone's own Android text-to-speech engine through a small
 * native plugin (loaded only in the app).
 */
import { languageInfo } from '../content';
import type { Lang } from '../content/types';
import { isNativeApp } from '../native/platform';

type NativeTTS = typeof import('@capacitor-community/text-to-speech').TextToSpeech;
let nativeTTS: NativeTTS | null = null;
/** Position of each native voice in the plugin's list (it selects voices by index). */
const nativeIndex = new Map<SpeechSynthesisVoice, number>();

let voices: SpeechSynthesisVoice[] = [];
const listeners = new Set<() => void>();
let current: SpeechSynthesisUtterance | null = null;

export function ttsSupported(): boolean {
  if (nativeTTS) return true;
  return (
    typeof window !== 'undefined' &&
    'speechSynthesis' in window &&
    typeof window.SpeechSynthesisUtterance !== 'undefined'
  );
}

const norm = (tag: string) => tag.replace('_', '-').toLowerCase();

/** Best voice for a language: exact tag first, then same base language; on-device voices preferred. */
export function pickVoice(
  lang: Lang,
  list: SpeechSynthesisVoice[] = voices,
): SpeechSynthesisVoice | null {
  const wanted = languageInfo(lang).ttsLangs.map(norm);
  const score = (v: SpeechSynthesisVoice): number => {
    const tag = norm(v.lang);
    const exact = wanted.indexOf(tag);
    const base = wanted.findIndex((w) => w.split('-')[0] === tag.split('-')[0]);
    if (exact < 0 && base < 0) return -1;
    let s = exact >= 0 ? 100 - exact * 10 : 50 - base;
    if (v.localService) s += 5;
    return s;
  };
  let best: SpeechSynthesisVoice | null = null;
  let bestScore = -1;
  for (const v of list) {
    const s = score(v);
    if (s > bestScore) {
      best = v;
      bestScore = s;
    }
  }
  return bestScore >= 0 ? best : null;
}

export function hasVoice(lang: Lang): boolean {
  return pickVoice(lang) !== null;
}

async function initNativeTTS(): Promise<void> {
  try {
    const mod = await import('@capacitor-community/text-to-speech');
    nativeTTS = mod.TextToSpeech;
    const { voices: list } = await nativeTTS.getSupportedVoices();
    nativeIndex.clear();
    voices = list.map((v, i) => {
      const voice = { ...v } as SpeechSynthesisVoice;
      nativeIndex.set(voice, i);
      return voice;
    });
  } catch {
    voices = [];
  }
  listeners.forEach((l) => l());
}

export function initTTS(): void {
  if (isNativeApp()) {
    void initNativeTTS();
    return;
  }
  if (!ttsSupported()) return;
  const refresh = () => {
    voices = window.speechSynthesis.getVoices();
    listeners.forEach((l) => l());
  };
  refresh();
  window.speechSynthesis.addEventListener?.('voiceschanged', refresh);
}

export function onVoicesChanged(fn: () => void): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export interface VoiceStatus {
  lang: Lang;
  voice: string | null;
  onDevice: boolean;
}

export function voiceStatus(langs: Lang[]): VoiceStatus[] {
  return langs.map((lang) => {
    const v = pickVoice(lang);
    return { lang, voice: v ? `${v.name} (${v.lang})` : null, onDevice: !!v?.localService };
  });
}

export function cancelTTS(): void {
  if (nativeTTS) void nativeTTS.stop().catch(() => undefined);
  else if (ttsSupported()) window.speechSynthesis.cancel();
  current = null;
}

/** Android app: speak with the phone's own voice. */
function speakNative(
  text: string,
  voice: SpeechSynthesisVoice,
  opts: { rate: number; volume: number },
) {
  const tts = nativeTTS!;
  const rate = Math.min(1.5, Math.max(0.4, opts.rate));
  return new Promise<boolean>((resolve) => {
    let done = false;
    const finish = (ok: boolean) => {
      if (done) return;
      done = true;
      clearTimeout(guard);
      resolve(ok);
    };
    // If speech is interrupted the plugin never answers, so do not wait forever.
    const guard = setTimeout(() => finish(true), 1500 + (text.length * 160) / rate);
    tts
      .speak({
        text,
        lang: voice.lang,
        voice: nativeIndex.get(voice) ?? -1,
        rate,
        pitch: 1,
        volume: Math.min(1, Math.max(0, opts.volume)),
        queueStrategy: 0,
      })
      .then(
        () => finish(true),
        () => finish(false),
      );
  });
}

/** Speak and resolve when finished. Resolves false if the voice fails. */
export function speakTTS(
  text: string,
  lang: Lang,
  opts: { rate: number; volume: number },
): Promise<boolean> {
  if (!ttsSupported()) return Promise.resolve(false);
  const voice = pickVoice(lang);
  if (!voice) return Promise.resolve(false);
  if (nativeTTS) return speakNative(text, voice, opts);
  return new Promise((resolve) => {
    const synth = window.speechSynthesis;
    synth.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.voice = voice;
    u.lang = voice.lang;
    u.rate = Math.min(1.5, Math.max(0.4, opts.rate));
    u.volume = Math.min(1, Math.max(0, opts.volume));
    u.pitch = 1;
    current = u;
    let done = false;
    const finish = (ok: boolean) => {
      if (done) return;
      done = true;
      clearTimeout(guard);
      if (current === u) current = null;
      resolve(ok);
    };
    // Some Android builds never fire "end"; give up after a generous time.
    const guard = setTimeout(() => finish(true), 1500 + (text.length * 160) / u.rate);
    u.onend = () => finish(true);
    u.onerror = (e) => finish(e.error === 'interrupted' || e.error === 'canceled');
    synth.speak(u);
  });
}
