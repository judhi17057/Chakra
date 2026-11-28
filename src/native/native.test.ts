import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { backTarget } from './android';

// The Android app part that needs the phone itself cannot run here; these tests cover
// the decisions our code makes around it.

vi.mock('@capacitor/app', () => ({ App: { addListener: vi.fn() } }));

describe('Android Back button', () => {
  it('does nothing on child screens (he cannot leave or jump around by accident)', () => {
    for (const h of ['', '#/', '#/talk', '#/words/food', '#/choices', '#/sentences/fix', '#/done'])
      expect(backTarget(h), h).toBeNull();
  });

  it('steps back through the parent area, then to his home screen', () => {
    expect(backTarget('#/parent/talker')).toBe('/parent');
    expect(backTarget('#/parent/settings')).toBe('/parent');
    expect(backTarget('#/parent')).toBe('/');
  });
});

describe('Android text-to-speech (native voices)', () => {
  const speak = vi.fn(async () => undefined);
  const stop = vi.fn(async () => undefined);

  beforeEach(() => {
    vi.resetModules();
    speak.mockClear();
    (window as unknown as { Capacitor: unknown }).Capacitor = { isNativePlatform: () => true };
    vi.doMock('@capacitor-community/text-to-speech', () => ({
      TextToSpeech: {
        speak,
        stop,
        getSupportedVoices: async () => ({
          voices: [
            {
              lang: 'en-US',
              name: 'English United States',
              voiceURI: 'en-us-x-1',
              localService: true,
              default: false,
            },
            {
              lang: 'gu-IN',
              name: 'Gujarati India',
              voiceURI: 'gu-in-x-net',
              localService: false,
              default: false,
            },
            {
              lang: 'gu-IN',
              name: 'Gujarati India',
              voiceURI: 'gu-in-x-local',
              localService: true,
              default: false,
            },
            {
              lang: 'hi-IN',
              name: 'Hindi India',
              voiceURI: 'hi-in-x-1',
              localService: true,
              default: false,
            },
          ],
        }),
      },
    }));
  });

  afterEach(() => {
    delete (window as unknown as { Capacitor?: unknown }).Capacitor;
    vi.doUnmock('@capacitor-community/text-to-speech');
  });

  async function ready() {
    const tts = await import('../audio/tts');
    const changed = new Promise<void>((r) => tts.onVoicesChanged(() => r()));
    tts.initTTS();
    await changed;
    return tts;
  }

  it('lists the phone’s voices and reports missing languages', async () => {
    const tts = await ready();
    expect(tts.ttsSupported()).toBe(true);
    expect(tts.hasVoice('gu')).toBe(true);
    expect(tts.hasVoice('hi')).toBe(true);
    expect(tts.hasVoice('or')).toBe(false); // listed as missing for the parent
  });

  it('speaks with the chosen on-device voice, by its position in the phone’s list', async () => {
    const tts = await ready();
    await tts.speakTTS('પાણી', 'gu', { rate: 0.9, volume: 0.7 });
    expect(speak).toHaveBeenCalledWith(
      expect.objectContaining({ text: 'પાણી', lang: 'gu-IN', voice: 2, rate: 0.9, volume: 0.7 }),
    );
  });

  it('never reads a language with another language’s voice', async () => {
    const tts = await ready();
    expect(await tts.speakTTS('ପାଣି', 'or', { rate: 1, volume: 1 })).toBe(false);
    expect(speak).not.toHaveBeenCalled();
  });
});
