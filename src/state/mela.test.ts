import { describe, expect, it } from 'vitest';
import {
  built,
  earn,
  litSpokes,
  newMela,
  nextRide,
  PLOTS,
  RIDE_WORD,
  SPOKES,
  WHEEL,
  WORTH,
  type Deed,
  type MelaState,
} from './melaRules';
import { words } from '../content';
import { PICS } from '../illustrations/pics';

const times = (s: MelaState, deed: Deed, n: number) =>
  Array.from({ length: n }).reduce<MelaState>((m) => earn(m, deed), s);

describe('his wheel and his mela', () => {
  it('starts with his favourite already standing', () => {
    expect(newMela('fan').rides).toEqual(['fan']);
    expect(newMela('washer').rides).toEqual(['washer']);
    expect(newMela('any-other-word').rides).toEqual(['giantwheel']);
  });

  it('writing, speaking or a sentence lights a whole spoke; small taps light part of one', () => {
    for (const d of ['wrote', 'said', 'sentence', 'real-life'] as const)
      expect(litSpokes(earn(newMela('fan'), d))).toBe(1);
    expect(litSpokes(times(newMela('fan'), 'word', 3))).toBe(1);
    expect(litSpokes(times(newMela('fan'), 'choice', 2))).toBe(1);
  });

  it('five spokes give one ride to build, and extra effort is kept', () => {
    const s = times(newMela('fan'), 'wrote', SPOKES);
    expect(s.ready).toBe(1);
    expect(litSpokes(s)).toBe(SPOKES);
    const more = earn(s, 'word');
    expect(more.ready).toBe(1);
    expect(more.steps).toBe(WORTH.word);
    expect(litSpokes(built(more, 'giantwheel'))).toBeGreaterThan(0);
  });

  it('never goes down, whatever he does', () => {
    let s = newMela('wheel');
    const total = (m: MelaState) => (m.rides.length + m.extras + m.ready) * WHEEL + m.steps;
    const deeds: Deed[] = ['word', 'choice', 'tried', 'sentence', 'said', 'wrote', 'real-life'];
    for (let i = 0; i < 300; i++) {
      const before = total(s);
      s = earn(s, deeds[i % deeds.length]!);
      expect(total(s)).toBeGreaterThan(before);
      if (i % 9 === 0 && s.ready) {
        const rides = s.rides.length;
        const kept = total(s);
        s = built(s, nextRide(s, 'wheel'));
        expect(total(s)).toBe(kept);
        expect(s.rides.length).toBeGreaterThanOrEqual(rides);
      }
    }
  });

  it('builds all ten rides once each, then decorations', () => {
    let s = newMela('fan');
    for (let i = 0; i < 12; i++) s = built(times(s, 'wrote', SPOKES), nextRide(s, 'fan'));
    expect([...s.rides].sort()).toEqual([...PLOTS].sort());
    expect(s.extras).toBe(3);
    expect(nextRide(s, 'fan')).toBeNull();
  });

  it('cannot build before the wheel is full', () => {
    const s = newMela('fan');
    expect(built(s, 'train')).toBe(s);
  });

  it('every ride is a word with a picture', () => {
    for (const r of PLOTS) {
      expect(
        words.some((w) => w.id === RIDE_WORD[r]),
        r,
      ).toBe(true);
      expect(PICS.has(`ride-${r}`), r).toBe(true);
    }
  });
});
