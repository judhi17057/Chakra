// @vitest-environment node
import { beforeEach, describe, expect, it } from 'vitest';
import {
  addLog,
  closeDb,
  getLinkedBlob,
  getMedia,
  listLinks,
  listLogs,
  listOverrides,
  putMedia,
  removeLink,
  resetProfileData,
  setLink,
  setOverride,
  DB_NAME,
} from './db';
import { isLow } from './storage';

beforeEach(async () => {
  await closeDb();
  await new Promise<void>((resolve) => {
    const r = indexedDB.deleteDatabase(DB_NAME);
    r.onsuccess = r.onerror = r.onblocked = () => resolve();
  });
});

describe('IndexedDB layer', () => {
  it('stores a recording and finds it by item and language', async () => {
    const m = await putMedia('p1', 'audio', new Blob(['hello'], { type: 'audio/webm' }));
    await setLink('p1', 'word:water', 'gu', 'audio', m.id);
    const blob = await getLinkedBlob('p1', 'word:water', 'gu', 'audio');
    expect(await blob?.text()).toBe('hello');
    expect(await getLinkedBlob('p1', 'word:water', 'hi', 'audio')).toBeUndefined();
    expect(await getLinkedBlob('p2', 'word:water', 'gu', 'audio')).toBeUndefined();
  });

  it('replacing a recording deletes the old one (no wasted space)', async () => {
    const a = await putMedia('p1', 'audio', new Blob(['one']));
    await setLink('p1', 'word:fan', 'en', 'audio', a.id);
    const b = await putMedia('p1', 'audio', new Blob(['two']));
    await setLink('p1', 'word:fan', 'en', 'audio', b.id);
    expect(await getMedia(a.id)).toBeUndefined();
    expect(await (await getLinkedBlob('p1', 'word:fan', 'en', 'audio'))?.text()).toBe('two');
    await removeLink('p1', 'word:fan', 'en', 'audio');
    expect(await getMedia(b.id)).toBeUndefined();
    expect(await listLinks('p1')).toEqual([]);
  });

  it('keeps renamed family words per profile and language', async () => {
    await setOverride('p1', 'dadi', 'gu', 'બા');
    await setOverride('p2', 'dadi', 'gu', 'દાદીમા');
    expect((await listOverrides('p1')).map((o) => o.text)).toEqual(['બા']);
    await setOverride('p1', 'dadi', 'gu', '');
    expect(await listOverrides('p1')).toEqual([]);
  });

  it('keeps the progress log newest first', async () => {
    await addLog({ profileId: 'p1', ts: 1, activity: 'choices', event: 'chose', itemId: 'water' });
    await addLog({ profileId: 'p1', ts: 2, activity: 'choices', event: 'said', itemId: 'water' });
    const rows = await listLogs('p1');
    expect(rows.map((r) => r.event)).toEqual(['said', 'chose']);
  });

  it('reset deletes only that child’s data', async () => {
    const m = await putMedia('p1', 'photo', new Blob(['x']));
    await setLink('p1', 'word:fan', '*', 'photo', m.id);
    const m2 = await putMedia('p2', 'photo', new Blob(['y']));
    await setLink('p2', 'word:fan', '*', 'photo', m2.id);
    await addLog({ profileId: 'p1', ts: 1, activity: 'words', event: 'viewed' });
    await resetProfileData('p1');
    expect(await listLinks('p1')).toEqual([]);
    expect(await listLogs('p1')).toEqual([]);
    expect(await listLinks('p2')).toHaveLength(1);
  });
});

describe('storage warning', () => {
  it('warns when less than 50 MB is free or 80 % is used', () => {
    expect(isLow(10e6, 1e9)).toBe(false);
    expect(isLow(970e6, 1e9)).toBe(true);
    expect(isLow(85, 100)).toBe(true);
    expect(isLow(0, 0)).toBe(false);
  });
});
