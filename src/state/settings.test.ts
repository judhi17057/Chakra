// @vitest-environment jsdom
import 'fake-indexeddb/auto';
import { beforeEach, expect, it } from 'vitest';
import { loadSettings } from '../db/db';
import { useSettings, type Settings } from './settings';

const KEY = 'chakra.unsaved';
const later = (ms: number) => new Promise((r) => setTimeout(r, ms));

beforeEach(async () => {
  await useSettings.getState().init();
});

it('a change made just before leaving the app is there next time', async () => {
  useSettings.getState().update({ writeReminders: 4 });
  window.dispatchEvent(new Event('pagehide')); // gone before the save
  expect(localStorage.getItem(KEY)).toContain('"writeReminders":4');
  await useSettings.getState().init();
  expect(useSettings.getState().settings.writeReminders).toBe(4);
  expect(localStorage.getItem(KEY)).toBeNull();
});

it('an old kept copy never overwrites newer settings', async () => {
  useSettings.getState().update({ askVolume: 0.5 });
  window.dispatchEvent(new Event('pagehide')); // app in the background, then back again
  await later(400);
  expect(localStorage.getItem(KEY)).toBeNull();
  useSettings.getState().update({ askVolume: 0.8 });
  await later(400);
  const id = useSettings.getState().profile!.id;
  expect((await loadSettings<Settings>(id))?.askVolume).toBe(0.8);
  await useSettings.getState().init();
  expect(useSettings.getState().settings.askVolume).toBe(0.8);
});
