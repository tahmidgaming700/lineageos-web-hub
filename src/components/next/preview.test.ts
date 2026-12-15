/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * Checks for the development-mode gate and the next-version preview. Called from
 * tests/run-tests.ts (npm test) with that runner's assert().
 */

import { readFileSync } from 'node:fs';
import {
  type DevStatus,
  LIVE_URL,
  SITE_URL,
  cleanStatus,
  fetchStatus,
  isOlderStatus,
  isStatus,
  progressOf,
} from '../maintenance/devStatus';
import { EXPERIENCE_UI_BUILDS } from '../../data/experienceuiData';
import { EXPERIENCE_LATEST, EXPERIENCE_TARGETS, NEW_FEATURES, UPDATER, compareVersions, isCaution } from './content';

type Assert = (condition: boolean, message: string) => void;

const status = (over: Partial<DevStatus> = {}): DevStatus => ({
  maintenance: true,
  title: 't',
  message: 'm',
  steps: [],
  ...over,
});

/** A fetch stand-in: maps URL prefix to a JSON body, an HTTP status, or a thrown error. */
const fakeFetch =
  (routes: Record<string, unknown | number | Error>): typeof fetch =>
  async (input) => {
    const url = String(input);
    const key = Object.keys(routes).find((k) => url.startsWith(k));
    const r = key === undefined ? 404 : routes[key];
    if (r instanceof Error) throw r;
    if (typeof r === 'number') return new Response('', { status: r });
    return new Response(typeof r === 'string' ? r : JSON.stringify(r), { status: 200 });
  };

export async function runNextPreviewTests(assert: Assert): Promise<void> {
  console.log('\n[Test Suite: Development mode and next-version preview]');

  /* ---- devStatus ---- */
  assert(progressOf([]) === 0, 'Progress of no steps is 0%');
  assert(
    progressOf([
      { id: 'a', label: 'a', status: 'done' },
      { id: 'b', label: 'b', status: 'active' },
      { id: 'c', label: 'c', status: 'pending' },
      { id: 'd', label: 'd', status: 'failed' },
    ]) === 38,
    'Progress counts done as 1, in progress as 1/2 (1.5 of 4 = 38%)',
  );

  const messy = cleanStatus({
    maintenance: true,
    title: 7,
    message: null,
    steps: [
      { id: 'ok', label: 'Fine', status: 'done' },
      { id: 'x', label: 'Bad status', status: 'finished' },
      { label: 'No id', status: 'done' },
      null,
      'text',
    ],
  } as unknown as DevStatus);
  assert(messy.steps.length === 1 && messy.steps[0].id === 'ok', 'Malformed steps are dropped, valid ones kept');
  assert(messy.title === '' && messy.message === '', 'Non-text title and message become empty');
  assert(!isStatus({ maintenance: 'yes', steps: [] }) && !isStatus(null) && isStatus(status()), 'isStatus rejects wrong shapes');

  const live = status({ title: 'live' });
  const site = status({ title: 'site' });
  let r = await fetchStatus(fakeFetch({ [LIVE_URL]: live, [SITE_URL]: site }));
  assert(r?.source === 'live' && r.status.title === 'live', 'Status is read live from GitHub first');
  r = await fetchStatus(fakeFetch({ [LIVE_URL]: 503, [SITE_URL]: site }));
  assert(r?.source === 'site' && r.status.title === 'site', 'Live error falls back to the site copy');
  r = await fetchStatus(fakeFetch({ [LIVE_URL]: new Error('offline'), [SITE_URL]: { nope: true } }));
  assert(r === null, 'Network error plus invalid site copy gives null (built-in copy stays)');
  r = await fetchStatus(fakeFetch({ [LIVE_URL]: 'not json', [SITE_URL]: site }));
  assert(r?.source === 'site', 'Unparsable live file falls back to the site copy');

  assert(
    isOlderStatus(status({ updated: '2026-12-15T14:15:46Z' }), status({ updated: '2026-12-15T14:30:00Z' })),
    'A live status older than the built-in one is recognised (page never steps back)',
  );
  assert(
    !isOlderStatus(status({ updated: '2026-12-16T00:00:00Z' }), status({ updated: '2026-12-15T14:30:00Z' })) &&
      !isOlderStatus(status(), status({ updated: '2026-12-15T14:30:00Z' })) &&
      !isOlderStatus(status({ updated: 'garbage' }), status({ updated: '2026-12-15T14:30:00Z' })),
    'Newer, undated or badly dated live status is accepted',
  );

  /* ---- the shipped dev-status.json ---- */
  const shipped = JSON.parse(readFileSync('public/dev-status.json', 'utf8')) as DevStatus;
  assert(isStatus(shipped) && cleanStatus(shipped).steps.length === shipped.steps.length, 'dev-status.json is valid with no malformed steps');
  assert(!Number.isNaN(Date.parse(shipped.updated ?? '')), 'dev-status.json has a valid "updated" date (used to ignore older live copies)');
  assert(
    NEW_FEATURES.every((f) => shipped.steps.some((s) => s.id === f.stepId)),
    "Every What's-new card follows a step that exists in dev-status.json",
  );

  /* ---- content facts ---- */
  const STATUS_WORDS = /\b(planned|not started|started|in progress|under way|underway|coming soon|ready|done|finished|launched)\b/i;
  assert(
    NEW_FEATURES.every((f) => !STATUS_WORDS.test(f.body) && !STATUS_WORDS.test(f.title)),
    "What's-new card text states no status (the live chip does)",
  );

  assert(compareVersions('10.0', '2.0') > 0 && compareVersions('2.0', '1.0.3') > 0 && compareVersions('1.0', '1.0.0') === 0, 'Versions compare numerically');
  const roms = EXPERIENCE_UI_BUILDS.filter((b) => b.kind !== 'Apps');
  const newestDate = roms.map((b) => b.releaseDate).sort().at(-1)!;
  const newestVersion = roms
    .filter((b) => b.releaseDate === newestDate)
    .map((b) => b.version.replace(/^Experience UI\s*/i, ''))
    .sort(compareVersions)
    .at(-1);
  assert(EXPERIENCE_LATEST.version === newestVersion, `Latest Experience UI is the newest date, then highest version (${EXPERIENCE_LATEST.version})`);

  assert(new Set(EXPERIENCE_TARGETS.map((t) => t.device)).size === EXPERIENCE_TARGETS.length, 'One device row per device');
  assert(
    EXPERIENCE_TARGETS.every((t) => {
      const best = roms.filter((b) => b.device === t.device).sort((a, b) => b.releaseDate.localeCompare(a.releaseDate) || compareVersions(b.version, a.version))[0];
      return best.tag === t.tag;
    }),
    'Each device row shows that device’s newest build',
  );
  const gsi = EXPERIENCE_TARGETS.find((t) => t.kind === 'GSI');
  assert(!gsi || (gsi.name.includes('arm64 A/B') && !/\bany\b/i.test(gsi.name)), 'GSI row names arm64 A/B and does not claim any phone');

  assert(!!UPDATER, 'Experience Updater release is found');
  if (UPDATER) {
    const source = EXPERIENCE_UI_BUILDS.find((b) => b.id.startsWith('experience-updater'))!;
    assert(UPDATER.preRelease === /pre-?release/i.test(source.version), 'Updater pre-release badge follows the release data');
    assert(!/pre-?release/i.test(UPDATER.version), 'Updater version text has the pre-release note moved to the badge');
    assert(
      UPDATER.points.filter((p) => /untested|never run|only for|made only/i.test(p.text)).every((p) => p.caution),
      'Updater warnings (untested, one device only) are shown as cautions, not ticks',
    );
  }
  assert(isCaution('A microSD card is required') && !isCaution('No root or system permission needed'), 'Caution classifier separates limits from features');
}
