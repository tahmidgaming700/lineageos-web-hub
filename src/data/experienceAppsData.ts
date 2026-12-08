/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * The Experience apps download page (section "apps").
 *
 * Everything here was checked against tahmidgaming700/Experience-Ui-Apps:
 * - file names, sizes and SHA-256: the release experience-ui-1.0.3-apps-android9
 *   (sizes and digests are NOT stored here; the page reads them live from the GitHub
 *   releases API and shows no size when the API is unreachable);
 * - names: each module's res/values/strings.xml (app_name);
 * - descriptions: the repository README's app table / the module's own strings;
 * - "On stock Android 9" notes: the release README, word for word in substance;
 * - package names: each module's build.gradle.kts (applicationId);
 * - version / min SDK: apps/experience-suite/gradle.properties (experience.versionName)
 *   and the release workflow (-Pexperience.minSdk=28, targetSdk 30).
 * Icons in public/assets/apps/ are the apps' own adaptive launcher icons
 * (mipmap-anydpi-v26/ic_launcher.xml: colour background + vector foreground),
 * converted to SVG and cropped to the launcher-visible 72 dp.
 */

import { EXPERIENCE_REPO_URL, releaseFileUrl } from './experienceuiData';

export const APPS_TAG = 'experience-ui-1.0.3-apps-android9';
export const APPS_VERSION = '1.0.3';
export const APPS_MIN_ANDROID = 'Android 9 (API 28)';
export const APPS_TARGET_SDK = 30;
export const APPS_ZIP = 'ExperienceUI-apps-android9.zip';
export const APPS_SUMS = 'SHA256SUMS';
export const APPS_README = 'README.md';
export const APPS_SOURCE_URL = `${EXPERIENCE_REPO_URL}/tree/main/apps/experience-suite`;

/**
 * Android TV edition: the release does not exist until the TV workflow publishes it. The page
 * looks the tag up in the live releases list (src/lib/githubRelease.ts) and links only to
 * assets that list actually contains.
 */
export const TV_TAG = 'experience-ui-1.0.1-tv';
export const TV_IMAGE = 'ExperienceUI-1.0.1-tv-a64_bgN.img.xz';
export const TV_FLASHABLE_ZIP = 'ExperienceUI-1.0.1-tv-a64_bgN.zip';

export type AppCategory = 'productivity' | 'communication' | 'media' | 'system';

export const APP_CATEGORIES: { id: AppCategory | 'all'; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'productivity', label: 'Productivity' },
  { id: 'communication', label: 'Communication' },
  { id: 'media', label: 'Media & files' },
  { id: 'system', label: 'System' },
];

/**
 * How the release README rates each app on a plain (non-Experience UI) Android 9 phone.
 * 'preview' is not a README rating: for Setup Wizard the README only says to use its
 * "Setup preview" icon, so the label is just "Preview" and the note carries the README text.
 */
export type SupportLevel = 'full' | 'works' | 'mostly' | 'limited' | 'preview';

export const SUPPORT_LABEL: Record<SupportLevel, string> = {
  full: 'Full',
  works: 'Works',
  mostly: 'Mostly',
  limited: 'Limited',
  preview: 'Preview',
};

export interface ExperienceApp {
  /** Gradle module name in apps/experience-suite. */
  module: string;
  /** Launcher label (app_name). */
  name: string;
  /** Release asset name. */
  file: string;
  packageName: string;
  /** File name under public/assets/apps/. */
  icon: string;
  category: AppCategory;
  description: string;
  support: SupportLevel;
  /** What the release README says about this app on stock Android 9. */
  supportNote: string;
}

export const EXPERIENCE_APPS: ExperienceApp[] = [
  {
    module: 'notes',
    name: 'Notes',
    file: 'ExperienceNotes.apk',
    packageName: 'com.experience.notes',
    icon: 'notes.svg',
    category: 'productivity',
    description: 'Notes and checklists with colours, pin, archive and trash, search and autosave.',
    support: 'full',
    supportNote: 'No system dependencies.',
  },
  {
    module: 'calendar',
    name: 'Calendar',
    file: 'ExperienceCalendar.apk',
    packageName: 'com.experience.calendar',
    icon: 'calendar.svg',
    category: 'productivity',
    description: 'Month, agenda and day views with recurring events, reminders and notifications.',
    support: 'works',
    supportNote: 'Works through the system Calendar provider.',
  },
  {
    module: 'clock',
    name: 'Clock',
    file: 'ExperienceClock.apk',
    packageName: 'com.experience.clock',
    icon: 'clock.svg',
    category: 'productivity',
    description: 'Alarms, world clocks, multiple timers and a stopwatch.',
    support: 'full',
    supportNote: 'No system dependencies.',
  },
  {
    module: 'calculator',
    name: 'Calculator',
    file: 'ExperienceCalculator.apk',
    packageName: 'com.experience.calculator',
    icon: 'calculator.svg',
    category: 'productivity',
    description: 'Exact calculator with its own decimal engine, history and a scientific panel.',
    support: 'full',
    supportNote: 'No system dependencies.',
  },
  {
    module: 'converter',
    name: 'Converter',
    file: 'ExperienceConverter.apk',
    packageName: 'com.experience.converter',
    icon: 'converter.svg',
    category: 'productivity',
    description: '13 unit categories with exact conversion factors, plus number bases.',
    support: 'full',
    supportNote: 'No system dependencies.',
  },
  {
    module: 'desktop',
    name: 'Experience Desktop',
    file: 'ExperienceDesktop.apk',
    packageName: 'com.experience.desktop',
    icon: 'desktop.svg',
    category: 'productivity',
    description: 'Desktop Mode: cast Experience UI to a TV or PC and use your phone as a trackpad.',
    support: 'works',
    supportNote:
      'Preview the desktop on the phone, or cast to a TV or PC; launching other apps onto the external screen depends on the device.',
  },
  {
    module: 'dialer',
    name: 'Phone',
    file: 'ExperienceDialer.apk',
    packageName: 'com.experience.dialer',
    icon: 'dialer.svg',
    category: 'communication',
    description: 'Keypad with T9, recents, favourites and an in-call screen.',
    support: 'limited',
    supportNote:
      'Calls work after granting permissions, but becoming the default phone app uses the Android 10+ RoleManager, so that part is skipped on Android 9.',
  },
  {
    module: 'messages',
    name: 'Messages',
    file: 'ExperienceMessages.apk',
    packageName: 'com.experience.messages',
    icon: 'messages.svg',
    category: 'communication',
    description: 'SMS conversations with delivery status, direct reply and multi-SIM (no MMS).',
    support: 'limited',
    supportNote:
      'SMS works after granting permissions, but becoming the default SMS app uses the Android 10+ RoleManager, so that part is skipped on Android 9.',
  },
  {
    module: 'contacts',
    name: 'Contacts',
    file: 'ExperienceContacts.apk',
    packageName: 'com.experience.contacts',
    icon: 'contacts.svg',
    category: 'communication',
    description: 'Contact list, details and editor with photos, plus vCard import and export.',
    support: 'works',
    supportNote: 'Works through the system Contacts provider.',
  },
  {
    module: 'camera',
    name: 'Camera',
    file: 'ExperienceCamera.apk',
    packageName: 'com.experience.camera',
    icon: 'camera.svg',
    category: 'media',
    description: 'Photo and video with flash, timer, grid, focus and zoom.',
    support: 'works',
    supportNote: 'Works (CameraX); thumbnails use a pre-Android-10 path.',
  },
  {
    module: 'gallery',
    name: 'Gallery',
    file: 'ExperienceGallery.apk',
    packageName: 'com.experience.gallery',
    icon: 'gallery.svg',
    category: 'media',
    description: 'Photo timeline, albums, a zoomable viewer and video playback.',
    support: 'mostly',
    supportNote: 'Viewing works with storage permission; the Android 11 delete and favourite dialogs are skipped.',
  },
  {
    module: 'files',
    name: 'Files',
    file: 'ExperienceFiles.apk',
    packageName: 'com.experience.files',
    icon: 'files.svg',
    category: 'media',
    description: 'Browse storage by volume or category, search, copy and move, and extract zips.',
    support: 'limited',
    supportNote:
      'Its all-files access uses the Android 11 MANAGE_EXTERNAL_STORAGE flow, which does not exist on Android 9.',
  },
  {
    module: 'launcher',
    name: 'Experience Launcher',
    file: 'ExperienceLauncher.apk',
    packageName: 'com.experience.launcher',
    icon: 'launcher.svg',
    category: 'system',
    description: 'One UI Home-style paged home screen with a dock and a searchable app drawer.',
    support: 'works',
    // README wording; the card's install notes spell out the stock Android 9 path.
    supportNote: 'Works as a home app: set it in Settings → Home.',
  },
  {
    module: 'settings',
    name: 'Experience Settings',
    file: 'ExperienceSettings.apk',
    packageName: 'com.experience.settings',
    icon: 'settings.svg',
    category: 'system',
    description: 'Searchable settings hub with Experience Style colours, About and System updates.',
    support: 'limited',
    supportNote:
      'Pages open, but accent overlays, secure-settings toggles and default-app roles need Experience UI / system permissions.',
  },
  {
    module: 'setupwizard',
    name: 'Experience Setup Wizard',
    file: 'ExperienceSetupWizard.apk',
    packageName: 'com.experience.setupwizard',
    icon: 'setupwizard.svg',
    category: 'system',
    description: 'First-boot setup: language, Wi-Fi, date and time, privacy, accounts and navigation mode.',
    support: 'preview',
    supportNote:
      'Use the "Setup preview" icon (a read-only walkthrough); the real first-boot flow needs system permissions.',
  },
];

/**
 * Android TV apps the TV workflow builds (scripts/gsi/repack-tv.sh MODULES). The TV
 * release as currently defined publishes the system image and flashable zip, not
 * separate APKs; if APK assets do appear in the release, they are listed with these
 * names and icons.
 */
export const TV_APP_INFO: Record<string, { name: string; icon: string; description?: string }> = {
  'ExperienceTvLauncher.apk': {
    name: 'Experience TV Home',
    icon: 'tvlauncher.svg',
    description: 'Liquid Glass home screen for the remote, with rows for favourites, Experience apps and TV apps.',
  },
  'ExperienceSettings.apk': { name: 'Experience Settings', icon: 'settings.svg' },
  'ExperienceFiles.apk': { name: 'Files', icon: 'files.svg' },
  'ExperienceGallery.apk': { name: 'Gallery', icon: 'gallery.svg' },
  'ExperienceNotes.apk': { name: 'Notes', icon: 'notes.svg' },
  'ExperienceClock.apk': { name: 'Clock', icon: 'clock.svg' },
  'ExperienceCalculator.apk': { name: 'Calculator', icon: 'calculator.svg' },
  'ExperienceConverter.apk': { name: 'Converter', icon: 'converter.svg' },
  'ExperienceCalendar.apk': { name: 'Calendar', icon: 'calendar.svg' },
};

export const appFileUrl = (file: string): string => releaseFileUrl(APPS_TAG, file);

/** Release asset as returned by the GitHub releases API. */
export interface ReleaseAsset {
  name: string;
  size: number;
  browser_download_url: string;
  /** "sha256:<hex>", computed by GitHub for every uploaded asset. */
  digest?: string | null;
}

export interface ReleaseInfo {
  tag_name?: string;
  html_url?: string;
  published_at?: string;
  prerelease?: boolean;
  draft?: boolean;
  body?: string;
  assets: ReleaseAsset[];
}

export const sha256Of = (asset?: ReleaseAsset): string | undefined =>
  asset?.digest && /^sha256:[0-9a-f]{64}$/.test(asset.digest) ? asset.digest.slice(7) : undefined;

export const formatBytes = (bytes: number): string => {
  if (bytes >= 1024 ** 3) return `${(bytes / 1024 ** 3).toFixed(2)} GB`;
  if (bytes >= 1024 ** 2) return `${(bytes / 1024 ** 2).toFixed(1)} MB`;
  if (bytes >= 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${bytes} B`;
};

export interface TvFiles {
  image?: ReleaseAsset;
  zip?: ReleaseAsset;
  sums?: ReleaseAsset;
  apks: ReleaseAsset[];
}

/**
 * Picks the downloadable TV files from the live release (pure; unit-tested). Returns null when
 * the release has nothing to download, so the page renders no TV section at all.
 */
export const selectTvFiles = (release: ReleaseInfo): TvFiles | null => {
  const byName = new Map(release.assets.map((a) => [a.name, a]));
  const files: TvFiles = {
    image: byName.get(TV_IMAGE),
    zip: byName.get(TV_FLASHABLE_ZIP),
    sums: byName.get('SHA256SUMS'),
    apks: release.assets.filter((a) => a.name.endsWith('.apk')),
  };
  return files.image || files.zip || files.apks.length > 0 ? files : null;
};
