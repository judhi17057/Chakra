import { describe, expect, it } from 'vitest';
import { pickVoice } from './tts';

const v = (lang: string, name = lang, localService = true) =>
  ({ lang, name, localService, default: false, voiceURI: name }) as SpeechSynthesisVoice;

describe('voice detection', () => {
  it('prefers Indian English, then other English', () => {
    expect(pickVoice('en', [v('en-US'), v('en-IN')])?.lang).toBe('en-IN');
    expect(pickVoice('en', [v('en-US')])?.lang).toBe('en-US');
  });

  it('accepts Android style tags (hi_IN)', () => {
    expect(pickVoice('hi', [v('hi_IN')])?.lang).toBe('hi_IN');
  });

  it('finds Bengali from Bangladesh when Indian Bengali is missing', () => {
    expect(pickVoice('bn', [v('bn-BD')])?.lang).toBe('bn-BD');
  });

  it('returns null when there is no voice for the language (so it is reported as missing)', () => {
    expect(pickVoice('or', [v('en-IN'), v('hi-IN')])).toBeNull();
    expect(pickVoice('gu', [])).toBeNull();
  });

  it('prefers on-device voices', () => {
    expect(pickVoice('ta', [v('ta-IN', 'net', false), v('ta-IN', 'local', true)])?.name).toBe(
      'local',
    );
  });
});
