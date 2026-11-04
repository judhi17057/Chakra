import { describe, expect, it, vi } from 'vitest';
import type { Lang } from '../content/types';
import { createSpeaker, type SpeakContext, type SpeechDeps } from './speech';

const ctx: SpeakContext = {
  activeLang: 'en',
  homeWordAudio: false,
  homeLanguage: 'gu',
  volume: 0.7,
  baseRate: 0.9,
};
const blob = (name: string) => new Blob([name], { type: 'audio/webm' });

function deps(
  opts: {
    recordings?: Record<string, Blob>;
    voices?: Lang[];
    playOk?: boolean;
    ttsOk?: boolean;
  } = {},
) {
  const played: string[] = [];
  const d: SpeechDeps = {
    getRecording: vi.fn(async (key: string, lang: Lang) => opts.recordings?.[`${key}|${lang}`]),
    playBlob: vi.fn(async (b: Blob) => {
      played.push(`rec:${await b.text()}`);
      return opts.playOk ?? true;
    }),
    hasVoice: vi.fn((lang: Lang) => (opts.voices ?? []).includes(lang)),
    speakTTS: vi.fn(async (text: string, lang: Lang) => {
      played.push(`tts:${lang}:${text}`);
      return opts.ttsOk ?? true;
    }),
    onSilent: vi.fn(),
  };
  return { d, played };
}

describe('audio fallback order', () => {
  it('1. plays the parent recording first', async () => {
    const { d, played } = deps({
      recordings: { 'word:water|en': blob('mum-water') },
      voices: ['en'],
    });
    expect(await createSpeaker(d)({ key: 'word:water', text: 'water', lang: 'en' }, ctx)).toBe(
      'recording',
    );
    expect(played).toEqual(['rec:mum-water']);
    expect(d.speakTTS).not.toHaveBeenCalled();
  });

  it('2. uses text-to-speech when there is no recording and a voice exists', async () => {
    const { d, played } = deps({ voices: ['hi'] });
    expect(await createSpeaker(d)({ key: 'word:water', text: 'पानी', lang: 'hi' }, ctx)).toBe(
      'tts',
    );
    expect(played).toEqual(['tts:hi:पानी']);
  });

  it('3. falls back to text only, and tells the parent, when nothing can play', async () => {
    const { d, played } = deps({ voices: ['en'] });
    const req = { key: 'word:water', text: 'ପାଣି', lang: 'or' as Lang };
    expect(await createSpeaker(d)(req, ctx)).toBe('text');
    expect(played).toEqual([]);
    expect(d.onSilent).toHaveBeenCalledWith(req);
  });

  it('never uses a voice for the wrong language', async () => {
    const { d } = deps({ voices: ['en'] });
    await createSpeaker(d)({ key: 'word:water', text: 'પાણી', lang: 'gu' }, ctx);
    expect(d.speakTTS).not.toHaveBeenCalled();
  });

  it('moves on to TTS if a recording fails to play', async () => {
    const { d, played } = deps({
      recordings: { 'word:fan|en': blob('broken') },
      voices: ['en'],
      playOk: false,
    });
    expect(await createSpeaker(d)({ key: 'word:fan', text: 'fan', lang: 'en' }, ctx)).toBe('tts');
    expect(played).toEqual(['rec:broken', 'tts:en:fan']);
  });

  it('moves on to text if TTS fails', async () => {
    const { d } = deps({ voices: ['en'], ttsOk: false });
    expect(await createSpeaker(d)({ key: 'word:fan', text: 'fan', lang: 'en' }, ctx)).toBe('text');
    expect(d.onSilent).toHaveBeenCalled();
  });

  it('home-word audio: English screen, parent’s home-language recording plays for words', async () => {
    const { d, played } = deps({
      recordings: { 'word:water|gu': blob('pani'), 'word:water|en': blob('water') },
      voices: ['en'],
    });
    const home = { ...ctx, homeWordAudio: true, homeLanguage: 'gu' as Lang };
    expect(await createSpeaker(d)({ key: 'word:water', text: 'water', lang: 'en' }, home)).toBe(
      'recording',
    );
    expect(played).toEqual(['rec:pani']);
  });

  it('home-word audio does not apply to sentences or when it is off', async () => {
    const { d, played } = deps({
      recordings: { 'sentence:x|gu': blob('gu-sentence') },
      voices: ['en'],
    });
    const home = { ...ctx, homeWordAudio: true, homeLanguage: 'gu' as Lang };
    await createSpeaker(d)({ key: 'sentence:x', text: 'The fan', lang: 'en' }, home);
    expect(played).toEqual(['tts:en:The fan']);
  });

  it('applies slow speed to both recordings and TTS', async () => {
    const { d } = deps({ voices: ['en'] });
    await createSpeaker(d)({ key: 's', text: 'The fan is spinning', lang: 'en', rate: 0.7 }, ctx);
    expect(d.speakTTS).toHaveBeenCalledWith('The fan is spinning', 'en', {
      rate: 0.7 * 0.9,
      volume: 0.7,
    });
  });
});
