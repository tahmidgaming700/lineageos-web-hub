/**
 * Built-in offline helper for the ROM assistant.
 *
 * This is not AI. It matches the question against a fixed set of topics written from this
 * site's own guides and data (src/data, server/data/fallbackDevices.ts) with simple keyword
 * and typo-tolerant matching, and answers with a short text plus links to the right views.
 * Nothing leaves the browser.
 */

import type { AppSection } from '../types';
import { FALLBACK_DEVICES } from '../../server/data/fallbackDevices';
import { EXPERIENCE_UI_BUILDS } from '../data/experienceuiData';
import { EXPERIENCE_RECOVERIES } from '../data/experienceRecoveryData';
import { EXPERIENCE_APPS, APPS_VERSION, APPS_MIN_ANDROID } from '../data/experienceAppsData';
import { DOTOS_BUILDS } from '../data/dotosData';
import { DESKTOP_OS_NAME, DESKTOP_OS_REQUIREMENTS, DESKTOP_OS_STATUS, DESKTOP_OS_VERSION } from '../data/experienceDesktopOsData';
import { PIXEL_UI_BUILDS } from '../data/pixeluiData';
import { ALTURA_KERNEL, ALTURA_NAME, ALTURA_REQUIREMENTS, ALTURA_STATUS, ALTURA_VERSION, ALTURA_Y9_KERNEL_NOTE } from '../data/alturaData';

export interface AssistantLink {
  label: string;
  section: AppSection;
  meta?: { codename?: string; toolId?: string; recoveryId?: string };
}

export interface OfflineAnswer {
  text: string;
  links: AssistantLink[];
  /** Topic ids that matched, best first (empty when nothing matched). */
  topics: string[];
}

interface Topic {
  id: string;
  /** Words or phrases with a weight. Phrases match as a whole; single words also match with a typo. */
  keywords: Record<string, number>;
  answer: () => string;
  links: AssistantLink[];
}

const GUIDES: AssistantLink = { label: 'Installation guides', section: 'guides' };
const GSI_CENTER: AssistantLink = { label: 'GSI downloads', section: 'gsi' };
const COMPAT_LAB: AssistantLink = { label: 'GSI compatibility lab', section: 'compatibility' };
const VERIFIER: AssistantLink = { label: 'Checksum verifier', section: 'toolbox', meta: { toolId: 'verifier' } };
const FASTBOOT_HELPER: AssistantLink = { label: 'Fastboot command helper', section: 'toolbox', meta: { toolId: 'fastboot' } };
const RECOVERIES: AssistantLink = { label: 'Recoveries', section: 'recovery' };

const latestExperience = () => EXPERIENCE_UI_BUILDS.find((b) => b.kind === 'GSI') ?? EXPERIENCE_UI_BUILDS[0];

export const TOPICS: Topic[] = [
  {
    id: 'gsi-flash',
    keywords: { gsi: 3, 'generic system image': 4, 'system.img': 3, fastbootd: 4, 'fastboot reboot fastboot': 4, flash: 1, flashing: 1, install: 0.5, treble: 1 },
    answer: () =>
      [
        'Flashing a GSI (Generic System Image) from fastbootd:',
        '1. Unlock the bootloader first (this wipes the phone) and back up your data.',
        '2. Pick the variant that matches your phone: CPU architecture (arm64, or a64 for 32-bit userspace), A/B partitions ("b") and the vendor (VNDK) version your firmware supports.',
        '3. Unpack the download (for example unxz the .img.xz) and check its SHA-256 against the published checksum.',
        '4. adb reboot bootloader, then fastboot reboot fastboot to enter fastbootd. Phones with dynamic partitions must flash system from fastbootd; bootloader fastboot cannot resize logical partitions.',
        '5. fastboot flash system system.img',
        '6. If your device needs it: fastboot --disable-verity --disable-verification flash vbmeta vbmeta.img',
        '7. fastboot -w (wipes data; most GSIs will not boot over the old data), then fastboot reboot.',
        'Matching the CPU architecture alone does not guarantee a GSI boots: the vendor interface must also be supported. Flashing the wrong partition can brick a device.',
      ].join('\n'),
    links: [GUIDES, GSI_CENTER, COMPAT_LAB, VERIFIER],
  },
  {
    id: 'gsi-variant',
    keywords: { arm64_bgn: 5, arm64_bgs: 5, arm64_bvn: 5, a64_bgn: 5, bgn: 4, bvn: 4, bgs: 4, bvs: 4, variant: 2, variants: 2, naming: 2, 'what does': 0.5, mean: 1, a64: 2, arm64: 1, vndklite: 3 },
    answer: () =>
      [
        'GSI variant names follow the phh-treble pattern <arch>_<partitions><apps><root>:',
        '- arm64: 64-bit ARM. a64: 32-bit userspace on a 64-bit binder (older low-RAM phones). arm: 32-bit only.',
        '- a / b: A-only or A/B system partition. Almost every Treble phone from Android 9 on uses "b".',
        '- v / g / f: vanilla (no Google apps), GApps included, or FOSS apps.',
        '- N / S: no superuser, or phh superuser (root) built in.',
        'So arm64_bgN is a 64-bit A/B image with Google apps and no root. "vndklite" builds are for phones whose system partition must stay read-only-friendly; use them only if a regular build fails.',
        `Experience UI ships ${latestExperience().device} (${latestExperience().version}).`,
      ].join('\n'),
    links: [GSI_CENTER, COMPAT_LAB],
  },
  {
    id: 'treble-check',
    keywords: { treble: 3, 'project treble': 4, compatible: 2, compatibility: 2, support: 0.5, supported: 1, vndk: 3, 'will it boot': 3, 'does my phone': 2, 'check my phone': 2 },
    answer: () =>
      [
        'To check whether a phone can run a GSI, read these properties with adb shell getprop:',
        '- ro.treble.enabled must be true.',
        '- ro.vndk.version tells you the vendor interface level; the GSI must support it.',
        '- ro.product.cpu.abi gives the architecture (arm64-v8a → arm64).',
        '- ro.build.ab_update=true means A/B; ro.boot.dynamic_partitions=true means flash from fastbootd.',
        'Paste the output of adb shell getprop (or a build.prop) into the compatibility lab or the build.prop viewer to read them for you. Even with all checks passing, a GSI can still fail on a specific vendor, so keep a way back to stock.',
      ].join('\n'),
    links: [COMPAT_LAB, { label: 'Build.prop viewer', section: 'toolbox', meta: { toolId: 'buildprop' } }],
  },
  {
    id: 'checksum',
    keywords: { sha256: 4, 'sha-256': 4, checksum: 4, checksums: 4, hash: 3, verify: 2, verification: 2, integrity: 2, corrupt: 2, corrupted: 2 },
    answer: () =>
      [
        'Always verify a ROM, GSI or recovery image before flashing: a damaged or swapped file can fail mid-flash or brick the device.',
        '- On a computer: sha256sum file.zip (Linux), shasum -a 256 file.zip (macOS), or certutil -hashfile file.zip SHA256 (Windows).',
        '- In this site: open the checksum verifier, pick the file and paste the expected hash. The file is hashed in your browser and never uploaded.',
        'Compare the whole hash with the one published next to the download. If it differs, download again; do not flash it.',
      ].join('\n'),
    links: [VERIFIER, { label: 'SHA-256 calculator', section: 'toolbox', meta: { toolId: 'sha256' } }],
  },
  {
    id: 'unlock',
    keywords: { unlock: 4, unlocking: 4, bootloader: 3, 'oem unlocking': 4, 'flashing unlock': 4, 'oem unlock': 4, locked: 2 },
    answer: () =>
      [
        'Unlocking the bootloader:',
        '1. Back up everything: unlocking wipes all user data.',
        '2. Settings › About phone › tap Build number 7 times, then Developer options › enable OEM unlocking and USB debugging.',
        '3. adb reboot bootloader',
        '4. fastboot flashing unlock (older phones: fastboot oem unlock) and confirm on the phone.',
        'Some makers need extra steps: Xiaomi uses its own unlock tool and waiting period, Motorola needs an unlock key from fastboot oem get_unlock_data. Some carrier and Huawei phones cannot be unlocked at all.',
      ].join('\n'),
    links: [GUIDES, FASTBOOT_HELPER],
  },
  {
    id: 'install-lineage',
    keywords: { lineageos: 2, lineage: 2, sideload: 4, 'adb sideload': 5, install: 1, installing: 1, 'install lineage': 4, rom: 1, zip: 1 },
    answer: () =>
      [
        'Installing an official LineageOS build:',
        '1. Unlock the bootloader and install the recovery for your device (Lineage Recovery is recommended).',
        '2. Boot into recovery: adb reboot recovery, or the device key combination.',
        '3. Factory reset › Format data / factory reset.',
        '4. Apply update › Apply from ADB, then on the computer: adb sideload lineage-<version>-<device>-signed.zip',
        '5. Optional add-ons (GApps, root) are sideloaded the same way before the first boot.',
        'Follow your device page on the LineageOS Wiki for firmware requirements; flashing the wrong build can brick the device.',
      ].join('\n'),
    links: [GUIDES, { label: 'Devices', section: 'devices' }, { label: 'Downloads', section: 'downloads' }],
  },
  {
    id: 'recovery',
    keywords: { recovery: 3, twrp: 4, orangefox: 4, 'lineage recovery': 4, experiencetwrp: 5, 'recovery.img': 4, vendor_boot: 3, 'boot.img': 2 },
    answer: () =>
      [
        'Installing a custom recovery:',
        '- Phones with a recovery partition: fastboot flash recovery recovery.img, then fastboot reboot recovery.',
        '- Modern A/B phones keep recovery inside boot or vendor_boot: flash the boot.img (and vendor_boot.img if supplied) your ROM provides, then fastboot reboot recovery.',
        '- Samsung phones use Odin (AP slot) instead of fastboot.',
        `ExperienceTWRP is available here for: ${EXPERIENCE_RECOVERIES.map((r) => `${r.deviceName} (${r.models[0]})`).join(', ')}. Read its page first: some images are untested and some need a specific firmware.`,
      ].join('\n'),
    links: [RECOVERIES, GUIDES, FASTBOOT_HELPER],
  },
  {
    id: 'bootloop',
    keywords: { bootloop: 5, 'boot loop': 5, stuck: 3, "won't boot": 4, 'wont boot': 4, 'not booting': 4, 'does not boot': 4, logo: 2, crash: 2, crashing: 2, logcat: 3, brick: 2, bricked: 3 },
    answer: () =>
      [
        'If the phone is stuck on the boot logo or in a boot loop:',
        '1. Unformatted or still-encrypted data is the most common cause: in recovery use Format data (not just wipe), then reboot.',
        '2. Firmware or vendor mismatch: many ROMs need a specific stock firmware or vendor version. Flash the required stock firmware, then the ROM again.',
        '3. For GSIs: try the vndklite or a64 variant, and flash vbmeta with verification disabled if your device needs it.',
        '4. Read the logs: in Lineage Recovery enable ADB, then adb pull /tmp/recovery.log, or adb logcat while it boots.',
        'If nothing works, flash the stock firmware with the maker\'s tool to get back to a working phone.',
      ].join('\n'),
    links: [GUIDES, COMPAT_LAB],
  },
  {
    id: 'partitions',
    keywords: { partition: 3, partitions: 3, 'a/b': 3, slot: 3, slots: 3, super: 2, dynamic: 2, vbmeta: 3, 'active slot': 4 },
    answer: () =>
      [
        'Partition basics:',
        '- A/B phones have two copies of most partitions (slot a and b); updates go to the inactive slot. fastboot getvar current-slot shows the active one.',
        '- Dynamic partitions put system, vendor and product inside one "super" partition; they are resized from fastbootd (fastboot reboot fastboot), not from the bootloader.',
        '- vbmeta holds verified-boot data. Flashing it with --disable-verity --disable-verification is only needed when a modified system would otherwise be rejected.',
      ].join('\n'),
    links: [FASTBOOT_HELPER, GUIDES],
  },
  {
    id: 'root',
    keywords: { root: 3, rooting: 3, magisk: 4, superuser: 3, su: 2, gapps: 3, 'google apps': 3, microg: 3 },
    answer: () =>
      [
        'Root and Google apps:',
        '- GApps (or microG) must be installed right after the ROM, before the first boot, unless the ROM already includes them (GSI variant "g").',
        '- Magisk: patch your ROM\'s boot.img in the Magisk app (or flash the Magisk zip in recovery where supported), then flash the patched image with fastboot.',
        '- Experience UI 2.0 GSIs and phh "S" variants have superuser built in, so Magisk is not needed there.',
        'Rooting can break banking apps and OTA updates; keep the unpatched boot image to undo it.',
      ].join('\n'),
    links: [GUIDES],
  },
  {
    id: 'experienceui',
    keywords: { 'experience ui': 5, experienceui: 5, experience: 2, 'one ui': 3, 'glass design': 3, oneui: 3 },
    answer: () => {
      const b = latestExperience();
      const devices = EXPERIENCE_UI_BUILDS.filter((x) => x.kind === 'Device').map((x) => x.deviceName);
      return [
        `Experience UI is a community ROM with a One UI-inspired look and glass design. The newest build listed here is ${b.version} (${b.androidVersion}), released ${b.releaseDate}.`,
        `- Treble GSI: ${b.device} (${b.filename}).`,
        devices.length ? `- Device builds: ${[...new Set(devices)].join('; ')}.` : '',
        'Read each release\'s notes before flashing: several builds are pre-release and not boot-tested on hardware.',
      ]
        .filter(Boolean)
        .join('\n');
    },
    links: [{ label: 'Experience UI', section: 'experienceui' }, { label: 'Experience apps', section: 'apps' }, RECOVERIES],
  },
  {
    id: 'apps',
    keywords: { apk: 4, apks: 4, app: 1, apps: 2, launcher: 2, 'experience apps': 5, gallery: 1, camera: 1, notes: 1, messages: 1 },
    answer: () =>
      [
        `The Experience apps ${APPS_VERSION} are ${EXPERIENCE_APPS.length} apps for ${APPS_MIN_ANDROID} and newer: ${EXPERIENCE_APPS.map((a) => a.name).join(', ')}.`,
        'Each APK can be installed on its own (adb install <file>.apk or open it on the phone). Some depend on system permissions and work only partly on stock Android; the apps page shows the support level of each.',
      ].join('\n'),
    links: [{ label: 'Experience apps', section: 'apps' }],
  },
  {
    id: 'desktopos',
    keywords: { 'desktop os': 5, desktopos: 5, pc: 1, x86: 4, x86_64: 4, iso: 3, laptop: 1, computer: 1, 'live usb': 4, ventoy: 4, rufus: 4, blissos: 3, 'android-x86': 4 },
    answer: () =>
      [
        `${DESKTOP_OS_NAME} ${DESKTOP_OS_VERSION} is Android 13 for 64-bit PCs with the Experience Desktop shell and Experience apps, based on BlissOS 16.9.7 FOSS (no Google apps).`,
        `Requirements: ${DESKTOP_OS_REQUIREMENTS.map((r) => `${r.label.toLowerCase()}: ${r.value}`).join('; ')}.`,
        'Try it live first: write the ISO to a USB stick with Ventoy, Rufus (DD image mode) or dd, or start it in a virtual machine using the "Virtual machine options" boot entry. Installing to a disk can erase data.',
        'Kept from the base: SELinux is permissive, it is a userdebug build with test keys, and KernelSU root is built in. adb over the network now asks for approval.',
        DESKTOP_OS_STATUS,
      ].join('\n'),
    links: [{ label: 'Experience Desktop OS', section: 'desktopos' }, VERIFIER],
  },
  {
    id: 'altura',
    keywords: { altura: 6, 'altura os': 6, waydroid: 4, wine: 3, '.exe': 3, 'windows programs': 3, 'windows apps': 3, 'secure boot': 3, debian: 3, linux: 1, bgrt: 4, 'boot logo': 3, 'boot animation': 2, plymouth: 3 },
    answer: () =>
      [
        `${ALTURA_NAME} ${ALTURA_VERSION} is a desktop OS for 64-bit PCs in the Experience UI glass look. It is Linux, not Android: a Linux ${ALTURA_KERNEL.version} kernel built by our CI from kernel.org source, Debian 13 packages, and its own desktop.`,
        'At boot it shows your PC maker’s own logo (read from the PC’s firmware, nothing is shipped) in a glass card; when the firmware gives none (for example a PC started in Legacy/CSM mode) it shows the maker’s name, or a picture you chose in Settings.',
        'Version 1.1 adds a Wi-Fi networks list in quick settings, a full Settings app, Altura OS’s own installer (it can install alongside Windows) and a boot menu that always shows.',
        'Apps: Linux apps natively and from Flathub; many (not all) Windows programs through Wine, no anti-cheat games; Android apps in the Waydroid container, which downloads about 1 GB of Android images on first use (best on Intel/AMD graphics). Apple Mac apps are not supported.',
        `Requirements: ${ALTURA_REQUIREMENTS.map((r) => `${r.label.toLowerCase()}: ${r.value}`).join('; ')}.`,
        `Phones are not part of ${ALTURA_VERSION}. ${ALTURA_Y9_KERNEL_NOTE}`,
        ALTURA_STATUS,
      ].join('\n'),
    links: [{ label: 'Altura OS', section: 'altura' }, VERIFIER],
  },
  {
    id: 'dotos',
    keywords: { dotos: 5, 'dot os': 5, droid: 1 },
    answer: () =>
      `dotOS builds listed here (${DOTOS_BUILDS[0]?.version ? `v${DOTOS_BUILDS[0].version}` : 'archived'}, ${DOTOS_BUILDS[0]?.androidVersion ?? ''}) cover: ${[...new Set(DOTOS_BUILDS.map((b) => b.deviceName))].join('; ')}. These are older official releases; check the device's firmware requirement before flashing.`,
    links: [{ label: 'dotOS', section: 'dotos' }],
  },
  {
    id: 'pixelos',
    keywords: { pixelos: 5, 'pixel os': 5, 'pixel ui': 5, pixelui: 5, 'pixel experience': 4 },
    answer: () =>
      `PixelOS builds listed here (${PIXEL_UI_BUILDS[0]?.androidVersion ?? 'Android'}) cover: ${[...new Set(PIXEL_UI_BUILDS.map((b) => b.deviceName))].join('; ')}. They bring the Pixel launcher and apps to non-Pixel phones.`,
    links: [{ label: 'Pixel UI / PixelOS', section: 'pixelui' }],
  },
  {
    id: 'archive',
    keywords: { archive: 4, archived: 4, old: 2, older: 3, 'old build': 4, 'older build': 4, history: 2, historical: 3, previous: 2, downgrade: 3 },
    answer: () =>
      'Older LineageOS builds that are no longer on the official download server can be looked up in the historical archive. Always check the SHA-256 of an archived file before flashing it, and note that downgrading usually needs a data wipe.',
    links: [{ label: 'Historical archive', section: 'archive' }, VERIFIER],
  },
  {
    id: 'download',
    keywords: { download: 3, downloads: 3, latest: 2, 'latest build': 4, 'official build': 4, nightly: 3, update: 1 },
    answer: () =>
      'The downloads page lists the latest official LineageOS builds for each supported device, with file size and SHA-256. Pick your device by codename (Settings › About phone, or adb shell getprop ro.product.device).',
    links: [{ label: 'Downloads', section: 'downloads' }, { label: 'Devices', section: 'devices' }, { label: 'Release tracker', section: 'releases' }],
  },
  {
    id: 'adb-setup',
    keywords: { adb: 2, 'platform tools': 5, 'platform-tools': 5, driver: 3, drivers: 3, 'usb debugging': 4, 'device not found': 4, unauthorized: 3 },
    answer: () =>
      [
        'Setting up ADB and fastboot:',
        '- Install the official Android SDK Platform-Tools for your computer and add the folder to your PATH.',
        '- On the phone: Developer options › USB debugging, then accept the RSA prompt when you connect.',
        '- adb devices should list the phone; in bootloader mode use fastboot devices.',
        '- On Windows a missing USB driver is the usual cause of "waiting for device"; try another cable or USB port too.',
      ].join('\n'),
    links: [GUIDES, FASTBOOT_HELPER],
  },
  {
    id: 'saved',
    keywords: { bookmark: 3, bookmarks: 3, saved: 2, save: 1, notes: 2, note: 2, export: 4, import: 4, backup: 2, sync: 3, 'another device': 4, 'other device': 4 },
    answer: () =>
      'Saved devices, bookmarks and notes are stored only in this browser on this device. To move them, open Saved & Notes, choose Export to download a JSON file, then Import that file on the other device (merge or replace).',
    links: [{ label: 'Saved & Notes', section: 'bookmarks' }],
  },
  {
    id: 'android-versions',
    keywords: { 'api level': 5, sdk: 3, 'android version': 4, 'android versions': 4, codename: 1 },
    answer: () => 'The Android version reference maps each Android release to its API level and codename. Apps and GSIs list a minimum API level; your phone\'s is in adb shell getprop ro.build.version.sdk.',
    links: [{ label: 'Android API levels', section: 'toolbox', meta: { toolId: 'androidversions' } }],
  },
  {
    id: 'support',
    keywords: { donate: 5, donation: 5, sponsor: 4, 'report a problem': 4, bug: 2, issue: 2 },
    answer: () => 'You can star the project on GitHub or report a problem from the Support page.',
    links: [{ label: 'Support', section: 'support' }],
  },
];

/* ---------- matching ---------- */

/** Lower case, punctuation (except _ / . -) turned into spaces, single spaces. */
export const normalize = (s: string): string =>
  s
    .toLowerCase()
    .replace(/[’']/g, "'")
    .replace(/[^a-z0-9_./'\- ]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

const STOP = new Set(['the', 'a', 'an', 'to', 'i', 'my', 'is', 'do', 'how', 'can', 'on', 'in', 'of', 'for', 'and', 'or', 'what', 'with', 'it', 'me', 'this', 'that', 'be', 'are']);

/** Levenshtein distance, stopping early once it exceeds `max`. */
const editDistance = (a: string, b: string, max: number): number => {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    let rowMin = i;
    for (let j = 1; j <= b.length; j++) {
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      rowMin = Math.min(rowMin, cur[j]);
    }
    if (rowMin > max) return max + 1;
    prev = cur;
  }
  return prev[b.length];
};

/** A question word matches a keyword exactly, by plural/suffix, or with one typo (two for long words). */
const wordMatches = (word: string, keyword: string): boolean => {
  if (word === keyword) return true;
  if (keyword.length >= 4 && (word === `${keyword}s` || word === `${keyword}ing` || word === `${keyword}ed`)) return true;
  if (keyword.length < 5 || word.length < 4) return false;
  return editDistance(word, keyword, keyword.length >= 9 ? 2 : 1) <= (keyword.length >= 9 ? 2 : 1);
};

export const scoreTopic = (question: string, topic: Topic): number => {
  const q = ` ${normalize(question)} `;
  const words = q.trim().split(' ').filter((w) => w && !STOP.has(w));
  let score = 0;
  for (const [kw, weight] of Object.entries(topic.keywords)) {
    if (kw.includes(' ') || /[./]/.test(kw)) {
      if (q.includes(` ${kw} `) || q.includes(` ${kw}`)) score += weight;
    } else if (words.some((w) => wordMatches(w, kw))) {
      score += weight;
    }
  }
  return score;
};

/* ---------- devices ---------- */

interface DeviceHit {
  text: string;
  link: AssistantLink;
}

const deviceHits = (question: string): DeviceHit[] => {
  const q = ` ${normalize(question)} `;
  const hits: DeviceHit[] = [];
  for (const d of FALLBACK_DEVICES) {
    const names = d.name.split(' / ').map(normalize);
    if (!q.includes(` ${d.model.toLowerCase()} `) && !names.some((n) => n.length >= 5 && q.includes(` ${n} `))) continue;
    const roms = (d.supportedRoms ?? ['lineageos']).map((r) => ({ lineageos: 'LineageOS', dotos: 'dotOS', pixelui: 'PixelOS', experienceui: 'Experience UI' })[r]);
    hits.push({
      text: `${d.oem} ${d.name} (codename ${d.model}): ${[d.soc || d.cpu, d.architecture, d.lineage_recovery ? 'Lineage Recovery available' : ''].filter(Boolean).join(', ')}. Listed here with: ${roms.join(', ')}.${d.wiki_url ? ` Device guide: ${d.wiki_url}` : ''}`,
      link: { label: `${d.name.split(' / ')[0]} downloads`, section: 'downloads', meta: { codename: d.model } },
    });
  }
  for (const r of EXPERIENCE_RECOVERIES) {
    const ids = [r.codename, ...r.models].map((m) => m.toLowerCase());
    if (!ids.some((m) => q.includes(` ${m} `)) && !q.includes(` ${normalize(r.deviceName)} `)) continue;
    hits.push({
      text: `${r.deviceName} (${r.models.join(', ')}): ExperienceTWRP ${r.twrpVersion}, flashed with: ${r.flashCommand}. ${r.officialLabel}.`,
      link: { label: `ExperienceTWRP for ${r.deviceName}`, section: 'recovery', meta: { recoveryId: r.id } },
    });
  }
  return hits.slice(0, 3);
};

/* ---------- answer ---------- */

export const OFFLINE_NOTE = 'Built-in offline helper: this answer comes from the site\'s own guides and data, not from AI.';

const SUGGESTIONS = ['how do I flash a GSI', 'what does arm64_bgN mean', 'how to unlock the bootloader', 'how to verify SHA-256', 'phone stuck in a boot loop', 'install TWRP'];

/**
 * Answers a question from the site's own data. `deviceCodename` is the device open in the
 * site; it is used only when the question says "my phone" / "this device" without naming one.
 */
export const answerOffline = (question: string, deviceCodename?: string): OfflineAnswer => {
  const ranked = TOPICS.map((t) => ({ t, s: scoreTopic(question, t) }))
    .filter((x) => x.s >= 2)
    .sort((a, b) => b.s - a.s);

  let devices = deviceHits(question);
  if (!devices.length && deviceCodename && /\b(my|this) (phone|device)\b/i.test(question)) {
    devices = deviceHits(deviceCodename);
  }

  if (!ranked.length && !devices.length) {
    return {
      text: [
        'I could not match that question to anything in this site\'s guides.',
        `Try asking about: ${SUGGESTIONS.join('; ')}. You can also search the whole site with Ctrl+K.`,
      ].join('\n'),
      links: [GUIDES, { label: 'Devices', section: 'devices' }, { label: 'Developer toolbox', section: 'toolbox' }],
      topics: [],
    };
  }

  const [best, second] = ranked;
  const parts: string[] = [];
  if (best) parts.push(best.t.answer());
  if (devices.length) parts.push(devices.map((d) => d.text).join('\n'));
  if (second && second.s >= best.s * 0.75) parts.push(`Related: ${second.t.answer().split('\n')[0]}`);

  const links: AssistantLink[] = [];
  const add = (l: AssistantLink) => {
    if (!links.some((x) => x.label === l.label)) links.push(l);
  };
  devices.forEach((d) => add(d.link));
  best?.t.links.forEach(add);
  second?.t.links.slice(0, 1).forEach(add);

  return { text: parts.join('\n\n'), links: links.slice(0, 5), topics: ranked.map((x) => x.t.id) };
};
