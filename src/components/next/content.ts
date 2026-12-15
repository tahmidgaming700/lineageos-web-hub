/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * Content of the next-version preview. Every fact here is derived from the site's own
 * data in src/data (nothing invented); links point only at places that stay open while
 * the site is closed (GitHub, upstream projects) or are marked "coming soon".
 */

import { EXPERIENCE_REPO_URL, EXPERIENCE_UI_BUILDS } from '../../data/experienceuiData';
import { EXPERIENCE_APPS } from '../../data/experienceAppsData';
import { DOTOS_BUILDS } from '../../data/dotosData';
import { PIXEL_UI_BUILDS } from '../../data/pixeluiData';
import { PROJECT_REPO_URL, WEBSITE_REPO_URL } from '../../data/support';
import type { ExperienceUiBuild } from '../../types';

/* `import.meta.env` is undefined outside Vite (the test runner), hence the fallback. */
export const BASE: string = import.meta.env?.BASE_URL ?? '/';
export const asset = (path: string): string => `${BASE}${path}`;

export const RELEASES_URL = `${EXPERIENCE_REPO_URL}/releases`;
export const releaseTagUrl = (tag: string): string => `${RELEASES_URL}/tag/${tag}`;
export { PROJECT_REPO_URL, WEBSITE_REPO_URL };

const uniqueCount = (values: string[]): number => new Set(values).size;

/** Numeric version compare: "10.0" > "2.0" > "1.0.3". Non-numeric parts are ignored. */
export const compareVersions = (a: string, b: string): number => {
  const pa = (a.match(/\d+/g) ?? []).map(Number);
  const pb = (b.match(/\d+/g) ?? []).map(Number);
  for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
    const d = (pa[i] ?? 0) - (pb[i] ?? 0);
    if (d !== 0) return d;
  }
  return 0;
};

/** Newest release first; on the same date, the higher version wins (not list order). */
const newestFirst = (a: { releaseDate: string; version: string }, b: { releaseDate: string; version: string }) =>
  b.releaseDate.localeCompare(a.releaseDate) || compareVersions(b.version, a.version);

export const formatDate = (iso: string): string => {
  const d = new Date(`${iso}T00:00:00Z`);
  return Number.isNaN(d.getTime())
    ? iso
    : d.toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
};

/* ---------- Experience UI ---------- */

const experienceRoms = EXPERIENCE_UI_BUILDS.filter((b) => b.kind !== 'Apps');
const latestExperience = [...experienceRoms].sort(newestFirst)[0];
/** "Experience UI 2.0" -> "2.0" */
const shortVersion = (v: string): string => v.replace(/^Experience UI\s*/i, '');

export const EXPERIENCE_LATEST = {
  version: shortVersion(latestExperience.version),
  android: latestExperience.androidVersion,
  date: latestExperience.releaseDate,
  tag: latestExperience.tag,
};

export const APP_COUNT = EXPERIENCE_APPS.length;
export const APPS = EXPERIENCE_APPS.map((a) => ({ name: a.name.replace(/^Experience\s+/, ''), icon: asset(`assets/apps/${a.icon}`) }));
export const APPS_RELEASE = EXPERIENCE_UI_BUILDS.find((b) => b.id === 'experienceui-apps-android9');

/** One row per device / target: the newest Experience UI build for it. */
export interface ExperienceTarget {
  device: string;
  name: string;
  oem: string;
  kind: ExperienceUiBuild['kind'];
  version: string;
  android: string;
  date: string;
  size: string;
  tag: string;
  image?: string;
}

const DEVICE_RENDERS: Record<string, string> = { chagalllte: 'assets/devices/chagalllte.webp' };

export const EXPERIENCE_TARGETS: ExperienceTarget[] = Object.values(
  experienceRoms.reduce<Record<string, ExperienceUiBuild>>((acc, b) => {
    const seen = acc[b.device];
    if (!seen || newestFirst(b, seen) < 0) acc[b.device] = b;
    return acc;
  }, {}),
).map((b) => ({
  device: b.device,
  name: b.kind === 'GSI' ? 'Treble GSI (arm64 A/B)' : b.deviceName,
  oem: b.oem,
  kind: b.kind,
  version: shortVersion(b.version),
  android: b.androidVersion,
  date: b.releaseDate,
  size: b.fileSize,
  tag: b.tag,
  image: DEVICE_RENDERS[b.device] ? asset(DEVICE_RENDERS[b.device]) : undefined,
}));

export const SPOTLIGHT = EXPERIENCE_TARGETS.find((t) => t.image) ?? EXPERIENCE_TARGETS[0];

/* ---------- Experience Updater ---------- */

const updater = EXPERIENCE_UI_BUILDS.find((b) => b.id.startsWith('experience-updater'));
const PRE_RELEASE = /\s*\(?pre-?release\)?/i;

/** A release note that limits or warns (untested, one device only, something required), not a feature. */
export const isCaution = (point: string): boolean => /pre-?release|untested|never run|only for|made only|not for|required/i.test(point);

export const UPDATER = updater
  ? {
      version: updater.version.replace(/^Experience Updater\s*/i, '').replace(PRE_RELEASE, '').trim(),
      preRelease: PRE_RELEASE.test(updater.version),
      device: 'Huawei Y9 2019 (JKM-LX2)',
      android: updater.androidVersion,
      size: updater.fileSize,
      date: updater.releaseDate,
      notesUrl: releaseTagUrl(updater.tag),
      points: updater.features.map((text) => ({ text, caution: isCaution(text) })),
    }
  : null;

/* ---------- ROM catalogue ---------- */

export type LogoId = 'lineageos' | 'pixelos' | 'dotos' | 'experienceui' | 'android';

export interface RomCard {
  id: string;
  name: string;
  logo: LogoId;
  blurb: string;
  facts: string[];
  link?: { label: string; href: string };
  featured?: boolean;
}

const latestDotos = [...DOTOS_BUILDS].sort(newestFirst)[0];
const latestPixel = [...PIXEL_UI_BUILDS].sort(newestFirst)[0];

export const ROMS: RomCard[] = [
  {
    id: 'experienceui',
    name: 'Experience UI',
    logo: 'experienceui',
    blurb: 'One UI × Liquid Glass on Android, with its own suite of native apps, Desktop Mode and dynamic colour.',
    facts: [`Latest ${EXPERIENCE_LATEST.version}`, EXPERIENCE_LATEST.android, `${APP_COUNT} native apps`],
    link: { label: 'Releases on GitHub', href: RELEASES_URL },
    featured: true,
  },
  {
    id: 'lineageos',
    name: 'LineageOS',
    logo: 'lineageos',
    blurb: 'The open-source base most custom ROMs start from. Official builds, recoveries and the device wiki.',
    facts: ['Official builds', 'Lineage recovery'],
    link: { label: 'download.lineageos.org', href: 'https://download.lineageos.org' },
  },
  {
    id: 'pixelos',
    name: 'PixelOS',
    logo: 'pixelos',
    blurb: 'The Pixel look and Pixel features on phones Google never made.',
    facts: [latestPixel.androidVersion, `${uniqueCount(PIXEL_UI_BUILDS.map((b) => b.device))} devices listed`],
    link: { label: 'pixelos.net', href: 'https://pixelos.net' },
  },
  {
    id: 'dotos',
    name: 'dotOS',
    logo: 'dotos',
    blurb: 'A bespoke interface with deep customisation, kept here as an archive of its final releases.',
    facts: [`v${latestDotos.version}`, latestDotos.androidVersion, `${uniqueCount(DOTOS_BUILDS.map((b) => b.device))} devices`],
    link: { label: 'dotOS on GitHub', href: 'https://github.com/DotOS' },
  },
  {
    id: 'gsi',
    name: 'Community GSIs',
    logo: 'android',
    blurb: 'Generic system images for any Project Treble phone, from trusted community builders.',
    facts: ['arm64 A/B', 'Treble'],
  },
];

/* ---------- What's new (each card follows a step in dev-status.json) ---------- */

export interface NewFeature {
  stepId: string;
  icon: 'usb' | 'assistant' | 'search' | 'support';
  title: string;
  body: string;
}

export const NEW_FEATURES: NewFeature[] = [
  {
    stepId: 'flasher',
    icon: 'usb',
    title: 'USB flashing in the browser',
    // No status words in any body: the chip under each card shows the live status from dev-status.json.
    body: "A link to Google's official Android Flash Tool, which flashes phones over USB from Chrome or Edge.",
  },
  {
    stepId: 'assistant',
    icon: 'assistant',
    title: 'An assistant powered by Claude',
    body: 'Ask which build fits your phone, what a file does, or what to do next while you flash.',
  },
  {
    stepId: 'search',
    icon: 'search',
    title: 'Easier to find',
    body: 'Clear page titles, a sitemap and structured data, so search engines send you to the right build.',
  },
  {
    stepId: 'support',
    icon: 'support',
    title: 'Support the project',
    body: 'A simple place to help keep the builds, the hosting and the site going.',
  },
];
