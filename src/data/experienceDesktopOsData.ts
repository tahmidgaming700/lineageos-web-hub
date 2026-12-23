/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * Experience Desktop OS: Android 13 for x86_64 PCs, a remaster of BlissOS 16.9.7 FOSS with Experience's own
 * desktop shell, apps (Experience Updater included since 1.0.1) and boot artwork. Source and release notes
 * live in the Experience-Ui-Apps repository (desktop-os/VERSION, desktop-os/, scripts/desktopos/,
 * docs/releases/experience-desktop-os-<version>.md).
 *
 * Everything on the page comes from here, so the honesty wording is checked by tests/run-tests.ts. Release
 * state (published or not, files, sizes, SHA-256) is read live from the shared releases list: the page
 * shows the newest experience-desktop-os-<version> release (newestDesktopOsRelease), not one fixed tag.
 *
 * The pictures in public/assets/desktopos/ are artwork drawn by scripts/desktopos/make_branding.py in
 * Experience-Ui-Apps (wallpapers and the boot animation); boot-menu.webp is the ISO's UEFI GRUB menu captured
 * in a QEMU virtual machine with OVMF (scripts/desktopos/boottest.sh --menu-shots). None of them is a photo or
 * screenshot of a real PC.
 */

import { EXPERIENCE_REPO_URL } from './experienceuiData';
import type { ReleaseListState, ReleaseState } from '../lib/githubRelease';

export const DESKTOP_OS_NAME = 'Experience Desktop OS';
/** The newest version built (desktop-os/VERSION); shown until a newer release is published. */
export const DESKTOP_OS_VERSION = '1.0.1';
export const DESKTOP_OS_TAG_PREFIX = 'experience-desktop-os-';
export const DESKTOP_OS_TAG = `${DESKTOP_OS_TAG_PREFIX}${DESKTOP_OS_VERSION}`;
export const desktopOsReleaseUrl = (tag: string) => `${EXPERIENCE_REPO_URL}/releases/tag/${tag}`;
export const DESKTOP_OS_RELEASE_URL = desktopOsReleaseUrl(DESKTOP_OS_TAG);
/** The release notes are the release's body; the source tarball is one of its files. */
export const DESKTOP_OS_SOURCE_URL = EXPERIENCE_REPO_URL;
export const desktopOsIso = (version: string) => `ExperienceDesktopOS-${version}-x86_64.iso`;
export const DESKTOP_OS_ISO = desktopOsIso(DESKTOP_OS_VERSION);
/** The ISO of [version], or its parts when it had to be split under GitHub's 2 GiB per-file limit. */
export const desktopOsIsoPattern = (version: string) =>
  new RegExp(`^ExperienceDesktopOS-${version.replace(/\./g, '\\.')}-x86_64\\.iso(\\.part\\d+)?$`);
export const DESKTOP_OS_ISO_PATTERN = desktopOsIsoPattern(DESKTOP_OS_VERSION);

const TAG_VERSION = /^experience-desktop-os-(\d{1,6}(?:\.\d{1,6}){0,3})$/;

/** Numeric comparison of dotted versions: 1.0 < 1.0.1 < 1.1 < 2.0 < 10.0; 1.0 equals 1.0.0. */
export function compareDesktopOsVersions(a: string, b: string): number {
  const pa = a.split('.').map(Number);
  const pb = b.split('.').map(Number);
  for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
    const d = (pa[i] ?? 0) - (pb[i] ?? 0);
    if (d !== 0) return d < 0 ? -1 : 1;
  }
  return 0;
}

/**
 * The newest Experience Desktop OS release in the shared releases list (pure; unit-tested): drafts and
 * malformed tags are skipped, pre-releases count (every Desktop OS release so far is one). Without any,
 * a complete list means "not published yet" and the page shows [DESKTOP_OS_VERSION].
 */
export function newestDesktopOsRelease(list: ReleaseListState): { state: ReleaseState; version: string; tag: string } {
  const fallback = { version: DESKTOP_OS_VERSION, tag: DESKTOP_OS_TAG };
  if (list.status !== 'ok') return { state: list, ...fallback };
  let best: { version: string; index: number } | null = null;
  list.releases.forEach((r, index) => {
    const m = TAG_VERSION.exec(r.tag_name ?? '');
    if (!m || r.draft) return;
    if (!best || compareDesktopOsVersions(m[1], best.version) > 0) best = { version: m[1], index };
  });
  if (best === null) return { state: list.complete ? { status: 'missing' } : { status: 'error' }, ...fallback };
  const found: { version: string; index: number } = best;
  return { state: { status: 'ok', release: list.releases[found.index] }, version: found.version, tag: `${DESKTOP_OS_TAG_PREFIX}${found.version}` };
}

export const DESKTOP_OS_BASE = {
  name: 'BlissOS 16.9.7 FOSS',
  android: 'Android 13',
  file: 'Bliss-v16.9.7-x86_64-OFFICIAL-foss-20241011.iso',
  sha256: '735cb962ec6bd92b62eb82a812831a38d79a0dfdf12b7973d2d0f7ab001ba68e',
};

/** Shown at the top of the page, before anything else. */
export const DESKTOP_OS_STATUS =
  'Pre-release. It has not been tested on any real PC. The only test is an automatic boot test in a QEMU/KVM virtual machine on GitHub Actions (the ISO’s kernel is started directly, not through the boot menus); the release notes give its result.';

/** [since]: the first version that has it; the page hides it while an older version is the newest release. */
export const DESKTOP_OS_HIGHLIGHTS: { title: string; body: string; since?: string }[] = [
  {
    title: 'Experience Desktop',
    body: 'The new desktop shell: a Start menu with every app and search, a taskbar with your open apps, a system tray with network, notifications and the clock, and apps in resizable windows.',
  },
  {
    title: 'Experience apps',
    body: 'Files, Notes, Calculator, Calendar, Clock, Gallery and Converter come preinstalled. The base apps for the same jobs stay too.',
  },
  {
    title: 'Experience Updater (since 1.0.1)',
    body: 'Preinstalled and on the desktop: it checks for a newer Experience Desktop OS (by hand or once a day), downloads the ISO into Downloads, checks it against the release’s SHA256SUMS and shows the USB upgrade steps. It never installs anything itself and never needs root.',
    since: '1.0.1',
  },
  {
    title: 'No Google apps',
    body: 'No Play Store and no Google Play services. Get apps from F-Droid with Droid-ify (preinstalled), or install APK files.',
  },
  {
    title: 'Experience look from the first second',
    body: 'New UEFI and BIOS boot menus, a boot animation where the four Experience shapes spring in and morph, and an Experience wallpaper set by Experience Desktop.',
  },
];

export const DESKTOP_OS_REQUIREMENTS: { label: string; value: string }[] = [
  { label: 'Processor', value: '64-bit (x86_64) Intel or AMD' },
  { label: 'Memory', value: '4 GB RAM recommended' },
  { label: 'Firmware', value: 'UEFI or legacy BIOS' },
  { label: 'Secure Boot', value: 'Turn it off (booting with it on is unverified)' },
  { label: 'Live USB', value: 'A USB stick of 4 GB or more' },
  { label: 'Install', value: 'We suggest at least 16 GB of free disk space' },
  { label: 'Hardware support', value: 'The base’s drivers, unchanged and untested by us' },
];

export interface DesktopOsGuide {
  id: string;
  title: string;
  steps: string[];
  warning?: string;
}

/** The guides for [version] (the menu entries and the ISO name carry it). */
export const desktopOsTry = (version: string): DesktopOsGuide[] => [
  {
    id: 'usb',
    title: 'Live from a USB stick',
    steps: [
      'Ventoy: install Ventoy on the stick, copy the ISO onto it and pick the ISO in Ventoy’s menu.',
      'Rufus: select the ISO, press Start and choose “Write in DD Image mode”.',
      `Linux: sudo dd if=${desktopOsIso(version)} of=/dev/sdX bs=4M status=progress conv=fsync (check the disk name with lsblk first).`,
      `Start the PC from the stick (usually F12, F11, F9 or Esc) and choose “Experience Desktop OS ${version} (Live)”.`,
    ],
    warning: 'Writing the ISO erases the USB stick. Changes made in live mode are not kept.',
  },
  {
    id: 'vm',
    title: 'In a virtual machine',
    steps: [
      'Give the VM 4 GB of RAM, 4 CPUs and the ISO as a CD-ROM.',
      'QEMU/KVM: open “Virtual machine options” and choose “(Live) - QEMU/KVM, virgl” (with -device virtio-vga-gl -display gtk,gl=on).',
      'VirtualBox or VMware (type Linux 64-bit): choose “Virtual machine options → (Live) - VirtualBox/VMware, no GPU acceleration”.',
    ],
  },
  {
    id: 'install',
    title: 'Install to a disk',
    steps: [
      'Back up everything on the PC first.',
      `Start the ISO and choose “Experience Desktop OS ${version} - Install to hard disk”.`,
      'Pick or create a partition in the installer, then let it install the boot loader.',
      'Restart and remove the USB stick.',
    ],
    warning: 'Installing can erase a whole disk, including other systems and your files. Try it live first.',
  },
  {
    id: 'upgrade',
    title: 'Upgrade an installed PC',
    steps: [
      'Back up your data to another drive first.',
      'Experience Updater (on 1.0.1 and later) downloads the new ISO into Downloads and checks it; or download it here. Copy it to a Ventoy stick with Files, or write the stick on another computer.',
      `Write it to a USB stick, start the PC from it and choose “Experience Desktop OS ${version} - Install to hard disk”.`,
      'Choose the partition it is installed on and “Do not re-format”, then answer Yes when the installer finds the older version and asks to upgrade it.',
      'Install the GRUB boot loader again, do not Skip it: the upgrade renames the system folder, and the old boot menu still points to the old one, so the PC would not start.',
    ],
    warning:
      'From the installer’s source, not tried on a real PC: your data is kept only on ext4 or f2fs partitions. On FAT32, exFAT or NTFS the installer deletes the data image (data.img). Any file system choice other than “Do not re-format” erases the partition.',
  },
];

/** The highlights that [version] has (pure; unit-tested). */
export const desktopOsHighlights = (version: string) =>
  DESKTOP_OS_HIGHLIGHTS.filter((h) => !h.since || compareDesktopOsVersions(version, h.since) >= 0);

export const DESKTOP_OS_TRY: DesktopOsGuide[] = desktopOsTry(DESKTOP_OS_VERSION);

export const DESKTOP_OS_REMOVED: { item: string; why: string }[] = [
  { item: 'BlissOS Updater', why: 'Its updates would replace Experience Desktop OS with BlissOS. Experience Updater takes its place (since 1.0.1).' },
  { item: 'microG and Aurora Store', why: 'They use Google package names, signature spoofing or Google’s app catalogue.' },
  { item: 'Taskbar and Smart Dock', why: 'Replaced by Experience Desktop.' },
  { item: 'About BlissOS and BlissOS wallpapers', why: 'Base branding. Experience Desktop sets its own wallpaper.' },
  { item: 'FFUpdater', why: 'Its screens are a list of other companies’ browsers with their logos. Browsers are still in Droid-ify.' },
  { item: 'Fonts and theme styles named after other companies', why: '46 font files and 43 theme overlays: other companies’ fonts and trademarks.' },
  { item: 'rEFInd option in the installer', why: 'Its icons are other systems’ logos. The installer sets up GRUB on UEFI PCs.' },
];

/** Kept from the base, unchanged: what to know before installing. */
export const DESKTOP_OS_SECURITY: string[] = [
  'SELinux is permissive (it logs but does not block), as in the base.',
  'A userdebug build signed with test keys, as in the base.',
  'Root is built in: the kernel has KernelSU, and the base installs the KernelSU manager on the first start (with Termux, Amaze, Open Camera and XtMapper).',
  'The Android framework keeps microG’s signature-spoofing permission; no app in the ISO requests it.',
  'adb listens on TCP port 5555 on every network (the base is a debuggable build). The base let any computer in without asking; Experience Desktop OS makes it ask for your approval first, and the CI boot test checks that. Only approve computers you own.',
];

export const DESKTOP_OS_LIMITATIONS: string[] = [
  'No Google apps, Play Store or Play services.',
  'Android 13, with the base’s security patch level. No over-the-air updates: a new version is a new ISO, which Experience Updater finds and checks; the upgrade itself is done from a USB stick.',
  'Wi-Fi, sound, graphics and sleep support is the base’s; some PCs will have problems.',
  'The Experience apps were made for phones; on a PC they run in windows, and some screens may still look like a phone app.',
  'A maximized or full-screen app window covers the taskbar; use the Home key to get back to the desktop.',
  'The base’s security settings stay as they are (see “Before you install: security of the base”).',
];

export const DESKTOP_OS_CREDITS =
  'Based on BlissOS 16.9.7 FOSS (Android 13) by BlissLabs and contributors, an Android-x86 derivative; not made, endorsed or supported by BlissLabs or the Android-x86 project. AOSP parts are Apache-2.0; the Linux kernel is GPL-2.0 and its source (with KernelSU) is attached to the release, and the release’s NOTICE file says where the source of every other GPL program in the ISO is. Experience Desktop, the Experience apps and the artwork are Experience’s own (Apache-2.0).';

export const DESKTOP_OS_ART: { src: string; alt: string; caption: string; width: number; height: number }[] = [
  { src: 'wallpaper-mark.webp', alt: 'Dark Experience artwork with the four-shape Experience mark', caption: 'Artwork · Mark', width: 1280, height: 720 },
  { src: 'wallpaper-night.webp', alt: 'Dark indigo Experience artwork with large tonal shapes', caption: 'Artwork · Night', width: 1280, height: 720 },
  { src: 'wallpaper-paper.webp', alt: 'Light lavender Experience artwork with pastel shapes', caption: 'Artwork · Paper', width: 1280, height: 720 },
  { src: 'wallpaper-aurora.webp', alt: 'Aurora Experience artwork with glass circles', caption: 'Artwork · Aurora', width: 1280, height: 720 },
];
