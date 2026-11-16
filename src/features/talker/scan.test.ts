import { describe, expect, it } from 'vitest';
import { scanSelect, scanStart, scanTick, type ScanState } from './scan';

// groups: strip row (0 buttons right now), 3 grid rows of 4, tabs (4), quick (5)
const sizes = [4, 4, 4, 4, 5, 0];

describe('switch-access scanning', () => {
  it('steps through the groups one at a time and wraps around', () => {
    let s = scanStart();
    const seen = [s.group];
    for (let i = 0; i < 6; i++) {
      s = scanTick(s, sizes);
      seen.push(s.group);
    }
    expect(seen).toEqual([0, 1, 2, 3, 4, 0, 1]); // group 5 is empty, so it is skipped
  });

  it('a press on a group starts stepping through its buttons', () => {
    let s = scanTick(scanStart(), sizes); // group 1
    const chosen = scanSelect(s, sizes);
    expect(chosen.press).toBeUndefined();
    s = chosen.state;
    expect(s).toMatchObject({ mode: 'items', group: 1, item: 0 });
    s = scanTick(s, sizes);
    s = scanTick(s, sizes);
    expect(s.item).toBe(2);
  });

  it('a second press chooses the highlighted button and starts again', () => {
    let s: ScanState = { mode: 'items', group: 2, item: 3, passes: 0 };
    const chosen = scanSelect(s, sizes);
    expect(chosen.press).toEqual([2, 3]);
    s = chosen.state;
    expect(s).toEqual(scanStart());
  });

  it('goes back to the groups after two rounds without a choice (no trap)', () => {
    let s: ScanState = { mode: 'items', group: 0, item: 0, passes: 0 };
    for (let i = 0; i < 7; i++) s = scanTick(s, sizes);
    expect(s.mode).toBe('items');
    s = scanTick(s, sizes);
    expect(s).toMatchObject({ mode: 'groups', group: 0 });
  });

  it('a group with a single button is pressed straight away', () => {
    const one = [1, 4];
    const chosen = scanSelect(scanStart(), one);
    expect(chosen.press).toEqual([0, 0]);
  });

  it('copes with the page changing under it', () => {
    const s: ScanState = { mode: 'items', group: 4, item: 4, passes: 0 };
    // The page now has fewer groups and buttons.
    const after = scanTick(s, [3, 0]);
    expect(after.group).toBe(0);
    expect(scanSelect(scanStart(), [0, 0]).press).toBeUndefined();
  });
});
