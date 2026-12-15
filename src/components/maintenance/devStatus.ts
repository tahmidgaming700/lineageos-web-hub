/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * Development-mode status: the shape of public/dev-status.json and the helpers that
 * read it. Shared by the gate (which decides whether the site is closed) and the
 * preview of the next interface (which shows the progress).
 */

export type StepStatus = 'done' | 'active' | 'pending' | 'failed';

export interface DevStep {
  id: string;
  label: string;
  detail?: string;
  status: StepStatus;
}

export interface DevStatus {
  maintenance: boolean;
  title: string;
  message: string;
  updated?: string;
  steps: DevStep[];
}

/** Where the status on screen came from: the repository (live), the deployed site, or the build. */
export type StatusSource = 'live' | 'site' | 'bundled';

export const LIVE_URL = 'https://raw.githubusercontent.com/tahmidgaming700/lineageos-web-hub/main/public/dev-status.json';
/* `import.meta.env` is undefined outside Vite (the test runner), hence the fallback. */
export const SITE_URL = `${import.meta.env?.BASE_URL ?? '/'}dev-status.json`;
export const POLL_MS = 60_000;

const STEP_STATUSES: readonly StepStatus[] = ['done', 'active', 'pending', 'failed'];

export const isStatus = (v: unknown): v is DevStatus =>
  !!v && typeof v === 'object' && typeof (v as DevStatus).maintenance === 'boolean' && Array.isArray((v as DevStatus).steps);

/** Drops malformed steps so one bad entry in the JSON cannot break the page. */
export const cleanStatus = (s: DevStatus): DevStatus => ({
  ...s,
  title: typeof s.title === 'string' ? s.title : '',
  message: typeof s.message === 'string' ? s.message : '',
  steps: s.steps.filter(
    (step): step is DevStep =>
      !!step && typeof step.id === 'string' && typeof step.label === 'string' && STEP_STATUSES.includes(step.status),
  ),
});

/**
 * Reads the status: live from the repository first, then the deployed site's copy.
 * Returns null when neither gives a valid file (the caller keeps the built-in copy).
 */
export async function fetchStatus(
  fetchImpl: typeof fetch = (...args) => fetch(...args),
): Promise<{ status: DevStatus; source: StatusSource } | null> {
  const sources: [string, StatusSource][] = [
    [LIVE_URL, 'live'],
    [SITE_URL, 'site'],
  ];
  for (const [url, source] of sources) {
    try {
      const res = await fetchImpl(`${url}?t=${Date.now()}`, { cache: 'no-store' });
      if (!res.ok) continue;
      const json: unknown = await res.json();
      if (isStatus(json)) return { status: cleanStatus(json), source };
    } catch {
      /* try the next source */
    }
  }
  return null;
}

/**
 * True when `incoming` is an older edit than `current` (by `updated`), e.g. the repository's
 * main branch still holding an earlier status than the build that is on screen. A file
 * without a valid date is never treated as older.
 */
export const isOlderStatus = (incoming: DevStatus, current: DevStatus): boolean => {
  const a = Date.parse(incoming.updated ?? '');
  const b = Date.parse(current.updated ?? '');
  return !Number.isNaN(a) && !Number.isNaN(b) && a < b;
};

/** Finished steps count fully; the step in progress counts as half. */
export const progressOf = (steps: DevStep[]): number => {
  if (steps.length === 0) return 0;
  const score = steps.reduce((n, s) => n + (s.status === 'done' ? 1 : s.status === 'active' ? 0.5 : 0), 0);
  return Math.round((score / steps.length) * 100);
};

export const formatUpdated = (iso?: string): string | null => {
  if (!iso) return null;
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return null;
  return d.toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' });
};

export const STATUS_LABEL: Record<StepStatus, string> = {
  done: 'Done',
  active: 'In progress',
  pending: 'Waiting',
  failed: 'Needs attention',
};
