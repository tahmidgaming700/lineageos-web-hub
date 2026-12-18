/**
 * Where the DroidROM Web Hub native apps (Windows, macOS, Linux, Android) are published, and a
 * small cached lookup of the newest release. The apps are built by
 * .github/workflows/native-apps.yml and published as GitHub pre-releases tagged
 * droidrom-hub-apps-<version>, with files named DroidROM-Web-Hub-<version>-<suffix>.
 */

export const NATIVE_APPS_REPO = 'tahmidgaming700/lineageos-web-hub';
export const NATIVE_APPS_TAG_PREFIX = 'droidrom-hub-apps-';
/** The releases page: the safe link whenever the exact release is not known. */
export const NATIVE_APPS_RELEASES_URL = `https://github.com/${NATIVE_APPS_REPO}/releases`;
const RELEASES_API = `https://api.github.com/repos/${NATIVE_APPS_REPO}/releases?per_page=30`;

export type NativeAppsPlatform = 'windows' | 'macos' | 'linux' | 'android';

export interface NativeAppsRelease {
  tag: string;
  version: string;
  url: string;
  /** Asset file name -> direct download URL. */
  assets: Record<string, string>;
}

export type NativeAppsState =
  | { status: 'loading' }
  /** A published (non-draft) app release with at least one file. */
  | { status: 'ready'; release: NativeAppsRelease }
  /** GitHub answered, but no app release has been published yet. */
  | { status: 'none' }
  /** GitHub could not be reached (offline, blocked or rate-limited). */
  | { status: 'error' };

export const nativeAppFileName = (version: string, suffix: string) => `DroidROM-Web-Hub-${version}-${suffix}`;

const isObject = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null;

/** Picks the newest app release out of a GitHub releases-list response (pure; unit-tested). */
export function nativeAppsStateFrom(json: unknown): NativeAppsState {
  if (!Array.isArray(json)) return { status: 'error' };
  for (const r of json) {
    if (!isObject(r) || r.draft === true || typeof r.tag_name !== 'string') continue;
    if (!r.tag_name.startsWith(NATIVE_APPS_TAG_PREFIX) || !Array.isArray(r.assets)) continue;
    const assets: Record<string, string> = {};
    for (const a of r.assets) {
      if (!isObject(a) || typeof a.name !== 'string' || typeof a.browser_download_url !== 'string') continue;
      // Only direct GitHub download links are ever rendered.
      if (!a.browser_download_url.startsWith(`https://github.com/${NATIVE_APPS_REPO}/releases/download/`)) continue;
      assets[a.name] = a.browser_download_url;
    }
    if (!Object.keys(assets).length) continue;
    const tag = r.tag_name;
    return {
      status: 'ready',
      release: {
        tag,
        version: tag.slice(NATIVE_APPS_TAG_PREFIX.length),
        url: `https://github.com/${NATIVE_APPS_REPO}/releases/tag/${encodeURIComponent(tag)}`,
        assets,
      },
    };
  }
  return { status: 'none' };
}

const CACHE_KEY = 'droidrom-native-apps-release';
const CACHE_MS = 30 * 60 * 1000;
/** A failed lookup is retried sooner. */
const ERROR_CACHE_MS = 5 * 60 * 1000;
let inFlight: Promise<NativeAppsState> | null = null;

/** One request per visit (shared by every card), cached in sessionStorage (30 min; 5 min after a failure). */
export function loadNativeAppsRelease(): Promise<NativeAppsState> {
  try {
    const raw = sessionStorage.getItem(CACHE_KEY);
    if (raw) {
      const cached = JSON.parse(raw) as { at: number; state: NativeAppsState };
      const ttl = cached.state?.status === 'error' ? ERROR_CACHE_MS : CACHE_MS;
      if (Date.now() - cached.at < ttl && cached.state && cached.state.status !== 'loading') {
        return Promise.resolve(cached.state);
      }
    }
  } catch {
    /* storage blocked or bad JSON: fetch instead */
  }
  if (inFlight) return inFlight;
  inFlight = fetch(RELEASES_API, { headers: { Accept: 'application/vnd.github+json' } })
    .then(async (res) => (res.ok ? nativeAppsStateFrom(await res.json()) : ({ status: 'error' } as NativeAppsState)))
    .catch(() => ({ status: 'error' }) as NativeAppsState)
    .then((state) => {
      if (state.status === 'error') inFlight = null; // the next card mounted later may try again
      try {
        sessionStorage.setItem(CACHE_KEY, JSON.stringify({ at: Date.now(), state }));
      } catch {
        /* storage blocked: the in-memory promise still serves this visit */
      }
      return state;
    });
  return inFlight;
}
