/**
 * Saved devices, bookmarked builds, notes and the theme choice.
 *
 * Everything is kept in this browser only (localStorage), under the same key and in the same
 * shape the site has always used, so data saved before keeps working. Nothing is sent anywhere.
 * To move data to another device, people export a JSON file and import it there.
 */

import { CustomRomId, UserPreferences } from '../types';

/** localStorage key. Also read (read-only) by src/components/next/theme.ts. */
export const PREFS_KEY = 'lineage_web_hub_user_prefs';

export const DEFAULT_PREFERENCES: UserPreferences = {
  theme: 'system',
  savedDevices: ['akita', 'alioth', 'aston', 'bramble'],
  bookmarkedBuilds: [],
  personalNotes: {},
};

/** Marks a file made by Export, so Import can tell it from an unrelated JSON file. */
export const EXPORT_KIND = 'droidrom-web-hub/saved-and-notes';
export const EXPORT_VERSION = 1;
/** Larger files are refused before parsing. Real exports are a few KB. */
export const MAX_IMPORT_BYTES = 1_000_000;

const MAX_ITEMS = 500;
const MAX_ID = 64;
const MAX_TEXT = 512;
const MAX_NOTE = 5000;
const ROM_TYPES: CustomRomId[] = ['lineageos', 'dotos', 'pixelui', 'experienceui'];

type Bookmark = UserPreferences['bookmarkedBuilds'][number];

const isRecord = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v);
const str = (v: unknown, max: number): string => (typeof v === 'string' ? v.slice(0, max) : '');

const cleanBookmark = (v: unknown): Bookmark | null => {
  if (!isRecord(v)) return null;
  const filename = str(v.filename, MAX_TEXT).trim();
  if (!filename) return null;
  const url = str(v.url, 2048);
  const romType = ROM_TYPES.find((r) => r === v.romType);
  return {
    codename: str(v.codename, MAX_ID),
    filename,
    version: str(v.version, MAX_TEXT),
    date: str(v.date, MAX_ID),
    // Only web links are kept, so an imported file cannot add a javascript: or data: link.
    url: /^https?:\/\//i.test(url) ? url : '',
    ...(romType ? { romType } : {}),
  };
};

/**
 * Checks and cleans data read from storage or from an imported file. Returns null when it
 * does not look like saved preferences at all. Unknown fields are dropped, bad entries skipped.
 */
export const normalizePreferences = (raw: unknown): UserPreferences | null => {
  if (!isRecord(raw)) return null;
  const known = ['theme', 'savedDevices', 'bookmarkedBuilds', 'personalNotes'];
  if (!known.some((k) => k in raw)) return null;

  const theme = raw.theme === 'light' || raw.theme === 'dark' || raw.theme === 'system' ? raw.theme : DEFAULT_PREFERENCES.theme;

  const savedDevices = Array.isArray(raw.savedDevices)
    ? [...new Set(raw.savedDevices.filter((d): d is string => typeof d === 'string' && !!d.trim()).map((d) => d.trim().slice(0, MAX_ID)))].slice(0, MAX_ITEMS)
    : [...DEFAULT_PREFERENCES.savedDevices];

  const seen = new Set<string>();
  const bookmarkedBuilds = Array.isArray(raw.bookmarkedBuilds)
    ? raw.bookmarkedBuilds
        .map(cleanBookmark)
        .filter((b): b is Bookmark => !!b && !seen.has(b.filename) && !!seen.add(b.filename))
        .slice(0, MAX_ITEMS)
    : [];

  const personalNotes: Record<string, string> = {};
  if (isRecord(raw.personalNotes)) {
    for (const [k, v] of Object.entries(raw.personalNotes).slice(0, MAX_ITEMS)) {
      const key = k.trim().slice(0, MAX_ID);
      if (key && typeof v === 'string' && v.trim()) personalNotes[key] = v.slice(0, MAX_NOTE);
    }
  }

  return { theme, savedDevices, bookmarkedBuilds, personalNotes };
};

/** Reads saved preferences. Falls back to the defaults when storage is empty, blocked or broken. */
export const loadPreferences = (): UserPreferences => {
  try {
    const raw = window.localStorage.getItem(PREFS_KEY);
    if (raw) return normalizePreferences(JSON.parse(raw)) ?? { ...DEFAULT_PREFERENCES };
  } catch (err) {
    console.warn('Could not read saved preferences:', err);
  }
  return { ...DEFAULT_PREFERENCES };
};

/** Saves preferences in this browser. Returns false when storage is full or blocked. */
export const savePreferences = (prefs: UserPreferences): boolean => {
  try {
    window.localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
    return true;
  } catch (err) {
    console.warn('Could not save preferences:', err);
    return false;
  }
};

/** The text of an export file. */
export const exportPreferences = (prefs: UserPreferences, now: Date = new Date()): string =>
  JSON.stringify({ kind: EXPORT_KIND, version: EXPORT_VERSION, exportedAt: now.toISOString(), data: prefs }, null, 2);

/** File name for an export, e.g. droidrom-saved-2026-12-18.json. */
export const exportFileName = (now: Date = new Date()): string => `droidrom-saved-${now.toISOString().slice(0, 10)}.json`;

export type ImportResult = { ok: true; prefs: UserPreferences } | { ok: false; error: string };

/**
 * Reads an import file: an export made by this site, or an older backup that holds the
 * preferences object directly (the earlier lineage_web_hub_backup.json).
 */
export const parseImport = (text: string): ImportResult => {
  if (text.length > MAX_IMPORT_BYTES) return { ok: false, error: 'This file is too large to be a DroidROM Web Hub export.' };
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    return { ok: false, error: 'This file is not valid JSON.' };
  }
  if (isRecord(raw) && 'kind' in raw) {
    if (raw.kind !== EXPORT_KIND) return { ok: false, error: 'This JSON file was not exported from DroidROM Web Hub.' };
    if (typeof raw.version !== 'number' || raw.version > EXPORT_VERSION) {
      return { ok: false, error: 'This export comes from a newer version of the site. Reload the page and try again.' };
    }
    raw = raw.data;
  }
  const prefs = normalizePreferences(raw);
  return prefs ? { ok: true, prefs } : { ok: false, error: 'No saved devices, bookmarks or notes were found in this file.' };
};

/**
 * Merge: keeps everything already on this device and adds what is new in the file. A note in
 * the file is only used for a device that has no note here yet. The theme stays as it is.
 */
export const mergePreferences = (current: UserPreferences, incoming: UserPreferences): UserPreferences => {
  const filenames = new Set(current.bookmarkedBuilds.map((b) => b.filename));
  const notes = { ...current.personalNotes };
  for (const [k, v] of Object.entries(incoming.personalNotes)) if (!notes[k]?.trim()) notes[k] = v;
  return {
    theme: current.theme,
    savedDevices: [...new Set([...current.savedDevices, ...incoming.savedDevices])],
    bookmarkedBuilds: [...current.bookmarkedBuilds, ...incoming.bookmarkedBuilds.filter((b) => !filenames.has(b.filename))],
    personalNotes: notes,
  };
};

/** Counts shown before an import is applied. */
export const summarizePreferences = (p: UserPreferences) => ({
  devices: p.savedDevices.length,
  bookmarks: p.bookmarkedBuilds.length,
  notes: Object.values(p.personalNotes).filter((n) => n.trim()).length,
});
