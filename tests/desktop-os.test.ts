/**
 * Experience Desktop OS page: data, honesty wording, live-release helpers, assets and wiring.
 * Called from tests/run-tests.ts.
 */
import { existsSync, readFileSync } from 'node:fs';
import {
  DESKTOP_OS_ART,
  DESKTOP_OS_BASE,
  DESKTOP_OS_CREDITS,
  DESKTOP_OS_HIGHLIGHTS,
  DESKTOP_OS_ISO,
  DESKTOP_OS_ISO_PATTERN,
  DESKTOP_OS_LIMITATIONS,
  DESKTOP_OS_RELEASE_URL,
  DESKTOP_OS_REMOVED,
  DESKTOP_OS_REQUIREMENTS,
  DESKTOP_OS_SECURITY,
  DESKTOP_OS_STATUS,
  DESKTOP_OS_TAG,
  DESKTOP_OS_TRY,
  DESKTOP_OS_VERSION,
  compareDesktopOsVersions,
  desktopOsHighlights,
  desktopOsIsoPattern,
  desktopOsTry,
  newestDesktopOsRelease,
} from '../src/data/experienceDesktopOsData';
import { bootTestLine, desktopOsReleaseView } from '../src/lib/desktopOs';
import type { ReleaseAsset, ReleaseInfo } from '../src/data/experienceAppsData';

type Assert = (condition: boolean, message: string) => void;

const FILES = [
  'src/data/experienceDesktopOsData.ts',
  'src/components/desktopos/ExperienceDesktopOsPage.tsx',
  'src/lib/desktopOs.ts',
];

const asset = (name: string, size = 1, tag = DESKTOP_OS_TAG): ReleaseAsset => ({
  name,
  size,
  browser_download_url: `https://github.com/tahmidgaming700/Experience-Ui-Apps/releases/download/${tag}/${name}`,
  digest: 'sha256:' + 'a'.repeat(64),
});

const release = (assets: ReleaseAsset[], extra: Partial<ReleaseInfo> = {}): ReleaseInfo => ({
  tag_name: DESKTOP_OS_TAG,
  prerelease: true,
  published_at: '2026-12-23T10:00:00Z',
  assets,
  ...extra,
});

/** The release notes' top block as docs/releases/experience-desktop-os-1.0.md (Experience-Ui-Apps) writes it. */
const NOTES = (result: string) =>
  [
    '> **Read this first**',
    '> - **This is a pre-release. It has not been tested on any real PC.**',
    '> - The only test is an automatic boot test in GitHub Actions.',
    '>',
    '> **CI boot test result for this build:**',
    '>',
    `> ${result}`,
    '>',
    '> - **Installing erases data.**',
  ].join('\n');

export async function runDesktopOsTests(assert: Assert) {
  console.log('\n[Test Suite: Experience Desktop OS]');

  // --- data and honesty --------------------------------------------------------------------
  assert(DESKTOP_OS_VERSION === '1.0.1' && DESKTOP_OS_TAG === 'experience-desktop-os-1.0.1', 'Desktop OS version 1.0.1, tag experience-desktop-os-1.0.1');
  assert(
    DESKTOP_OS_RELEASE_URL === 'https://github.com/tahmidgaming700/Experience-Ui-Apps/releases/tag/experience-desktop-os-1.0.1',
    'Desktop OS download link is the GitHub release page'
  );
  assert(DESKTOP_OS_HIGHLIGHTS.some((h) => /Experience Updater/.test(h.title) && /SHA256SUMS/.test(h.body) && /never needs root/.test(h.body)), 'Highlights describe Experience Updater honestly');
  assert(DESKTOP_OS_REMOVED.some((r) => /Experience Updater takes its place/.test(r.why)), 'Removed list: Experience Updater replaces the base updater');
  assert(/not been tested on any real PC/.test(DESKTOP_OS_STATUS), 'Status says it has not been tested on any real PC');
  assert(/QEMU\/KVM/.test(DESKTOP_OS_STATUS) && /pre-release/i.test(DESKTOP_OS_STATUS), 'Status names the only test (CI QEMU/KVM) and the pre-release state');
  assert(/BlissOS 16\.9\.7 FOSS/.test(DESKTOP_OS_CREDITS) && /not made, endorsed or supported/.test(DESKTOP_OS_CREDITS), 'Credits name the base and disclaim endorsement');
  assert(/GPL-2\.0/.test(DESKTOP_OS_CREDITS) && /Apache-2\.0/.test(DESKTOP_OS_CREDITS), 'Credits name the kernel and AOSP licences');
  assert(/^[0-9a-f]{64}$/.test(DESKTOP_OS_BASE.sha256), 'Base ISO SHA-256 is a full hex digest');
  const req = DESKTOP_OS_REQUIREMENTS.map((r) => `${r.label}: ${r.value}`).join('\n');
  assert(/4 GB RAM/.test(req) && /x86_64/.test(req) && /UEFI or legacy BIOS/.test(req), 'Requirements: x86_64, 4 GB RAM, UEFI or BIOS');
  assert(/Secure Boot: Turn it off \(booting with it on is unverified\)/.test(req), 'Requirements: Secure Boot off, shim unverified');
  assert(DESKTOP_OS_TRY.map((g) => g.id).join(',') === 'usb,vm,install,upgrade', 'Guides: live USB, virtual machine, install, upgrade');
  const upgrade = DESKTOP_OS_TRY.find((g) => g.id === 'upgrade')!;
  assert(/Back up/.test(upgrade.steps[0]) && upgrade.steps.some((s) => /Do not re-format/.test(s)), 'Upgrade guide: back up first, “Do not re-format”');
  assert(/not tried on a real PC/.test(upgrade.warning ?? '') && /data\.img/.test(upgrade.warning ?? ''), 'Upgrade guide warns: untested, data.img on FAT/NTFS');
  assert(upgrade.steps.some((st) => /GRUB boot loader again, do not Skip/.test(st)), 'Upgrade guide: install GRUB again (the old boot menu points to the renamed folder)');
  assert(!desktopOsHighlights('1.0').some((h) => /Experience Updater/.test(h.title)), 'Highlights: no Experience Updater while 1.0 is the newest release');
  assert(desktopOsHighlights('1.0.1').some((h) => /Experience Updater/.test(h.title)) && desktopOsHighlights('1.0').length === DESKTOP_OS_HIGHLIGHTS.length - 1, 'Highlights: Experience Updater from 1.0.1 on, the rest always');
  assert(desktopOsTry('2.0').some((g) => g.steps.some((s) => s.includes('Experience Desktop OS 2.0 - Install to hard disk'))), 'Guides name the shown version');
  assert(DESKTOP_OS_TRY.find((g) => g.id === 'usb')!.steps.some((s) => /DD Image mode/.test(s)), 'USB guide tells Rufus users to use DD Image mode');
  assert(/erase/.test(DESKTOP_OS_TRY.find((g) => g.id === 'install')!.warning ?? ''), 'Install guide warns about data loss');
  assert(DESKTOP_OS_LIMITATIONS.some((l) => /No Google apps/.test(l)), 'Limitations mention no Google apps');
  assert(DESKTOP_OS_REMOVED.some((r) => /Updater/.test(r.item)) && DESKTOP_OS_REMOVED.some((r) => /microG/.test(r.item)), 'Removed list explains the updater and microG');
  assert(DESKTOP_OS_HIGHLIGHTS.length >= 3, 'Page lists what you get');
  const sec = DESKTOP_OS_SECURITY.join('\n');
  assert(/SELinux is permissive/.test(sec) && /test keys/.test(sec) && /KernelSU/.test(sec), 'Security list: permissive SELinux, test keys, KernelSU root');
  assert(/ask for your approval/.test(sec) && /5555/.test(sec), 'Security list: network adb asks for approval (the base let anyone in)');
  assert(/not through the boot menus/.test(DESKTOP_OS_STATUS), 'Status says the boot test does not go through the boot menus');
  assert(!DESKTOP_OS_HIGHLIGHTS.some((h) => /Experience wallpapers/.test(h.body)), 'Highlights do not promise a wallpaper collection the ISO does not install');
  assert(/DESKTOP_OS_SECURITY/.test(readFileSync('src/components/desktopos/ExperienceDesktopOsPage.tsx', 'utf8')), 'Page shows the security list');

  // --- ISO file names --------------------------------------------------------------------------
  assert(DESKTOP_OS_ISO_PATTERN.test(DESKTOP_OS_ISO), 'ISO pattern matches the ISO name');
  assert(DESKTOP_OS_ISO === 'ExperienceDesktopOS-1.0.1-x86_64.iso', 'ISO name carries 1.0.1');
  assert(DESKTOP_OS_ISO_PATTERN.test('ExperienceDesktopOS-1.0.1-x86_64.iso.part01'), 'ISO pattern matches split parts');
  assert(!DESKTOP_OS_ISO_PATTERN.test('ExperienceDesktopOS-1.0.1-x86_64.manifest.json'), 'ISO pattern does not match the manifest');
  assert(!DESKTOP_OS_ISO_PATTERN.test('ExperienceDesktopOS-1.0.1-sources.tar.xz'), 'ISO pattern does not match the sources');
  assert(!DESKTOP_OS_ISO_PATTERN.test('ExperienceDesktopOS-1.0-x86_64.iso') && !DESKTOP_OS_ISO_PATTERN.test('ExperienceDesktopOS-1x0x1-x86_64.iso'), 'ISO pattern is exact (dots are dots)');
  assert(desktopOsIsoPattern('1.0').test('ExperienceDesktopOS-1.0-x86_64.iso'), 'ISO pattern of another version');

  // --- the newest release ----------------------------------------------------------------------
  const cmp = ['1.0', '1.0.1', '1.1', '1.10', '2.0', '10.0'];
  assert(cmp.every((v, i) => i === 0 || compareDesktopOsVersions(cmp[i - 1], v) < 0), 'Versions compare numerically (1.0 < 1.0.1 < 1.1 < 1.10 < 2.0 < 10.0)');
  assert(compareDesktopOsVersions('1.0', '1.0.0') === 0, '1.0 equals 1.0.0');
  const rel = (tag: string, extra: Partial<ReleaseInfo> = {}) => release([asset('SHA256SUMS', 1, tag)], { tag_name: tag, ...extra });
  const list = (releases: ReleaseInfo[], complete = true) => ({ status: 'ok' as const, releases, complete });
  const n1 = newestDesktopOsRelease(
    list([rel('experience-desktop-os-1.0'), rel('experience-updater-1.2'), rel('experience-desktop-os-1.0.1'), rel('experience-desktop-os-9.9', { draft: true }), rel('experience-desktop-os-2.0-beta'), rel('experience-desktop-os-1.0.0.1.1')])
  );
  assert(n1.version === '1.0.1' && n1.tag === 'experience-desktop-os-1.0.1' && n1.state.status === 'ok', 'Newest release: 1.0.1 over 1.0; drafts and malformed tags skipped');
  const n2 = newestDesktopOsRelease(list([rel('experience-desktop-os-1.0')]));
  assert(n2.version === '1.0' && n2.state.status === 'ok' && n2.state.release.tag_name === 'experience-desktop-os-1.0', 'Newest release: only 1.0 published, so 1.0 is shown');
  const n3 = newestDesktopOsRelease(list([rel('experience-desktop-os-1.10'), rel('experience-desktop-os-1.9')]));
  assert(n3.version === '1.10', 'Newest release: 1.10 is newer than 1.9');
  assert(newestDesktopOsRelease(list([rel('experience-updater-1.2')])).state.status === 'missing', 'Newest release: none published (complete list) is "not published yet"');
  assert(newestDesktopOsRelease(list([], false)).state.status === 'error', 'Newest release: an incomplete list proves nothing');
  assert(newestDesktopOsRelease({ status: 'loading' }).state.status === 'loading', 'Newest release: loading');
  assert(newestDesktopOsRelease({ status: 'error' }).version === DESKTOP_OS_VERSION, 'Newest release: GitHub unavailable shows the built version');
  const page = readFileSync('src/components/desktopos/ExperienceDesktopOsPage.tsx', 'utf8');
  assert(/newestDesktopOsRelease\(releaseList\)/.test(page) && !/releaseFromList/.test(page), 'Page reads the newest Desktop OS release, not one fixed tag');

  // --- live release view -----------------------------------------------------------------------
  assert(desktopOsReleaseView({ status: 'loading' }, DESKTOP_OS_ISO_PATTERN).kind === 'loading', 'Release view: loading');
  assert(desktopOsReleaseView({ status: 'missing' }, DESKTOP_OS_ISO_PATTERN).kind === 'missing', 'Release view: not published yet');
  assert(desktopOsReleaseView({ status: 'error' }, DESKTOP_OS_ISO_PATTERN).kind === 'error', 'Release view: GitHub unavailable');
  const whole = desktopOsReleaseView(
    { status: 'ok', release: release([asset('SHA256SUMS'), asset(DESKTOP_OS_ISO, 1_900_000_000), asset('boot-test.json')]) },
    DESKTOP_OS_ISO_PATTERN
  );
  assert(
    whole.kind === 'published' && whole.iso.length === 1 && whole.iso[0].name === DESKTOP_OS_ISO && whole.prerelease && whole.date === '2026-12-23' && whole.assets.length === 3,
    'Release view: one ISO, pre-release, date and every file'
  );
  const split = desktopOsReleaseView(
    { status: 'ok', release: release([asset(`${DESKTOP_OS_ISO}.part01`), asset(`${DESKTOP_OS_ISO}.part00`), asset('SHA256SUMS')]) },
    DESKTOP_OS_ISO_PATTERN
  );
  assert(
    split.kind === 'published' && split.iso.map((a) => a.name).join(',') === `${DESKTOP_OS_ISO}.part00,${DESKTOP_OS_ISO}.part01`,
    'Release view: split ISO parts, in order'
  );
  const noIso = desktopOsReleaseView({ status: 'ok', release: release([asset('SHA256SUMS')]) }, DESKTOP_OS_ISO_PATTERN);
  assert(noIso.kind === 'published' && noIso.iso.length === 0, 'Release view: a release without an ISO offers no direct ISO download');

  // --- CI boot test line -----------------------------------------------------------------------
  assert(bootTestLine(NOTES('BOOT_TEST_RESULT')) === null, 'Boot test line: the unfilled placeholder is never shown');
  assert(
    bootTestLine(NOTES('**Passed** in QEMU/KVM on 2026-12-23: Experience Desktop (`com.experience.desktopos`) was in front.')) ===
      'Passed in QEMU/KVM on 2026-12-23: Experience Desktop (com.experience.desktopos) was in front.',
    'Boot test line: the filled result, as plain text'
  );
  assert(bootTestLine(NOTES('Failed: see [boot-test.json](https://example.invalid/x)')) === 'Failed: see boot-test.json', 'Boot test line: links become their text');
  assert(bootTestLine('Release notes without a boot test block') === null, 'Boot test line: none when the notes have no result block');
  assert(bootTestLine(undefined) === null, 'Boot test line: none without notes');
  assert(bootTestLine(NOTES('')) === null, 'Boot test line: none when the result line is missing');

  // --- assets and wiring -----------------------------------------------------------------------
  for (const f of ['mark.svg', 'boot-animation.webp', 'boot-menu.webp', ...DESKTOP_OS_ART.map((a) => a.src)]) {
    assert(existsSync(`public/assets/desktopos/${f}`), `Desktop OS asset exists: ${f}`);
  }
  const mark = readFileSync('public/assets/desktopos/mark.svg', 'utf8');
  assert(/^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg"/.test(mark) && (mark.match(/<path /g) ?? []).length === 4, 'Mark SVG is the four Experience shapes');
  const types = readFileSync('src/types/index.ts', 'utf8');
  assert(/\| 'desktopos'/.test(types), "AppSection includes 'desktopos'");
  const rail = readFileSync('src/components/layout/NavigationRail.tsx', 'utf8');
  const ids = [...rail.matchAll(/\{ id: '([a-z]+)'/g)].map((m) => m[1]);
  const count = Number(/NAV_ECOSYSTEM_COUNT = (\d+)/.exec(rail)?.[1]);
  assert(ids.includes('desktopos') && ids.indexOf('desktopos') < count, 'Navigation lists Experience Desktop OS in the ecosystem group');
  assert(ids[count - 1] === 'compatibility' && ids[count] === 'archive', 'Ecosystem group keeps its other members (ends with the Compatibility Lab)');
  const app = readFileSync('src/App.tsx', 'utf8');
  assert(/currentSection === 'desktopos'/.test(app) && /ExperienceDesktopOsPage/.test(app), 'App renders the Desktop OS page');
  assert(/onNavigate\('desktopos'\)/.test(readFileSync('src/components/dashboard/HomeDashboard.tsx', 'utf8')), 'Home links to Desktop OS');
  assert(/targetSection: 'desktopos'/.test(readFileSync('src/lib/api.ts', 'utf8')), 'Search finds Desktop OS');
  const { answerOffline } = await import('../src/lib/assistantKnowledge');
  assert(answerOffline('how do I put experience desktop os on a usb stick with ventoy').topics[0] === 'desktopos', 'Offline assistant answers Desktop OS questions');

  // --- words -----------------------------------------------------------------------------------
  for (const f of FILES) {
    const text = readFileSync(f, 'utf8');
    assert(!/mac\s*os/i.test(text), `${f}: no ${'mac' + 'OS'}`);
  }
}
