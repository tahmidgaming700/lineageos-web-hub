/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * Shared, cached lookup of the Experience UI GitHub releases.
 *
 * One request to the releases *list* endpoint answers every tag the site needs (the GSI,
 * Galaxy Tab S, apps and the not-yet-published TV release), so:
 * - a missing release is a 200 without that tag, never a 404 in the browser console;
 * - the Experience UI page and the Experience apps page share one request and one cache;
 * - a request in flight is shared by every caller;
 * - failures are cached briefly (or until the API rate limit resets) so a rate-limited
 *   visitor does not keep spending the 60 requests/hour unauthenticated quota.
 */

import { useEffect, useMemo, useState } from 'react';
import type { ReleaseAsset, ReleaseInfo } from '../data/experienceAppsData';
import { EXPERIENCE_RELEASES_LIST_API, EXPERIENCE_RELEASES_PER_PAGE } from '../data/experienceuiData';

export type ReleaseListState =
  | { status: 'loading' }
  /** complete: the list holds every release (fewer than one page), so an absent tag really is absent. */
  | { status: 'ok'; releases: ReleaseInfo[]; complete: boolean }
  | { status: 'error' };

export type ReleaseState =
  | { status: 'loading' }
  | { status: 'ok'; release: ReleaseInfo }
  | { status: 'missing' }
  | { status: 'error' };

const isObject = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null;

/** Keeps only well-formed assets with a direct GitHub download URL, so nothing renders a broken link. */
const toAsset = (v: unknown): ReleaseAsset | null => {
  if (!isObject(v)) return null;
  const { name, size, browser_download_url, digest } = v;
  if (typeof name !== 'string' || !name) return null;
  if (typeof size !== 'number' || !Number.isFinite(size) || size < 0) return null;
  if (typeof browser_download_url !== 'string' || !browser_download_url.startsWith('https://github.com/')) return null;
  return { name, size, browser_download_url, digest: typeof digest === 'string' ? digest : null };
};

const toRelease = (v: unknown): ReleaseInfo | null => {
  if (!isObject(v) || typeof v.tag_name !== 'string' || !Array.isArray(v.assets)) return null;
  const str = (x: unknown) => (typeof x === 'string' ? x : undefined);
  return {
    tag_name: v.tag_name,
    html_url: str(v.html_url),
    published_at: str(v.published_at),
    prerelease: v.prerelease === true,
    draft: v.draft === true,
    body: str(v.body),
    assets: v.assets.map(toAsset).filter((a): a is ReleaseAsset => a !== null),
  };
};

/** Maps the releases-list HTTP response to a state (pure; unit-tested). */
export function releaseListStateFrom(httpStatus: number, json: unknown): ReleaseListState {
  if (httpStatus < 200 || httpStatus >= 300 || !Array.isArray(json)) return { status: 'error' };
  const releases = json.map(toRelease).filter((r): r is ReleaseInfo => r !== null);
  return { status: 'ok', releases, complete: json.length < EXPERIENCE_RELEASES_PER_PAGE };
}

/** The state of one tag within the list (pure; unit-tested). */
export function releaseFromList(list: ReleaseListState, tag: string): ReleaseState {
  if (list.status !== 'ok') return list;
  const release = list.releases.find((r) => r.tag_name === tag && !r.draft);
  if (release) return { status: 'ok', release };
  // Only a complete list proves the release does not exist; otherwise show nothing.
  return list.complete ? { status: 'missing' } : { status: 'error' };
}

/* ------------------------------------------------------------------------------------------
 * Cache + in-flight de-duplication
 * ---------------------------------------------------------------------------------------- */

const OK_TTL_MS = 10 * 60 * 1000;
const ERROR_TTL_MS = 60 * 1000;
const MAX_ERROR_TTL_MS = 15 * 60 * 1000;
const STORAGE_KEY = 'experience-releases:v1';

type CacheEntry = { until: number; state: ReleaseListState };

let memory: CacheEntry | null = null;
let inflight: Promise<ReleaseListState> | null = null;

export function readCachedReleaseList(now = Date.now()): ReleaseListState | null {
  if (memory && now < memory.until) return memory.state;
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as CacheEntry;
    if (parsed && now < parsed.until && (parsed.state?.status === 'ok' || parsed.state?.status === 'error')) {
      memory = parsed;
      return parsed.state;
    }
  } catch {
    /* storage unavailable: memory cache only */
  }
  return null;
}

const writeCache = (state: ReleaseListState, ttl: number) => {
  memory = { until: Date.now() + ttl, state };
  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(memory));
  } catch {
    /* storage unavailable or full */
  }
};

/** How long to keep a failure: until the rate limit resets when it is exhausted, else 60 s. */
const errorTtl = (res?: Response): number => {
  if (res && res.headers.get('x-ratelimit-remaining') === '0') {
    const reset = Number(res.headers.get('x-ratelimit-reset'));
    if (Number.isFinite(reset) && reset > 0) {
      return Math.min(MAX_ERROR_TTL_MS, Math.max(ERROR_TTL_MS, reset * 1000 - Date.now()));
    }
  }
  return ERROR_TTL_MS;
};

export function loadReleaseList(): Promise<ReleaseListState> {
  const cached = readCachedReleaseList();
  if (cached) return Promise.resolve(cached);
  if (inflight) return inflight;
  inflight = (async () => {
    let res: Response | undefined;
    let state: ReleaseListState;
    try {
      res = await fetch(EXPERIENCE_RELEASES_LIST_API, { headers: { Accept: 'application/vnd.github+json' } });
      state = releaseListStateFrom(res.status, res.ok ? await res.json() : null);
    } catch {
      state = { status: 'error' };
    }
    writeCache(state, state.status === 'ok' ? OK_TTL_MS : errorTtl(res));
    return state;
  })().finally(() => {
    inflight = null;
  });
  return inflight;
}

export function useReleaseList(): ReleaseListState {
  const [state, setState] = useState<ReleaseListState>(() => readCachedReleaseList() ?? { status: 'loading' });

  useEffect(() => {
    if (state.status !== 'loading') return;
    let cancelled = false;
    loadReleaseList().then((next) => {
      if (!cancelled) setState(next);
    });
    return () => {
      cancelled = true;
    };
    // Runs once per mount; the cache decides whether a request is needed.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return state;
}

export function useRelease(tag: string): ReleaseState {
  const list = useReleaseList();
  return useMemo(() => releaseFromList(list, tag), [list, tag]);
}
