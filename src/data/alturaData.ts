/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * Altura OS: a desktop operating system for x86_64 PCs in the Experience UI design language. It is a
 * Linux system, not Android: a Linux kernel our CI compiles from the unmodified kernel.org source, Debian 13
 * "trixie" packages, and Altura OS's own desktop (altura-shell on labwc), glass boot splash, artwork and
 * build pipeline. Source and docs live in the Experience-Ui-Apps repository (altura/, scripts/altura/,
 * docs/altura/, docs/releases/altura-os-<version>.md, workflow altura-os.yml).
 *
 * Everything on the page comes from here, so the honesty wording is checked by tests/altura.test.ts. Release
 * state is read live from the shared releases list: the page shows the newest altura-os-<version> release
 * (newestAlturaRelease), or "not published yet".
 *
 * Pictures in public/assets/altura/: mark.svg and mark-128.png are the Altura OS mark from
 * altura/branding/ (drawn by make_branding.py). boot-preview-*.webp were rendered on a computer by the
 * real splash program (altura/brandboot) from a made-up placeholder logo (the word "MAKER") and from no
 * logo at all; no company's logo is used. desktop-preview.webp is a development screenshot of the desktop
 * shell running in a headless compositor on a build machine, not the ISO and not a real PC.
 */

import { EXPERIENCE_REPO_URL } from './experienceuiData';
import { compareDesktopOsVersions } from './experienceDesktopOsData';
import type { ReleaseListState, ReleaseState } from '../lib/githubRelease';

export const ALTURA_NAME = 'Altura OS';
/** The version built (altura/VERSION); shown until a newer release is published. */
export const ALTURA_VERSION = '1.1';
export const ALTURA_TAG_PREFIX = 'altura-os-';
export const ALTURA_TAG = `${ALTURA_TAG_PREFIX}${ALTURA_VERSION}`;
export const alturaReleaseUrl = (tag: string) => `${EXPERIENCE_REPO_URL}/releases/tag/${tag}`;
export const ALTURA_RELEASE_URL = alturaReleaseUrl(ALTURA_TAG);
export const alturaIso = (version: string) => `AlturaOS-${version}-x86_64.iso`;
export const ALTURA_ISO = alturaIso(ALTURA_VERSION);
/** The ISO of [version], or its parts when it had to be split under GitHub's 2 GiB per-file limit. */
export const alturaIsoPattern = (version: string) =>
  new RegExp(`^AlturaOS-${version.replace(/\./g, '\\.')}-x86_64\\.iso(\\.part\\d+)?$`);
export const ALTURA_ISO_PATTERN = alturaIsoPattern(ALTURA_VERSION);

/**
 * The repository's docs at a release tag: the workflow creates the tag on the commit it built, so the links
 * of a published release always work. The page passes the tag and version of the newest published release
 * (newestAlturaRelease), so while 1.1 is not published it links to the 1.0 docs that match the 1.0 download,
 * not to a tag that does not exist yet (only when GitHub cannot be reached does it fall back to [ALTURA_TAG]).
 * ALTURA_DOCS/ALTURA_SOURCE_URL are the links for the built version, which exist once it is published.
 */
export const alturaDocs = (tag: string, version: string): { label: string; href: string }[] => {
  const doc = (path: string) => `${EXPERIENCE_REPO_URL}/blob/${tag}/${path}`;
  return [
    { label: 'Release notes', href: doc(`docs/releases/altura-os-${version}.md`) },
    { label: 'Install guide', href: doc('docs/altura/install.md') },
    { label: 'Apps: Windows, Android, Linux', href: doc('docs/altura/apps.md') },
    { label: 'How the boot animation works', href: doc('docs/altura/boot-splash.md') },
    { label: 'Phones: research and plan', href: doc('docs/altura/mobile-plan.md') },
  ];
};
export const alturaSourceUrl = (tag: string) => `${EXPERIENCE_REPO_URL}/tree/${tag}/altura`;
export const ALTURA_DOCS = alturaDocs(ALTURA_TAG, ALTURA_VERSION);
export const ALTURA_SOURCE_URL = alturaSourceUrl(ALTURA_TAG);
/** True while the built version ([ALTURA_VERSION]) is newer than the newest published release [version]. */
export const alturaNotYetPublished = (version: string) => compareDesktopOsVersions(ALTURA_VERSION, version) > 0;

/** A separate release for one phone (not Altura OS): our own build of the Huawei Y9 2019's Android kernel. */
export const ALTURA_Y9_KERNEL = {
  name: 'Altura Kernel for Huawei Y9 2019 1.0',
  tag: 'altura-y9-kernel-1.0',
  url: `${EXPERIENCE_REPO_URL}/releases/tag/altura-y9-kernel-1.0`,
  notes: `${EXPERIENCE_REPO_URL}/blob/altura-y9-kernel-1.0/docs/releases/altura-y9-kernel-1.0.md`,
};

/**
 * Altura OS Mobile for the Huawei Y9 2019: an experimental pre-release for one phone (workflow
 * altura-os-y9.yml, docs/y9-os/). It swaps only the phone's kernel partition and keeps the system in image
 * files in /data/altura or on a microSD card; Android stays installed. Built and tested only in QEMU
 * virtual machines: it has never been booted on a phone, and no hardware is known to work.
 */
export const ALTURA_OS_Y9 = {
  name: 'Altura OS Mobile for Huawei Y9 2019 1.0',
  version: '1.0',
  tag: 'altura-os-y9-1.0',
  prerelease: true,
  bootTestedOnPhone: false,
  url: `${EXPERIENCE_REPO_URL}/releases/tag/altura-os-y9-1.0`,
  notes: `${EXPERIENCE_REPO_URL}/blob/altura-os-y9-1.0/docs/releases/altura-os-y9-1.0.md`,
  install: `${EXPERIENCE_REPO_URL}/blob/altura-os-y9-1.0/docs/y9-os/INSTALL.md`,
  note:
    'Altura OS Mobile for Huawei Y9 2019 1.0 is an experimental pre-release of Altura OS (Linux, not Android) for that phone on EMUI 9.1 firmware. It replaces only the kernel partition, after a verified backup, and keeps the system in image files in /data/altura or on a microSD card; nothing is wiped and Android stays installed. It was built and tested only in QEMU virtual machines on GitHub Actions and has never been booted on a phone, so no hardware (screen, touch, Wi-Fi, calls) is known to work. Its installer needs Internet Recovery in eRecovery and a copy of the kernel backup on a PC.',
};

const TAG_VERSION = /^altura-os-(\d{1,6}(?:\.\d{1,6}){0,3})$/;

/**
 * The newest Altura OS release in the shared releases list (pure; unit-tested): drafts and malformed tags
 * are skipped, pre-releases count. Without any, a complete list means "not published yet" and the page
 * shows [ALTURA_VERSION]; an incomplete list proves nothing.
 */
export function newestAlturaRelease(list: ReleaseListState): { state: ReleaseState; version: string; tag: string } {
  const fallback = { version: ALTURA_VERSION, tag: ALTURA_TAG };
  if (list.status !== 'ok') return { state: list, ...fallback };
  let best: { version: string; index: number } | null = null;
  list.releases.forEach((r, index) => {
    const m = TAG_VERSION.exec(r.tag_name ?? '');
    if (!m || r.draft) return;
    if (!best || compareDesktopOsVersions(m[1], best.version) > 0) best = { version: m[1], index };
  });
  if (best === null) return { state: list.complete ? { status: 'missing' } : { status: 'error' }, ...fallback };
  const found: { version: string; index: number } = best;
  return { state: { status: 'ok', release: list.releases[found.index] }, version: found.version, tag: `${ALTURA_TAG_PREFIX}${found.version}` };
}

/** Shown at the top of the page, before anything else. */
export const ALTURA_STATUS =
  'Pre-release. It has not been tested on any real PC. The only tests are automatic ones in QEMU virtual machines on GitHub Actions; the release notes give the boot test and install test results. Secure Boot must be turned off.';

/** Headings of the release notes' CI result lines (filled in by the release workflow). */
export const ALTURA_BOOT_TEST_HEADING = /boot test result for this build/i;
export const ALTURA_INSTALL_TEST_HEADING = /install test result for this build/i;
export const ALTURA_INSTALL_TEST_PLACEHOLDER = 'INSTALL_TEST_RESULT';

/**
 * What changed in 1.1, from the problems people reported after trying 1.0 on a real laptop (the release
 * notes list each report and the change). Written plainly: none of it has been tried on real hardware.
 */
export const ALTURA_WHATS_NEW: { title: string; body: string }[] = [
  {
    title: 'Wi-Fi networks list',
    body: 'Quick settings now list the Wi-Fi networks around you: pick one, type the password in the panel, and a wrong password asks again. Bluetooth has the same list for pairing and connecting.',
  },
  {
    title: 'More Wi-Fi chips',
    body: 'Drivers and firmware for Atheros, Intel, Realtek, MediaTek and Broadcom Wi-Fi, including Broadcom’s own “wl” driver for chips without a free driver. Settings explains when a card has no driver or its radio is blocked.',
  },
  {
    title: 'A real Settings app',
    body: '15 searchable pages: network, Bluetooth, display, sound, power and battery, storage, devices (touchpad, keyboard, printers), personalization, apps, accounts, time and language, accessibility, updates and About.',
  },
  {
    title: 'Its own installer',
    body: '“Install Altura OS” replaces Calamares: install alongside Windows in free space, erase a disk, or replace one partition, with everything that will be erased shown in red before you confirm.',
  },
  {
    title: 'The boot menu always shows',
    body: 'Installed systems show the GRUB menu for 5 seconds, with Windows listed, and the installer refuses to finish if the menu would be hidden. The menu now fits small screens too.',
  },
  {
    title: 'Boot logo fallback and your own picture',
    body: 'Without a usable firmware logo (often because the PC was started in Legacy/CSM mode) the boot animation shows your PC maker’s name instead, and Settings lets you choose your own picture.',
  },
];

export const ALTURA_KERNEL = {
  version: '6.18.70',
  series: 'longterm',
  sha256: '92226180b2aebb92a50e71842f84d94d032ac5bbca38adbb9fd975ddeba4c31c',
  url: 'https://cdn.kernel.org/pub/linux/kernel/v6.x/linux-6.18.70.tar.xz',
};

export const ALTURA_FEATURES: { title: string; body: string }[] = [
  {
    title: 'Its own desktop',
    body: 'A glass taskbar with search, pinned apps and open windows; a Start menu with all apps and search; quick settings with Wi-Fi and Bluetooth lists, notifications and a full Altura OS Settings app. Dark by default, with a light look and accent colours.',
  },
  {
    title: 'Your PC maker’s logo, in glass',
    body: 'At boot, Altura OS reads the logo your PC’s own firmware shows at power-on and animates it inside a frosted-glass card. No logo is shipped; without one you see your PC maker’s name, or a picture you chose in Settings.',
  },
  {
    title: 'Its own installer',
    body: 'Install Altura OS next to Windows or on a whole disk with Altura OS’s own installer, and get a boot menu that always shows.',
  },
  {
    title: 'A kernel built from kernel.org source',
    body: 'Linux 6.18.70 (longterm), compiled by our GitHub Actions workflow from the unmodified kernel.org source after checking its SHA-256 and kernel.org’s signatures.',
  },
  {
    title: 'Debian 13 underneath',
    body: 'The system and apps are Debian 13 “trixie” packages, unchanged, so Debian’s huge app catalogue and its updates are there.',
  },
  {
    title: 'Windows, Android and Linux apps',
    body: 'Linux apps natively and from Flathub; many Windows programs through Wine; Android apps in the Waydroid container. Honest limits below.',
  },
  {
    title: 'Tablet layout',
    body: 'Bigger buttons, a full-screen Start menu and an on-screen keyboard for touch screens. It turns on by itself when there is a touch screen and no keyboard.',
  },
];

/** The boot animation, step by step (what the page explains under the preview). */
export const ALTURA_BOOT_STEPS: string[] = [
  'At power-on, the PC’s firmware draws its maker’s logo. On UEFI PCs it also hands that picture to the operating system (in the ACPI BGRT table).',
  'Early in the boot, Altura OS’s small program reads that picture and the maker and model names from the PC’s firmware data (DMI). It checks the picture carefully before using it.',
  'It renders the frosted-glass card around the logo, at the same place on the screen, and the splash animates it: the glass fades in, a light sweep crosses it, and a progress bar runs under the maker and model name.',
  'Without a usable firmware logo (a PC started in Legacy/CSM mode, many self-built desktops, some virtual machines) the card shows the PC maker’s name as text; only when the PC reports no maker does it show the Altura OS mark.',
  'In Settings → Personalization you can choose your own picture for the boot animation instead, or go back to the automatic choice.',
];

export const ALTURA_BOOT_NOTE =
  'Altura OS ships no logo of any company. The logo shown is read at boot from the PC’s own firmware and kept only in memory, so each PC shows its own maker’s logo.';

export type AlturaSupport = 'native' | 'many' | 'no';

export const ALTURA_APPS: { kind: string; support: AlturaSupport; label: string; how: string; note: string }[] = [
  {
    kind: 'Linux apps',
    support: 'native',
    label: 'Yes, native',
    how: 'Preinstalled Debian apps, Debian’s archive (apt) and Flatpak apps from Flathub.',
    note: 'The best supported kind.',
  },
  {
    kind: 'Windows programs',
    support: 'many',
    label: 'Many, not all',
    how: 'Wine (Debian’s package). Double-click an .exe or .msi.',
    note: 'Many programs work, not all. Games with anti-cheat do not run. Programs that install drivers do not work.',
  },
  {
    kind: 'Android apps',
    support: 'many',
    label: 'Many, not all',
    how: 'Waydroid, a container that runs Android apps in windows. Open an .apk.',
    note: 'The first use downloads about 1 GB of Android container images (LineageOS-based), only after you confirm. Works best with Intel or AMD graphics; NVIDIA is limited. No Google Play. Altura OS itself is not Android.',
  },
  {
    kind: 'Apple Mac apps',
    support: 'no',
    label: 'Not supported',
    how: '—',
    note: 'No working way to run them exists, and Altura OS does not claim one.',
  },
];

export const ALTURA_REQUIREMENTS: { label: string; value: string }[] = [
  { label: 'Processor', value: '64-bit (x86_64) Intel or AMD' },
  { label: 'Memory', value: '4 GB RAM minimum, 8 GB recommended' },
  { label: 'Disk', value: '32 GB to install' },
  { label: 'Firmware', value: 'UEFI or legacy BIOS; UEFI recommended (the firmware-logo animation needs UEFI boot, otherwise it shows the maker’s name)' },
  { label: 'Secure Boot', value: 'Must be off: the kernel is self-built and not signed for Secure Boot' },
  { label: 'Live USB', value: 'A USB stick of 4 GB or more' },
];

export interface AlturaGuide {
  id: string;
  title: string;
  steps: string[];
  warning?: string;
}

/** The guides for [version] (the menu entry and the ISO name carry it). */
export const alturaGuides = (version: string): AlturaGuide[] => [
  {
    id: 'usb',
    title: 'Try it live from a USB stick',
    steps: [
      'Turn off Secure Boot in the PC’s firmware settings.',
      'Ventoy: install Ventoy on the stick, then copy the ISO onto it.',
      'Rufus (Windows): select the ISO, press Start and choose “Write in DD Image mode”. balenaEtcher also works.',
      `Linux: sudo dd if=${alturaIso(version)} of=/dev/sdX bs=4M status=progress conv=fsync (check the disk name with lsblk first).`,
      `Start the PC from the stick (often F12, F11, F9 or Esc) and choose “Altura OS ${version} (Live)”. It logs in by itself as the user altura.`,
    ],
    warning: 'Writing the ISO erases the USB stick. Changes made in the live session are not kept.',
  },
  {
    id: 'vm',
    title: 'In a virtual machine',
    steps: [
      'Give the VM 4 GB of RAM or more (8 GB is better), 2 CPUs or more and a 32 GB disk, with the ISO as a CD/DVD.',
      'QEMU/KVM, GNOME Boxes, virt-manager, VirtualBox or VMware all work in principle; only QEMU was tested.',
      'With UEFI firmware in the VM the boot animation shows the VM firmware’s logo; with BIOS firmware it shows the maker name the VM reports.',
    ],
  },
  {
    id: 'install',
    title: 'Install to a disk',
    steps: [
      'Back up everything on the PC first.',
      'Start the live system and open “Install Altura OS” from the desktop (or choose “Install Altura OS ' + version + '” in the boot menu).',
      'Choose language, keyboard and time zone, then the disk: install alongside an existing system in free space, erase the disk, or replace one partition.',
      'Create your account, check the summary and confirm. The installer sets up the GRUB boot loader; restart and remove the USB stick.',
      'At every start the boot menu shows for 5 seconds, with Windows listed if it is on the disk.',
    ],
    warning: '“Erase the disk” erases the whole disk you choose, including other systems and your files. Back up first and try it live first.',
  },
];

export const ALTURA_GUIDES: AlturaGuide[] = alturaGuides(ALTURA_VERSION);

export const ALTURA_FAQ: { q: string; a: string }[] = [
  {
    q: 'Why must Secure Boot be off?',
    a: 'Altura OS’s kernel is compiled by our own build from kernel.org’s source. It is not signed with a key that PC firmware trusts, so with Secure Boot on the PC refuses to start it. Turn Secure Boot off in the firmware settings (often F2, Del or F10 at power-on). If the disk has BitLocker, note its recovery key first.',
  },
  {
    q: 'Does it run Android apps? Is it Android?',
    a: 'It is not Android. Android apps run in Waydroid, a container that shows them in windows. The first time, Waydroid downloads about 1 GB of Android container images (LineageOS-based); Altura OS asks before it downloads anything. It works best with Intel or AMD graphics; NVIDIA is limited. There is no Google Play, and apps that need a certified device may refuse to run.',
  },
  {
    q: 'Does it run Windows programs?',
    a: 'Many, through Wine: double-click the .exe or .msi. Not all programs work, games with anti-cheat do not run, and programs that install drivers do not work. Check a program on the Wine application database before you rely on it.',
  },
  {
    q: 'Can I put it on my phone?',
    a: `Not with ${ALTURA_VERSION}. The ISO is for x86_64 PCs and does not start on any phone. Phones need a separate build per phone. For the Huawei Y9 2019 (JKM-LX2) the realistic route is a Halium port that keeps Huawei’s Android 9 drivers; no working port exists for its Kirin 710 chip yet, and calls, mobile data, camera and fingerprint may never work. The research and plan is in the repository. For that one phone there is now an experimental pre-release, Altura OS Mobile for Huawei Y9 2019 1.0: it swaps only the kernel partition (after a backup) and keeps the system in files in /data/altura, without wiping anything. It was built and tested only in QEMU virtual machines and has never been booted on a phone; screen, touch, Wi-Fi and calls are unknown. Read its install guide first: it needs Internet Recovery and a PC copy of the kernel backup. The separate Altura Kernel for Huawei Y9 2019 1.0 is our own build of that phone's Android kernel (Android keeps running on it; it is not Altura OS), also never booted on a phone.`,
  },
  {
    q: 'Will my PC show its maker’s logo at boot?',
    a: 'On most UEFI PCs whose firmware shows a maker logo at power-on, yes: Altura OS reads that logo from the firmware and shows it in glass. If the PC was started in Legacy/CSM mode (often switched on together with turning Secure Boot off), the firmware gives no logo: set the boot mode back to UEFI and keep only Secure Boot off. Without a usable logo you see the maker’s name instead, and Settings lets you pick your own picture. This has only been checked in virtual machines, not on real PCs.',
  },
  {
    q: 'My Wi-Fi does not work. What can I do?',
    a: 'Open quick settings and press the arrow next to Wi-Fi to see the networks. If none are listed, Settings → Network & internet → Wi-Fi hardware says whether a Wi-Fi card was found, which driver it uses and whether it is switched off by a key or switch. On some laptops the firmware’s own driver wrongly reports such a switch; the install guide’s troubleshooting section shows how to check and test the fix. Altura OS includes drivers for most laptop Wi-Fi chips, but this has not been tried on real hardware yet.',
  },
  {
    q: 'Can I upgrade from 1.0?',
    a: 'Not in place yet. Back up your files and install the new version from its ISO.',
  },
  {
    q: 'Has it been tested on real hardware?',
    a: 'No. Only in QEMU virtual machines (the kernel, the boot animation, the desktop under a headless compositor, and the CI boot test of the ISO). Graphics, Wi-Fi, sound and sleep on real PCs are untested.',
  },
];

export const ALTURA_PHONES =
  `Phones are not part of Altura OS ${ALTURA_VERSION}. No single image can start every phone: each phone needs its own kernel and drivers. For the Huawei Y9 2019 (JKM-LX2, Kirin 710) mainline Linux is not realistic; the plan is a Halium-based build that keeps Huawei’s Android 9 drivers and runs a Debian-based Altura OS on top. No working port exists for any Kirin 710 phone yet. For the Y9 2019 there is an experimental pre-release, Altura OS Mobile 1.0, built and tested only in QEMU virtual machines; it has never been run on a phone.`;
/** The separate Y9 kernel release, shown under the phones text with a link. */
export const ALTURA_Y9_KERNEL_NOTE =
  'Separately, the Altura Kernel for Huawei Y9 2019 1.0 is a pre-release of our own build of that phone’s Android kernel (4.9.148-altura) for EMUI 9.1 firmware with a GSI. Android keeps running on it; it is not Altura OS. It has only been compiled by GitHub Actions and has never been booted on a phone.';

export const ALTURA_LIMITATIONS: string[] = [
  'Not tested on any real PC, laptop or tablet. Expect hardware problems.',
  'Secure Boot must be off.',
  'No in-place upgrade yet: a new version of Altura OS is a new ISO, so moving from 1.0 means backing up and reinstalling. Debian’s updates for the packages underneath can be installed from Settings or with apt.',
  'Bluetooth devices that ask for a PIN must be paired in a terminal (bluetoothctl).',
  'The Broadcom “wl” Wi-Fi driver is proprietary; it is used only for Broadcom chips that have no free driver.',
  'The Start menu and panels are translucent but not blurred (the compositor cannot blur); the taskbar uses a blurred copy of the wallpaper.',
  'One taskbar, on the main screen only.',
  'On convertible laptops with a built-in keyboard, the tablet layout has to be switched on by hand.',
];

export const ALTURA_CREDITS =
  'The Linux kernel is GPL-2.0; its unmodified kernel.org source is attached to the release. The system and apps are Debian 13 packages under their own licences; their unchanged source packages are attached to the release as well, and the release’s NOTICE.txt says where the source of everything else is. labwc, GTK, Wine and Waydroid are their projects’ work. Altura OS is not made, endorsed or supported by Debian, kernel.org, the Wine project, Waydroid, LineageOS or any PC maker whose logo your firmware may show.';
