/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * Experience Desktop OS 1.0: Android 13 for x86_64 PCs, a remaster of BlissOS 16.9.7 FOSS with
 * Experience's own desktop shell, apps and boot artwork. Source and release notes live in the
 * Experience-Ui-Apps repository (desktop-os/, scripts/desktopos/, docs/releases/experience-desktop-os-1.0.md).
 *
 * Everything on the page comes from here, so the honesty wording is checked by tests/run-tests.ts. Release
 * state (published or not, files, sizes, SHA-256) is read live from the shared releases list.
 *
 * The pictures in public/assets/desktopos/ are artwork drawn by scripts/desktopos/make_branding.py in
 * Experience-Ui-Apps (wallpapers and the boot animation); boot-menu.webp is the ISO's UEFI GRUB menu captured
 * in a QEMU virtual machine with OVMF (scripts/desktopos/boottest.sh --menu-shots). None of them is a photo or
 * screenshot of a real PC.
 */

import { EXPERIENCE_REPO_URL } from './experienceuiData';

export const DESKTOP_OS_NAME = 'Experience Desktop OS';
export const DESKTOP_OS_VERSION = '1.0';
export const DESKTOP_OS_TAG = 'experience-desktop-os-1.0';
export const DESKTOP_OS_RELEASE_URL = `${EXPERIENCE_REPO_URL}/releases/tag/${DESKTOP_OS_TAG}`;
/** The release notes are the release's body; the source tarball is one of its files. */
export const DESKTOP_OS_SOURCE_URL = EXPERIENCE_REPO_URL;
export const DESKTOP_OS_ISO = 'ExperienceDesktopOS-1.0-x86_64.iso';
/** The ISO, or its parts when it had to be split under GitHub's 2 GiB per-file limit. */
export const DESKTOP_OS_ISO_PATTERN = /^ExperienceDesktopOS-1\.0-x86_64\.iso(\.part\d+)?$/;

export const DESKTOP_OS_BASE = {
  name: 'BlissOS 16.9.7 FOSS',
  android: 'Android 13',
  file: 'Bliss-v16.9.7-x86_64-OFFICIAL-foss-20241011.iso',
  sha256: '735cb962ec6bd92b62eb82a812831a38d79a0dfdf12b7973d2d0f7ab001ba68e',
};

/** Shown at the top of the page, before anything else. */
export const DESKTOP_OS_STATUS =
  'Pre-release. It has not been tested on any real PC. The only test is an automatic boot test in a QEMU/KVM virtual machine on GitHub Actions (the ISO’s kernel is started directly, not through the boot menus); the release notes give its result.';

export const DESKTOP_OS_HIGHLIGHTS: { title: string; body: string }[] = [
  {
    title: 'Experience Desktop',
    body: 'The new desktop shell: a Start menu with every app and search, a taskbar with your open apps, a system tray with network, notifications and the clock, and apps in resizable windows.',
  },
  {
    title: 'Experience apps',
    body: 'Files, Notes, Calculator, Calendar, Clock, Gallery and Converter come preinstalled. The base apps for the same jobs stay too.',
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

export const DESKTOP_OS_TRY: DesktopOsGuide[] = [
  {
    id: 'usb',
    title: 'Live from a USB stick',
    steps: [
      'Ventoy: install Ventoy on the stick, copy the ISO onto it and pick the ISO in Ventoy’s menu.',
      'Rufus: select the ISO, press Start and choose “Write in DD Image mode”.',
      'Linux: sudo dd if=ExperienceDesktopOS-1.0-x86_64.iso of=/dev/sdX bs=4M status=progress conv=fsync (check the disk name with lsblk first).',
      'Start the PC from the stick (usually F12, F11, F9 or Esc) and choose “Experience Desktop OS 1.0 (Live)”.',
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
      'Start the ISO and choose “Experience Desktop OS 1.0 - Install to hard disk”.',
      'Pick or create a partition in the installer, then let it install the boot loader.',
      'Restart and remove the USB stick.',
    ],
    warning: 'Installing can erase a whole disk, including other systems and your files. Try it live first.',
  },
];

export const DESKTOP_OS_REMOVED: { item: string; why: string }[] = [
  { item: 'BlissOS Updater', why: 'Its updates would replace Experience Desktop OS with BlissOS.' },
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
  'Android 13, with the base’s security patch level. No over-the-air updates: a new version is a new ISO.',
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
