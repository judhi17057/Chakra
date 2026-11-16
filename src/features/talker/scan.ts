/**
 * Switch-access scanning (optional). For children who cannot point: groups of buttons
 * (the strip, each grid row, the tabs, the quick buttons) are highlighted one after
 * another. One tap anywhere, or a Bluetooth switch (Space / Enter), chooses the group;
 * then its buttons are highlighted in turn and the next tap presses one.
 *
 * Pure state machine here; the screen feeds it ticks and selections.
 */

export interface ScanState {
  mode: 'groups' | 'items';
  group: number;
  item: number;
  /** Times we went through the items of a group without a choice. */
  passes: number;
}

export const scanStart = (): ScanState => ({ mode: 'groups', group: 0, item: 0, passes: 0 });

/** `sizes[g]` = number of buttons in group g. Groups with no buttons are skipped. */
function nextGroup(from: number, sizes: readonly number[]): number {
  for (let step = 1; step <= sizes.length; step++) {
    const g = (from + step) % sizes.length;
    if ((sizes[g] ?? 0) > 0) return g;
  }
  return from;
}

/** Keep the state valid when the page changed under it. */
export function scanNormalise(state: ScanState, sizes: readonly number[]): ScanState {
  if (!sizes.some((n) => n > 0)) return scanStart();
  let s = state;
  if (s.group >= sizes.length || (sizes[s.group] ?? 0) === 0)
    s = { mode: 'groups', group: nextGroup(-1, sizes), item: 0, passes: 0 };
  if (s.mode === 'items' && s.item >= (sizes[s.group] ?? 0)) s = { ...s, item: 0 };
  return s;
}

/** Time passed: move the highlight on. */
export function scanTick(state: ScanState, sizes: readonly number[], maxPasses = 2): ScanState {
  const s = scanNormalise(state, sizes);
  if (s.mode === 'groups') return { ...s, group: nextGroup(s.group, sizes) };
  const count = sizes[s.group] ?? 0;
  const item = s.item + 1;
  if (item < count) return { ...s, item };
  const passes = s.passes + 1;
  // Nothing chosen after a couple of rounds: step back out to the groups.
  if (passes >= maxPasses) return { mode: 'groups', group: s.group, item: 0, passes: 0 };
  return { ...s, item: 0, passes };
}

export interface ScanChoice {
  state: ScanState;
  /** Set when a button should be pressed: [group, item]. */
  press?: [number, number];
}

/** The switch was pressed. */
export function scanSelect(state: ScanState, sizes: readonly number[]): ScanChoice {
  const s = scanNormalise(state, sizes);
  const count = sizes[s.group] ?? 0;
  if (count === 0) return { state: s };
  if (s.mode === 'groups') {
    // A group with a single button is pressed straight away.
    if (count === 1) return { state: scanStart(), press: [s.group, 0] };
    return { state: { mode: 'items', group: s.group, item: 0, passes: 0 } };
  }
  return { state: scanStart(), press: [s.group, s.item] };
}
