/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * ExperienceTWRP recovery downloads.
 *
 * Every statement here is taken from the release it describes (release notes and the README
 * attached to it). File names are stable across rebuilds; sizes, SHA-256 digests, the
 * pre-release flag and the TWRP version are read live from the GitHub releases list
 * (src/lib/githubRelease.ts) and never hard-coded.
 */

import type { ReleaseAsset, ReleaseInfo } from './experienceAppsData';
import type { ReleaseState } from '../lib/githubRelease';
import { releaseFileUrl } from './experienceuiData';

export type RecoveryFileRole = 'image' | 'odin' | 'sums' | 'readme' | 'sources' | 'licenses' | 'checks' | 'deviceTree' | 'manifest';

export interface RecoveryStep {
  text: string;
  command?: string;
}

export interface ExperienceRecovery {
  id: string;
  tag: string;
  /** Short name shown on the card. */
  deviceName: string;
  maker: string;
  /** Model numbers the release names, primary first. */
  models: string[];
  codename: string;
  /** Other names of the same device, from the README. */
  alsoKnownAs?: string;
  soc?: string;
  /** Firmware the image is for, if the README limits it. */
  firmware?: string;
  /** TWRP version used when the live release notes cannot be read. */
  twrpVersion: string;
  /** The version string the recovery shows, if the README gives one. */
  versionString?: string;
  /** How the image was made. */
  basis: string;
  files: Partial<Record<RecoveryFileRole, string>>;
  /** Partition the image goes to. */
  partition: string;
  /** The flash command from the README; also looked for in the live release notes. */
  flashCommand: string;
  /** Pre-release flag assumed until the live release is read. */
  assumePrerelease: boolean;
  /** Matches the release notes' "not tested" statement. */
  untestedPattern: RegExp;
  untestedLabel: string;
  /** Prominent status line, e.g. "Unofficial". */
  officialLabel: string;
  steps: RecoveryStep[];
  /** Things to never do while flashing. */
  never?: string;
  restore: RecoveryStep[];
  /** Heading over the restore steps (defaults to "Back to stock"). */
  restoreTitle?: string;
  /** Warnings the release notes give at top level: always shown, never collapsed. */
  critical?: string[];
  /** Hard requirement shown as a warning, if any. */
  requirement?: { title: string; text: string };
  limits: string[];
  checked?: string;
  credits: { label: string; href?: string; note: string }[];
  /** Words for the command palette (lower case). */
  keywords: string[];
}

export const TWRP_URL = 'https://twrp.me';

/** Small files offered as download pills under the image (and Odin) buttons, in display order. */
export const RECOVERY_EXTRA_FILE_ROLES: RecoveryFileRole[] = ['sums', 'deviceTree', 'manifest', 'readme', 'sources', 'licenses', 'checks'];

/** Every role the card offers for download. */
export const RECOVERY_OFFERED_FILE_ROLES: RecoveryFileRole[] = ['image', 'odin', ...RECOVERY_EXTRA_FILE_ROLES];

export const JKM_TAG = 'twrp-jkm-lx2';
export const CHAGALLLTE_TAG = 'experience-ui-1.0.1-chagalllte';

export const EXPERIENCE_RECOVERIES: ExperienceRecovery[] = [
  {
    id: 'jkm-lx2',
    tag: JKM_TAG,
    deviceName: 'Huawei Y9 2019',
    maker: 'Huawei',
    models: ['JKM-LX2', 'JKM-LX1', 'JKM-LX3'],
    codename: 'jkm',
    alsoKnownAs: 'Enjoy 9 Plus · Jackman',
    // Not a LineageOS device: the LineageOS Wiki has no render, so DevicePhoto shows the generic outline.
    soc: 'Kirin 710',
    firmware: 'EMUI 9.1 (Android 9) only, not EMUI 8.2. Checked against JKM-LGRP2-OVS 9.1.0.373.',
    twrpVersion: '3.7.0_11',
    versionString: '3.7.0_11-Experience-unofficial',
    basis:
      'Built from public source in GitHub Actions (TWRP android-11 branch, minimal TWRP manifest). One Huawei binary, vendor/lib64/libc_secshared.so, is copied unmodified from the official 9.1.0.373 firmware because the stock touch daemon needs it.',
    files: {
      image: 'ExperienceTWRP-jkm-lx2.img',
      sums: 'SHA256SUMS',
      readme: 'ExperienceTWRP-jkm-lx2-README.md',
      sources: 'ExperienceTWRP-jkm-lx2-SOURCES.md',
      licenses: 'ExperienceTWRP-jkm-lx2-LICENSES.txt',
      checks: 'ExperienceTWRP-jkm-lx2-checks.json',
      deviceTree: 'ExperienceTWRP-jkm-lx2-device-tree.tar.gz',
      manifest: 'ExperienceTWRP-jkm-lx2-manifest.xml',
    },
    partition: 'recovery_ramdisk',
    flashCommand: 'fastboot flash recovery_ramdisk ExperienceTWRP-jkm-lx2.img',
    assumePrerelease: true,
    untestedPattern: /not tested on a phone/i,
    untestedLabel: 'Not tested on a phone',
    officialLabel: 'Unofficial',
    requirement: {
      title: 'Your bootloader must already be unlocked',
      text: 'Huawei stopped issuing bootloader unlock codes in 2018. Fastboot refuses to flash recovery_ramdisk on a locked phone, and this image cannot unlock anything.',
    },
    steps: [
      {
        text: 'Back up your stock recovery_ramdisk first, from a rooted shell (adb shell + su, or a Magisk terminal), then copy it to your PC with adb pull /sdcard/recovery_ramdisk-stock.img. If bootdevice/by-name/recovery_ramdisk does not exist, try recovery_ramdisk_a. Without root, take RECOVERY_RAMDISK out of the official update package for exactly your build number (Settings › About phone).',
        command: 'dd if=/dev/block/bootdevice/by-name/recovery_ramdisk of=/sdcard/recovery_ramdisk-stock.img',
      },
      {
        text: 'Verify the download. SHA256SUMS lists all seven release files (image, device tree, manifest, README, SOURCES, licences, check report); download them all from the buttons on this card into one folder, then run:',
        command: 'sha256sum -c SHA256SUMS',
      },
      {
        text: 'Reboot to fastboot: power off, hold Volume Down and plug in USB (or run adb reboot bootloader).',
      },
      {
        text: 'Flash only the recovery_ramdisk partition:',
        command: 'fastboot flash recovery_ramdisk ExperienceTWRP-jkm-lx2.img',
      },
      { text: 'Unplug, then hold Power + Volume Up to boot into recovery.' },
    ],
    never:
      'Never flash it to erecovery_ramdisk (that removes Huawei\'s eRecovery rescue path) and never touch recovery_vendor: the stock recovery_vendor provides the touch-screen daemon this recovery relies on.',
    restore: [
      {
        text: 'Restore stock recovery with your backup:',
        command: 'fastboot flash recovery_ramdisk recovery_ramdisk-stock.img',
      },
      {
        text: 'or with RECOVERY_RAMDISK.img from the official package of your build number:',
        command: 'fastboot flash recovery_ramdisk RECOVERY_RAMDISK.img',
      },
    ],
    critical: [
      'To wipe /data use Wipe › Format Data only (type yes; it erases everything, internal storage included). Do not use Factory Reset or Wipe › Data: without decryption they would delete the encryption keys but keep the still-encrypted internal storage, which would likely stop EMUI from booting. A patch in this build makes TWRP refuse them on an encrypted /data, but that is untested on a phone, so do not rely on it.',
      'Restore oeminfo, nvme and modemnvm backups only on the phone they came from: another phone\'s copy can lose your IMEI.',
    ],
    limits: [
      'Screen and touch: unknown. Touch needs the phone\'s own recovery_vendor; adb is enabled and may let you drive TWRP from a PC (also untested).',
      'No /data decryption (EMUI 9.1 file-based encryption). Use a microSD card, USB-OTG or adb sideload for zips and images.',
      '/data cannot be backed up. Back up your files from Android first.',
      'Install Image is turned off for oeminfo, nvme, modemnvm_*, vbmeta, kernel, recovery_vbmeta, recovery_vendor and erecovery_* (they can still be backed up).',
      'System partitions are EROFS (read-only): you can back up and flash whole images, not edit them in place.',
    ],
    checked:
      'Only static checks were run: boot-image header layout (same as the stock RECOVERY_RAMDISK), partition size, ramdisk contents and partition names. They do not show that it boots, that the screen or touch work, or that it can mount anything. It may not boot.',
    credits: [
      { label: 'TWRP', href: TWRP_URL, note: 'by Team Win Recovery Project, GPL-3.0 (bootable/recovery)' },
      { label: 'AOSP', note: 'Apache-2.0 (plus the GPL/LGPL tools TWRP packages)' },
      { label: 'Device tree', note: 'ported from Iceows (Raphael Mounier), Apache-2.0 headers kept' },
    ],
    keywords: ['jkm', 'jkm-lx1', 'jkm-lx2', 'jkm-lx3', 'jackman', 'huawei', 'y9', 'y9 2019', 'enjoy 9 plus', 'kirin 710', 'twrp', 'recovery', 'experiencetwrp'],
  },
  {
    id: 'chagalllte',
    tag: CHAGALLLTE_TAG,
    deviceName: 'Samsung Galaxy Tab S 10.5 (LTE)',
    maker: 'Samsung',
    models: ['SM-T805'],
    codename: 'chagalllte',
    twrpVersion: '3.7.0_9',
    basis: 'Official TWRP 3.7.0_9-0 for chagalllte, reskinned: only colours and logo images changed. Not built from source.',
    files: {
      image: 'ExperienceTWRP-chagalllte-3.7.0_9.img',
      odin: 'ExperienceTWRP-chagalllte.tar.md5',
      sums: 'ExperienceTWRP-chagalllte.sha256',
      readme: 'ExperienceTWRP-README.txt',
    },
    partition: 'RECOVERY',
    flashCommand: 'heimdall flash --RECOVERY ExperienceTWRP-chagalllte-3.7.0_9.img',
    assumePrerelease: false,
    untestedPattern: /not boot-tested|not covered: booting/i,
    untestedLabel: 'Not boot-tested',
    officialLabel: 'Unofficial reskin',
    steps: [
      { text: 'Verify the download:', command: 'sha256sum -c ExperienceTWRP-chagalllte.sha256' },
      {
        text: 'From your current TWRP (easiest): Install › Install Image › pick ExperienceTWRP-chagalllte-3.7.0_9.img › choose "Recovery" › swipe. Reboot to recovery.',
      },
      {
        text: 'Or with Heimdall (Linux/Mac), tablet in Download mode:',
        command: 'heimdall flash --RECOVERY ExperienceTWRP-chagalllte-3.7.0_9.img --no-reboot',
      },
      {
        text: 'Or with Odin (Windows), tablet in Download mode: put ExperienceTWRP-chagalllte.tar.md5 in the AP slot, leave Auto-Reboot off, Start. Then boot straight to recovery (Power + Home + Volume Up) so the stock firmware does not restore its own recovery.',
      },
    ],
    restoreTitle: 'Going back',
    restore: [{ text: 'If it ever misbehaves, flash official TWRP again.' }],
    limits: ['Same TWRP 3.7.0, same kernel, same features as official TWRP; the layout is the stock TWRP layout.'],
    checked:
      'The repack was verified byte-for-byte against the official image (identical kernel, ramdisk file tree, permissions and symlinks; only theme files differ), but it has not been booted on the tablet.',
    credits: [{ label: 'TWRP', href: TWRP_URL, note: 'official twrp-3.7.0_9-0-chagalllte.img by Team Win Recovery Project, recoloured' }],
    keywords: ['chagalllte', 'sm-t805', 'galaxy tab s', 'tab s 10.5', 'samsung', 'twrp', 'recovery', 'experiencetwrp'],
  },
];

/* ------------------------------------------------------------------------------------------
 * Selection logic (pure; unit-tested in tests/run-tests.ts)
 * ---------------------------------------------------------------------------------------- */

/** Direct download URL of a recovery file, used before (or without) the live release. */
export const recoveryFileUrl = (recovery: ExperienceRecovery, file: string): string => releaseFileUrl(recovery.tag, file);

/** Picks each file of a recovery from the live release by its exact, stable name. */
export function selectRecoveryFiles(
  recovery: ExperienceRecovery,
  release?: Pick<ReleaseInfo, 'assets'>,
): Partial<Record<RecoveryFileRole, ReleaseAsset>> {
  const out: Partial<Record<RecoveryFileRole, ReleaseAsset>> = {};
  if (!release) return out;
  for (const [role, name] of Object.entries(recovery.files) as [RecoveryFileRole, string][]) {
    const asset = release.assets.find((a) => a.name === name);
    if (asset) out[role] = asset;
  }
  return out;
}

/** "TWRP 3.7.0_11" → "3.7.0_11" (also "TWRP 3.7.0_9-0" → "3.7.0_9"). */
export function twrpVersionFrom(body?: string): string | undefined {
  const m = body?.match(/\bTWRP (\d+\.\d+\.\d+(?:_\d+)?)/);
  return m?.[1];
}

export interface RecoveryStatus {
  /** The live release was read. */
  live: boolean;
  /** The live list is complete and this release is not in it. */
  missing: boolean;
  prerelease: boolean;
  untested: boolean;
  version: string;
  /** null: release notes not read; false: they no longer show the flash command. */
  flashCommandInNotes: boolean | null;
  /** The live release was read and has no image file. */
  imageMissing: boolean;
}

/**
 * Status shown on a recovery card. Until the live release is read it assumes the
 * cautious values from the README (pre-release as published, untested), never the opposite.
 */
export function recoveryStatus(recovery: ExperienceRecovery, state: ReleaseState): RecoveryStatus {
  if (state.status !== 'ok') {
    return {
      live: false,
      missing: state.status === 'missing',
      prerelease: recovery.assumePrerelease,
      untested: true,
      version: recovery.twrpVersion,
      flashCommandInNotes: null,
      imageMissing: false,
    };
  }
  const { release } = state;
  const body = release.body ?? '';
  const imageName = recovery.files.image;
  return {
    live: true,
    missing: false,
    prerelease: release.prerelease === true,
    // Without release notes there is nothing that says otherwise: stay cautious.
    untested: body ? recovery.untestedPattern.test(body) : true,
    version: twrpVersionFrom(body) ?? recovery.twrpVersion,
    flashCommandInNotes: body ? body.includes(recovery.flashCommand) : null,
    imageMissing: !!imageName && !release.assets.some((a) => a.name === imageName),
  };
}

/** Status badges in display order. */
export function recoveryBadges(recovery: ExperienceRecovery, status: RecoveryStatus): string[] {
  const badges = [recovery.officialLabel];
  if (status.untested) badges.push(recovery.untestedLabel);
  if (status.prerelease) badges.push('Pre-release');
  return badges;
}

/** Command-palette match on device name, models, codename and keywords. */
export function recoveriesMatching(query: string): ExperienceRecovery[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  return EXPERIENCE_RECOVERIES.filter((r) =>
    [r.deviceName, r.codename, r.soc ?? '', ...r.models, ...r.keywords].some((v) => v.toLowerCase().includes(q)),
  );
}
