/**
 * IndexedDB storage (via the small `idb` wrapper). Everything stays on this device.
 * Every record carries a profileId so siblings/cousins can each have their own data.
 */
import { openDB, type DBSchema, type IDBPDatabase } from 'idb';
import type { Lang } from '../content/types';

export type MediaKind = 'photo' | 'audio' | 'video';

export interface Profile {
  id: string;
  name: string;
  pronoun: 'he' | 'she' | 'they';
  createdAt: number;
}

export interface MediaRecord {
  id: string;
  profileId: string;
  kind: MediaKind;
  blob: Blob;
  mime: string;
  size: number;
  createdAt: number;
}

/** Links an item (e.g. "word:water") in a language to a recording or photo. */
export interface LinkRecord {
  key: string;
  profileId: string;
  itemKey: string;
  /** '*' for things that are the same in every language (photos). */
  lang: Lang | '*';
  kind: MediaKind;
  mediaId: string;
}

export type CustomType = 'word' | 'sentence' | 'choice' | 'phrase';

export interface CustomItem<T = unknown> {
  id: string;
  profileId: string;
  type: CustomType;
  data: T;
  createdAt: number;
}

export interface OverrideRecord {
  key: string;
  profileId: string;
  wordId: string;
  lang: Lang;
  text: string;
}

export interface LogRecord {
  id?: number;
  profileId: string;
  ts: number;
  activity: string;
  itemId?: string;
  event: string;
  detail?: string;
}

interface ChakraDB extends DBSchema {
  profiles: { key: string; value: Profile };
  settings: { key: string; value: { profileId: string; value: unknown } };
  media: { key: string; value: MediaRecord; indexes: { byProfile: string } };
  links: { key: string; value: LinkRecord; indexes: { byProfile: string; byMedia: string } };
  custom: { key: string; value: CustomItem; indexes: { byProfile: string } };
  overrides: { key: string; value: OverrideRecord; indexes: { byProfile: string } };
  logs: { key: number; value: LogRecord; indexes: { byProfile: string } };
  meta: { key: string; value: { key: string; value: unknown } };
}

export const DB_NAME = 'chakra';
const DB_VERSION = 1;

let dbPromise: Promise<IDBPDatabase<ChakraDB>> | null = null;

export function db(): Promise<IDBPDatabase<ChakraDB>> {
  if (!dbPromise) {
    dbPromise = openDB<ChakraDB>(DB_NAME, DB_VERSION, {
      upgrade(d) {
        d.createObjectStore('profiles', { keyPath: 'id' });
        d.createObjectStore('settings', { keyPath: 'profileId' });
        d.createObjectStore('media', { keyPath: 'id' }).createIndex('byProfile', 'profileId');
        const links = d.createObjectStore('links', { keyPath: 'key' });
        links.createIndex('byProfile', 'profileId');
        links.createIndex('byMedia', 'mediaId');
        d.createObjectStore('custom', { keyPath: 'id' }).createIndex('byProfile', 'profileId');
        d.createObjectStore('overrides', { keyPath: 'key' }).createIndex('byProfile', 'profileId');
        d.createObjectStore('logs', { keyPath: 'id', autoIncrement: true }).createIndex(
          'byProfile',
          'profileId',
        );
        d.createObjectStore('meta', { keyPath: 'key' });
      },
    });
  }
  return dbPromise;
}

/** For tests: forget the open connection. */
export async function closeDb(): Promise<void> {
  if (dbPromise) (await dbPromise).close();
  dbPromise = null;
}

export const linkKey = (profileId: string, itemKey: string, lang: Lang | '*', kind: MediaKind) =>
  `${profileId}|${itemKey}|${lang}|${kind}`;

export const overrideKey = (profileId: string, wordId: string, lang: Lang) =>
  `${profileId}|${wordId}|${lang}`;

export function newId(prefix = 'id'): string {
  const rnd =
    typeof crypto !== 'undefined' && 'randomUUID' in crypto
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random()}`;
  return `${prefix}_${rnd}`;
}

// ── Profiles ──────────────────────────────────────────────────────────────
export async function listProfiles(): Promise<Profile[]> {
  return (await db()).getAll('profiles');
}

export async function saveProfile(p: Profile): Promise<void> {
  await (await db()).put('profiles', p);
}

// ── Settings ──────────────────────────────────────────────────────────────
export async function loadSettings<T>(profileId: string): Promise<T | undefined> {
  const row = await (await db()).get('settings', profileId);
  return row?.value as T | undefined;
}

export async function saveSettings<T>(profileId: string, value: T): Promise<void> {
  await (await db()).put('settings', { profileId, value });
}

// ── Media + links ─────────────────────────────────────────────────────────
export async function putMedia(
  profileId: string,
  kind: MediaKind,
  blob: Blob,
): Promise<MediaRecord> {
  const rec: MediaRecord = {
    id: newId(kind),
    profileId,
    kind,
    blob,
    mime: blob.type,
    size: blob.size,
    createdAt: Date.now(),
  };
  await (await db()).put('media', rec);
  return rec;
}

export async function getMedia(id: string): Promise<MediaRecord | undefined> {
  return (await db()).get('media', id);
}

/** Attach media to an item, replacing (and deleting) anything attached before. */
export async function setLink(
  profileId: string,
  itemKey: string,
  lang: Lang | '*',
  kind: MediaKind,
  mediaId: string,
): Promise<LinkRecord> {
  const d = await db();
  const key = linkKey(profileId, itemKey, lang, kind);
  const old = await d.get('links', key);
  const rec: LinkRecord = { key, profileId, itemKey, lang, kind, mediaId };
  const tx = d.transaction(['links', 'media'], 'readwrite');
  if (old && old.mediaId !== mediaId) await tx.objectStore('media').delete(old.mediaId);
  await tx.objectStore('links').put(rec);
  await tx.done;
  return rec;
}

export async function removeLink(
  profileId: string,
  itemKey: string,
  lang: Lang | '*',
  kind: MediaKind,
): Promise<void> {
  const d = await db();
  const key = linkKey(profileId, itemKey, lang, kind);
  const old = await d.get('links', key);
  if (!old) return;
  const tx = d.transaction(['links', 'media'], 'readwrite');
  await tx.objectStore('media').delete(old.mediaId);
  await tx.objectStore('links').delete(key);
  await tx.done;
}

export async function listLinks(profileId: string): Promise<LinkRecord[]> {
  return (await db()).getAllFromIndex('links', 'byProfile', profileId);
}

export async function getLinkedBlob(
  profileId: string,
  itemKey: string,
  lang: Lang | '*',
  kind: MediaKind,
): Promise<Blob | undefined> {
  const d = await db();
  const link = await d.get('links', linkKey(profileId, itemKey, lang, kind));
  if (!link) return undefined;
  return (await d.get('media', link.mediaId))?.blob;
}

export async function mediaBytes(profileId: string): Promise<number> {
  const all = await (await db()).getAllFromIndex('media', 'byProfile', profileId);
  return all.reduce((n, m) => n + m.size, 0);
}

// ── Custom items ──────────────────────────────────────────────────────────
export async function listCustom<T>(
  profileId: string,
  type?: CustomType,
): Promise<CustomItem<T>[]> {
  const all = (await (
    await db()
  ).getAllFromIndex('custom', 'byProfile', profileId)) as CustomItem<T>[];
  return (type ? all.filter((c) => c.type === type) : all).sort(
    (a, b) => a.createdAt - b.createdAt,
  );
}

export async function saveCustom<T>(item: CustomItem<T>): Promise<void> {
  await (await db()).put('custom', item as CustomItem);
}

export async function deleteCustom(id: string): Promise<void> {
  await (await db()).delete('custom', id);
}

// ── Word overrides (renaming family words) ────────────────────────────────
export async function listOverrides(profileId: string): Promise<OverrideRecord[]> {
  return (await db()).getAllFromIndex('overrides', 'byProfile', profileId);
}

export async function setOverride(
  profileId: string,
  wordId: string,
  lang: Lang,
  text: string,
): Promise<void> {
  const d = await db();
  const key = overrideKey(profileId, wordId, lang);
  if (!text.trim()) await d.delete('overrides', key);
  else await d.put('overrides', { key, profileId, wordId, lang, text: text.trim() });
}

// ── Logs ──────────────────────────────────────────────────────────────────
export async function addLog(rec: LogRecord): Promise<void> {
  await (await db()).add('logs', rec);
}

export async function listLogs(profileId: string, limit = 200): Promise<LogRecord[]> {
  const all = await (await db()).getAllFromIndex('logs', 'byProfile', profileId);
  return all.sort((a, b) => b.ts - a.ts).slice(0, limit);
}

// ── Meta ──────────────────────────────────────────────────────────────────
export async function getMeta<T>(key: string): Promise<T | undefined> {
  return (await (await db()).get('meta', key))?.value as T | undefined;
}

export async function setMeta<T>(key: string, value: T): Promise<void> {
  await (await db()).put('meta', { key, value });
}

/** Delete every record belonging to a profile (Settings → Reset data). */
export async function resetProfileData(profileId: string): Promise<void> {
  const d = await db();
  const stores = ['media', 'links', 'custom', 'overrides', 'logs'] as const;
  for (const s of stores) {
    const keys = await d.getAllKeysFromIndex(s, 'byProfile', profileId);
    const tx = d.transaction(s, 'readwrite');
    for (const k of keys) await tx.store.delete(k as never);
    await tx.done;
  }
  for (const k of await d.getAllKeys('meta'))
    if (k.endsWith(`:${profileId}`)) await d.delete('meta', k);
  await d.delete('settings', profileId);
}
