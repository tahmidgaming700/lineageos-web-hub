/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { ExperienceUiBuild } from '../types';

export const EXPERIENCE_REPO = 'tahmidgaming700/Experience-Ui-Apps';
export const EXPERIENCE_REPO_URL = `https://github.com/${EXPERIENCE_REPO}`;
export const EXPERIENCE_RELEASES_API = `https://api.github.com/repos/${EXPERIENCE_REPO}/releases/tags/`;
/** One page of the releases list covers every tag the site reads (see src/lib/githubRelease.ts). */
export const EXPERIENCE_RELEASES_PER_PAGE = 100;
export const EXPERIENCE_RELEASES_LIST_API = `https://api.github.com/repos/${EXPERIENCE_REPO}/releases?per_page=${EXPERIENCE_RELEASES_PER_PAGE}`;

/** Direct, permanent download URL of a release file (no release page in between). */
export const releaseFileUrl = (tag: string, file: string): string =>
  `${EXPERIENCE_REPO_URL}/releases/download/${tag}/${file}`;

export interface ExperienceUiFeature {
  title: string;
  category: string;
  description: string;
  tag: string;
}

export const EXPERIENCE_UI_HIGHLIGHT_FEATURES: ExperienceUiFeature[] = [
  {
    title: 'One UI × Liquid Glass design',
    category: 'Design',
    description:
      'Tall One UI-style headers that keep titles within thumb reach, rounded grouped cards, and a Liquid Glass material: translucent panels with specular sheen and hairline highlights, over an ambient colour backdrop.',
    tag: 'Signature',
  },
  {
    title: 'One UI Home launcher',
    category: 'Launcher',
    description:
      'Paged home grid with page dots, a floating glass dock with five favourites, swipe-up paged app drawer with a glass search pill, squircle icons, and long-press menus.',
    tag: 'Core UI',
  },
  {
    title: '15 native Material apps',
    category: 'Apps',
    description:
      'Launcher, Settings, Setup Wizard, Dialer, Messages, Contacts, Notes, Clock, Calendar, Calculator, Files, Gallery, Camera, Converter and Desktop — all built in Jetpack Compose from one design system.',
    tag: 'Suite',
  },
  {
    title: 'Desktop Mode (DeX / macOS style)',
    category: 'Productivity',
    description:
      'Cast to a TV or a Windows PC in wireless-display mode for a desktop with a menu bar, dock, freeform windows and a launchpad; the phone becomes the trackpad. Also published as a standalone APK for Android 9+.',
    tag: 'Exclusive',
  },
  {
    title: 'Dynamic colour on Android 11',
    category: 'Theming',
    description:
      'Every app derives its tonal palette from one seed (your accent or the wallpaper) with the same HCT algorithm Android 12+ uses — live, without restarting apps.',
    tag: 'Design',
  },
  {
    title: 'Android TV-style boot animation',
    category: 'Branding',
    description:
      '"powered by Experience UI" dissolves into the four Experience blobs, which float, then merge into a pink → violet gradient that reveals the Experience UI logo. The Setup Wizard welcome clip mirrors it.',
    tag: 'Branding',
  },
];

export const EXPERIENCE_UI_BUILDS: ExperienceUiBuild[] = [
  {
    id: 'experienceui-2-gsi-arm64-bgs',
    kind: 'GSI',
    device: 'arm64_bgS',
    deviceName: 'Treble GSI · arm64 A/B · Pixel Experience base',
    oem: 'Generic',
    version: 'Experience UI 2.0',
    androidVersion: 'Android 12L',
    releaseDate: '2026-12-08',
    tag: 'experience-ui-2.0',
    primaryAsset: '^ExperienceUI-2\\.0-arm64_bgS\\.img\\.xz$',
    filename: 'ExperienceUI-2.0-arm64_bgS.img.xz',
    fileSize: '~1.2 GB',
    downloadUrl: releaseFileUrl('experience-ui-2.0', 'ExperienceUI-2.0-arm64_bgS.img.xz'),
    features: [
      'Pixel Experience 12.1 (ponces, phh v416) base with the 15 Experience apps',
      'phh-su built in (Superuser app included); no Magisk needed',
      'System image (.img.xz) for fastboot, plus a TWRP zip that never wipes data',
      'Not boot-tested on hardware; security patch 2022-11-05 (base, unchanged)',
    ],
    maintainer: 'tahmidgaming700',
    changelog: [
      '2.0: Android 12L on the Pixel Experience base, a major update',
      '2.0: blurred glass backdrops and Material You colours in the Experience apps on Android 12',
      '2.0: phh-su root built in for TWRP updates from Settings',
      '2.0: upgrading from 1.x keeps apps and data (untested; back up first)',
      'The Pixel Experience base reports a Pixel identity to some Google apps (upstream, not changed by Experience UI)',
    ],
  },
  {
    id: 'experienceui-2-jkm-lx2',
    kind: 'Device',
    device: 'jkm-lx2',
    deviceName: 'Huawei Y9 2019 (JKM-LX2)',
    oem: 'Huawei',
    version: 'Experience UI 2.0',
    androidVersion: 'Android 12L',
    releaseDate: '2026-12-08',
    tag: 'experience-ui-2.0-jkm-lx2',
    primaryAsset: '^ExperienceUI-2\\.0-jkm-lx2\\.zip$',
    filename: 'ExperienceUI-2.0-jkm-lx2.zip',
    fileSize: '~1.2 GB',
    downloadUrl: releaseFileUrl('experience-ui-2.0-jkm-lx2', 'ExperienceUI-2.0-jkm-lx2.zip'),
    recoveryUrl: releaseFileUrl('twrp-jkm-lx2', 'ExperienceTWRP-jkm-lx2.img'),
    features: [
      'Experience UI 2.0 fitted to the JKM-LX2 system partition (EMUI 9.1 vendor)',
      'TWRP zip: writes only system, checks size, SHA-256 and the Android 9 vendor first, never wipes',
      'Offered to 1.x phones in Settings › System updates (TWRP install, phh-su)',
      'Not boot-tested; TWRP cannot back up Data on this phone, so back up from Android first',
    ],
    maintainer: 'tahmidgaming700',
    changelog: [
      '2.0: Android 12L on the Pixel Experience base, with phh-su built in',
      '2.0: upgrade from 1.x keeps apps and data (untested); remove Magisk first if you added it',
    ],
  },
  {
    // Pre-release, made for one phone only. Facts from the experience-updater-1.1 release notes.
    id: 'experience-updater-1.1-jkm-lx2',
    kind: 'Apps',
    device: 'jkm-lx2',
    deviceName: 'Experience Updater · Huawei Y9 2019 (JKM-LX2) only',
    oem: 'Huawei',
    version: 'Experience Updater 1.1 (pre-release)',
    androidVersion: 'Android 11+ (minSdk 30)',
    releaseDate: '2026-12-15',
    tag: 'experience-updater-1.1',
    primaryAsset: '^ExperienceUpdater-1\\.1\\.apk$',
    filename: 'ExperienceUpdater-1.1.apk',
    fileSize: '~3.7 MB',
    downloadUrl: releaseFileUrl('experience-updater-1.1', 'ExperienceUpdater-1.1.apk'),
    features: [
      'Pre-release and untested: built and unit-tested on a computer only, never run on a phone',
      'Made only for the Huawei Y9 2019 (JKM-LX2); not for any other device',
      'Ordinary app (package com.experience.updater): no root or system permission needed',
      'A microSD card is required: updates are saved there because recovery cannot read internal storage',
    ],
    maintainer: 'tahmidgaming700',
    changelog: [
      '1.1: uninstall Experience Updater 1.0 first; 1.0 used a one-off signing key, so 1.1 cannot install over it',
      'Read the release notes on GitHub before installing',
    ],
  },
  {
    id: 'experienceui-gsi-arm64-bgs',
    kind: 'GSI',
    device: 'arm64_bgS',
    deviceName: 'Treble GSI · arm64 A/B · GApps',
    oem: 'Generic',
    version: 'Experience UI 1.0.3',
    androidVersion: 'Android 11',
    releaseDate: '2026-12-08',
    tag: 'experience-ui-1.0.3',
    primaryAsset: '^ExperienceUI-1\\.0\\.3-arm64_bgS\\.img\\.xz$',
    filename: 'ExperienceUI-1.0.3-arm64_bgS.img.xz',
    fileSize: '~1.3 GB',
    downloadUrl: releaseFileUrl('experience-ui-1.0.3', 'ExperienceUI-1.0.3-arm64_bgS.img.xz'),
    features: [
      'LineageOS 18.1 arm64_bgS (AndyYan) + TrebleDroid base',
      'System image (.img.xz) for fastboot, plus a recovery zip',
      'Image checks and OTA check in CI (not boot-tested on hardware)',
      'Any Project Treble device with an arm64 A/B system partition',
    ],
    maintainer: 'tahmidgaming700',
    changelog: [
      '1.0.3: Play Protect certification fix: Settings › Play Protect certification helps you register this device with Google (nothing is spoofed)',
      '1.0.3: Liquid Glass 2 design update and readable list titles in dark theme',
      '1.0.2: Setup Wizard now offers Google account sign-in (Google’s own sign-in screens, skippable)',
      'Security patch level unchanged (LineageOS 18.1 base)',
      'Root beta: official Magisk v31.1 (TWRP zip + app) in the experience-ui-1.0.3-beta-root pre-release',
      'One UI × Liquid Glass design system across all 15 apps',
      'One UI Home-style launcher: glass dock, paged drawer, squircle icons',
      'Desktop Mode preinstalled; Liquid Glass default wallpaper',
      'Android TV-style boot animation and matching welcome video',
    ],
  },
  {
    id: 'experienceui-jkm-lx2',
    kind: 'Device',
    device: 'jkm-lx2',
    deviceName: 'Huawei Y9 2019 (JKM-LX2)',
    oem: 'Huawei',
    version: 'Experience UI 1.0.3',
    androidVersion: 'Android 11',
    releaseDate: '2026-12-08',
    tag: 'experience-ui-1.0.3-jkm-lx2',
    primaryAsset: '^ExperienceUI-1\\.0\\.3-jkm-lx2\\.zip$',
    filename: 'ExperienceUI-1.0.3-jkm-lx2.zip',
    fileSize: '~1.1 GB',
    downloadUrl: releaseFileUrl('experience-ui-1.0.3-jkm-lx2', 'ExperienceUI-1.0.3-jkm-lx2.zip'),
    recoveryUrl: releaseFileUrl('twrp-jkm-lx2', 'ExperienceTWRP-jkm-lx2.img'),
    features: [
      'The Experience UI GSI fitted to the JKM-LX2 system partition',
      'TWRP zip: writes only the system partition and checks size and SHA-256 first',
      'Updates from Settings › System updates through TWRP (OpenRecoveryScript, phh-su)',
      'EMUI 9.1 (Android 9) vendor required; not boot-tested on hardware',
    ],
    maintainer: 'tahmidgaming700',
    changelog: [
      '1.0.3: Play Protect certification fix (register the device with Google; nothing is spoofed)',
      '1.0.3: Liquid Glass 2 design update and readable list titles in dark theme',
    ],
  },
  {
    id: 'experienceui-chagalllte',
    kind: 'Device',
    device: 'chagalllte',
    deviceName: 'Galaxy Tab S 10.5 (LTE)',
    oem: 'Samsung',
    version: 'Experience UI 1.0.2',
    androidVersion: 'Android 11',
    releaseDate: '2026-12-06',
    tag: 'experience-ui-1.0.2-chagalllte',
    primaryAsset: '^ExperienceUI-1\\.0\\.2-chagalllte\\.zip$',
    filename: 'ExperienceUI-1.0.2-chagalllte.zip',
    fileSize: '~500 MB',
    downloadUrl: releaseFileUrl('experience-ui-1.0.2-chagalllte', 'ExperienceUI-1.0.2-chagalllte.zip'),
    recoveryUrl: releaseFileUrl('experience-ui-1.0.2-chagalllte', 'ExperienceTWRP-chagalllte-3.7.0_9.img'),
    features: [
      'Built on the unofficial LineageOS 18.1 chagalllte package',
      'Block-based OTA zip signed for recovery (TWRP / Lineage recovery)',
      'Experience-reskinned TWRP 3.7.0_9 image (.img and Odin .tar.md5)',
      'Tablet-optimised layouts in every Experience app',
    ],
    maintainer: 'tahmidgaming700',
    changelog: [
      '1.0.2: Setup Wizard update (Google sign-in step shows only if Google apps are installed)',
      'Root beta: flash the Magisk v31.1 zip in TWRP after Experience UI (experience-ui-1.0.2-beta-root)',
      'One UI × Liquid Glass design system across all 15 apps',
      'One UI Home-style launcher with glass dock and paged drawer',
      'Desktop Mode preinstalled (cast the tablet to a TV or PC)',
    ],
  },
  {
    id: 'experienceui-apps-android9',
    kind: 'Apps',
    device: 'any',
    deviceName: 'Experience apps bundle · Android 9+',
    oem: 'Any',
    version: 'Experience apps 1.0.3',
    androidVersion: 'Android 9 – 16',
    releaseDate: '2026-12-08',
    tag: 'experience-ui-1.0.3-apps-android9',
    primaryAsset: '^ExperienceUI-apps-android9\\.zip$',
    filename: 'ExperienceUI-apps-android9.zip',
    fileSize: '~30 MB',
    downloadUrl: releaseFileUrl('experience-ui-1.0.3-apps-android9', 'ExperienceUI-apps-android9.zip'),
    features: [
      'All 15 apps as installable APKs for any Android 9+ device',
      'Includes Experience Desktop (Desktop Mode) as a standalone app',
      'Test-key signed; sideload without root',
    ],
    maintainer: 'tahmidgaming700',
  },
];
