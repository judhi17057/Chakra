import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { rulesFor, startLadder, stepLadder, type LadderState } from './difficulty';
import { firstGrapheme, letterLink } from './letters';
import { createPromptTimer } from './prompt';
import { seeded, shuffleNotInOrder } from './shuffle';

describe('errorless difficulty ladder', () => {
  const rules = rulesFor('gentle', 3);
  const run = (outcomes: ('independent' | 'prompted')[], from: LadderState = startLadder()) =>
    outcomes.reduce((s, o) => stepLadder(s, o, rules), from);

  it('starts with only the right answer (level 0)', () => {
    expect(startLadder().level).toBe(0);
  });

  it('rises slowly: only after 4 answers on his own in a row', () => {
    expect(run(['independent', 'independent', 'independent']).level).toBe(0);
    expect(run(['independent', 'independent', 'independent', 'independent']).level).toBe(1);
  });

  it('a prompted answer resets the streak, without going down at once', () => {
    const s = run([
      'independent',
      'independent',
      'independent',
      'independent',
      'independent',
      'prompted',
    ]);
    expect(s.level).toBe(1);
    expect(s.streak).toBe(0);
  });

  it('drops back quietly after 2 prompted answers in a row', () => {
    const up = run(Array(4).fill('independent'));
    expect(run(['prompted', 'prompted'], up).level).toBe(0);
  });

  it('never goes below 0 or above the maximum', () => {
    expect(run(Array(10).fill('prompted')).level).toBe(0);
    expect(run(Array(40).fill('independent')).level).toBe(3);
  });

  it('steady mode rises after 3', () => {
    const s = [0, 1, 2].reduce(
      (st) => stepLadder(st, 'independent', rulesFor('steady', 3)),
      startLadder(),
    );
    expect(s.level).toBe(1);
  });
});

describe('gentle prompt timing', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('models the answer once after the wait time', () => {
    const onPrompt = vi.fn();
    const t = createPromptTimer(5000, onPrompt);
    t.arm();
    vi.advanceTimersByTime(4999);
    expect(onPrompt).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1);
    expect(onPrompt).toHaveBeenCalledTimes(1);
    expect(t.fired).toBe(true);
  });

  it('never repeats or nags', () => {
    const onPrompt = vi.fn();
    const t = createPromptTimer(5000, onPrompt);
    t.arm();
    vi.advanceTimersByTime(60_000);
    t.touch();
    vi.advanceTimersByTime(60_000);
    expect(onPrompt).toHaveBeenCalledTimes(1);
  });

  it('restarts the wait when he taps something', () => {
    const onPrompt = vi.fn();
    const t = createPromptTimer(5000, onPrompt);
    t.arm();
    vi.advanceTimersByTime(4000);
    t.touch();
    vi.advanceTimersByTime(4000);
    expect(onPrompt).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1000);
    expect(onPrompt).toHaveBeenCalledTimes(1);
  });

  it('can be re-armed for the next item, and stopped', () => {
    const onPrompt = vi.fn();
    const t = createPromptTimer(5000, onPrompt);
    t.arm();
    vi.advanceTimersByTime(5000);
    t.arm();
    vi.advanceTimersByTime(5000);
    expect(onPrompt).toHaveBeenCalledTimes(2);
    t.arm();
    t.stop();
    vi.advanceTimersByTime(10_000);
    expect(onPrompt).toHaveBeenCalledTimes(2);
  });

  it('a wait of 0 means never prompt', () => {
    const onPrompt = vi.fn();
    const t = createPromptTimer(0, onPrompt);
    t.arm();
    vi.advanceTimersByTime(60_000);
    expect(onPrompt).not.toHaveBeenCalled();
  });
});

describe('letter link', () => {
  it('uses the capital letter in English', () => {
    expect(letterLink('fan', 'en')).toBe('F – fan');
  });
  it('keeps Indian-script letters whole', () => {
    expect(firstGrapheme('पंखा')).toBe('पं');
    expect(firstGrapheme('ପଙ୍ଖା')).toBe('ପ');
    expect(letterLink('পাখা', 'bn')).toBe('পা – পাখা');
  });
});

describe('shuffle for ordering games', () => {
  it('never returns the cards already in order', () => {
    const rand = seeded(42);
    for (let i = 0; i < 200; i++) {
      const items = ['a', 'b', 'c'];
      expect(shuffleNotInOrder(items, rand)).not.toEqual(items);
    }
    expect(shuffleNotInOrder(['a', 'b'], () => 0.99)).toEqual(['b', 'a']);
  });
});
