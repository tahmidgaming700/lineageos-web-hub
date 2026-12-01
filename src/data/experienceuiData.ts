/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { ExperienceUiBuild } from '../types';

export const EXPERIENCE_REPO = 'tahmidgaming700/Experience-Ui-Apps';
export const EXPERIENCE_REPO_URL = `https://github.com/${EXPERIENCE_REPO}`;
export const EXPERIENCE_RELEASES_API = `https://api.github.com/repos/${EXPERIENCE_REPO}/releases/tags/`;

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
    id: 'experienceui-gsi-arm64-bgs',
    kind: 'GSI',
    device: 'arm64_bgS',
    deviceName: 'Treble GSI · arm64 A/B · GApps',
    oem: 'Generic',
    version: 'Experience UI 1.0',
    androidVersion: 'Android 11',
    releaseDate: '2026-11-29',
    tag: 'experience-ui-1.0.0',
    primaryAsset: 'arm64_bgS\\.zip$',
    filename: 'ExperienceUI-1.0.0-arm64_bgS.zip',
    fileSize: '~1.35 GB',
    downloadUrl: `${EXPERIENCE_REPO_URL}/releases/tag/experience-ui-1.0.0`,
    features: [
      'LineageOS 18.1 arm64_bgS (AndyYan) + TrebleDroid base',
      'Flashable zip (AOSP test key) and raw system image (.img.xz)',
      'Static image verification report in every release',
      'Any Project Treble device with an arm64 A/B system partition',
    ],
    maintainer: 'tahmidgaming700',
    changelog: [
      'One UI × Liquid Glass design system across all 15 apps',
      'One UI Home-style launcher: glass dock, paged drawer, squircle icons',
      'Desktop Mode preinstalled; Liquid Glass default wallpaper',
      'Android TV-style boot animation and matching welcome video',
    ],
  },
  {
    id: 'experienceui-chagalllte',
    kind: 'Device',
    device: 'chagalllte',
    deviceName: 'Galaxy Tab S 10.5 (LTE)',
    oem: 'Samsung',
    version: 'Experience UI 1.0',
    androidVersion: 'Android 11',
    releaseDate: '2026-11-29',
    tag: 'experience-ui-1.0.0-chagalllte',
    primaryAsset: 'chagalllte\\.zip$',
    filename: 'ExperienceUI-1.0.0-chagalllte.zip',
    fileSize: '~500 MB',
    downloadUrl: `${EXPERIENCE_REPO_URL}/releases/tag/experience-ui-1.0.0-chagalllte`,
    recoveryUrl: `${EXPERIENCE_REPO_URL}/releases/tag/experience-ui-1.0.0-chagalllte`,
    features: [
      'Built on the unofficial LineageOS 18.1 chagalllte package',
      'Block-based OTA zip signed for recovery (TWRP / Lineage recovery)',
      'Experience-reskinned TWRP 3.7.0_9 image (.img and Odin .tar.md5)',
      'Tablet-optimised layouts in every Experience app',
    ],
    maintainer: 'tahmidgaming700',
    changelog: [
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
    version: 'Experience apps 1.0.0',
    androidVersion: 'Android 9 – 16',
    releaseDate: '2026-11-29',
    tag: 'experience-ui-1.0.0-apps-android9',
    primaryAsset: 'apps-android9\\.zip$',
    filename: 'ExperienceUI-apps-android9.zip',
    fileSize: '~60 MB',
    downloadUrl: `${EXPERIENCE_REPO_URL}/releases/tag/experience-ui-1.0.0-apps-android9`,
    features: [
      'All 15 apps as installable APKs for any Android 9+ device',
      'Includes Experience Desktop (Desktop Mode) as a standalone app',
      'Test-key signed; sideload without root',
    ],
    maintainer: 'tahmidgaming700',
  },
];
