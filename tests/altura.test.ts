/**
 * Altura OS page: data, honesty wording, live-release helpers, assets and wiring.
 * Called from tests/run-tests.ts.
 */
import { existsSync, readFileSync } from 'node:fs';
import {
  ALTURA_APPS,
  ALTURA_BOOT_NOTE,
  ALTURA_BOOT_STEPS,
  ALTURA_CREDITS,
  ALTURA_DOCS,
  ALTURA_FAQ,
  ALTURA_FEATURES,
  ALTURA_GUIDES,
  ALTURA_ISO,
  ALTURA_ISO_PATTERN,
  ALTURA_KERNEL,
  ALTURA_LIMITATIONS,
  ALTURA_NAME,
  ALTURA_PHONES,
  ALTURA_RELEASE_URL,
  ALTURA_REQUIREMENTS,
  ALTURA_STATUS,
  ALTURA_TAG,
  ALTURA_VERSION,
  alturaGuides,
  alturaIsoPattern,
  newestAlturaRelease,
} from '../src/data/alturaData';
import { desktopOsReleaseView } from '../src/lib/desktopOs';
import type { ReleaseAsset, ReleaseInfo } from '../src/data/experienceAppsData';

type Assert = (condition: boolean, message: string) => void;

const FILES = ['src/data/alturaData.ts', 'src/components/altura/AlturaOsPage.tsx', 'tests/altura.test.ts'];

const asset = (name: string, tag = ALTURA_TAG): ReleaseAsset => ({
  name,
  size: 1,
  browser_download_url: `https://github.com/tahmidgaming700/Experience-Ui-Apps/releases/download/${tag}/${name}`,
  digest: 'sha256:' + 'b'.repeat(64),
});

const rel = (tag: string, extra: Partial<ReleaseInfo> = {}): ReleaseInfo => ({
  tag_name: tag,
  prerelease: true,
  published_at: '2026-12-24T10:00:00Z',
  assets: [asset('SHA256SUMS', tag)],
  ...extra,
});

export async function runAlturaTests(assert: Assert) {
  console.log('\n[Test Suite: Altura OS]');

  // --- name, version, release ---------------------------------------------------------------
  assert(ALTURA_NAME === 'Altura OS' && ALTURA_VERSION === '1.0' && ALTURA_TAG === 'altura-os-1.0', 'Altura OS 1.0, tag altura-os-1.0');
  assert(ALTURA_RELEASE_URL === 'https://github.com/tahmidgaming700/Experience-Ui-Apps/releases/tag/altura-os-1.0', 'Download link is the GitHub release page');
  assert(ALTURA_ISO === 'AlturaOS-1.0-x86_64.iso', 'ISO name AlturaOS-1.0-x86_64.iso');
  assert(ALTURA_ISO_PATTERN.test('AlturaOS-1.0-x86_64.iso.part00') && ALTURA_ISO_PATTERN.test(ALTURA_ISO), 'ISO pattern matches the ISO and its parts');
  assert(
    !ALTURA_ISO_PATTERN.test('AlturaOS-1.0-x86_64.packages.txt') && !ALTURA_ISO_PATTERN.test('AlturaOS-1.0-sources.tar.xz') && !ALTURA_ISO_PATTERN.test('AlturaOS-1x0-x86_64.iso'),
    'ISO pattern does not match the package list, the sources or a wrong version'
  );
  assert(alturaIsoPattern('1.1').test('AlturaOS-1.1-x86_64.iso'), 'ISO pattern of another version');

  const list = (releases: ReleaseInfo[], complete = true) => ({ status: 'ok' as const, releases, complete });
  const n1 = newestAlturaRelease(list([rel('altura-os-1.0'), rel('experience-desktop-os-1.0.1'), rel('altura-os-1.1'), rel('altura-os-9.0', { draft: true }), rel('altura-os-2.0-beta')]));
  assert(n1.version === '1.1' && n1.tag === 'altura-os-1.1' && n1.state.status === 'ok', 'Newest release: 1.1 over 1.0; drafts, malformed tags and other products skipped');
  assert(newestAlturaRelease(list([rel('experience-desktop-os-1.0.1')])).state.status === 'missing', 'Newest release: none published (complete list) is "not published yet"');
  assert(newestAlturaRelease(list([], false)).state.status === 'error', 'Newest release: an incomplete list proves nothing');
  assert(newestAlturaRelease({ status: 'loading' }).state.status === 'loading', 'Newest release: loading');
  const err = newestAlturaRelease({ status: 'error' });
  assert(err.version === ALTURA_VERSION && err.tag === ALTURA_TAG, 'Newest release: GitHub unavailable shows the built version');
  const split = desktopOsReleaseView(
    { status: 'ok', release: rel(ALTURA_TAG, { assets: [asset(`${ALTURA_ISO}.part01`), asset(`${ALTURA_ISO}.part00`), asset('SHA256SUMS')] }) },
    ALTURA_ISO_PATTERN
  );
  assert(split.kind === 'published' && split.iso.map((a) => a.name).join(',') === `${ALTURA_ISO}.part00,${ALTURA_ISO}.part01`, 'Release view: split ISO parts in order');

  // --- honesty --------------------------------------------------------------------------------
  assert(/not been tested on any real PC/.test(ALTURA_STATUS) && /QEMU/.test(ALTURA_STATUS) && /Pre-release/.test(ALTURA_STATUS), 'Status: pre-release, not tested on a real PC, QEMU only');
  assert(/Secure Boot must be turned off/.test(ALTURA_STATUS), 'Status: Secure Boot off');
  const req = ALTURA_REQUIREMENTS.map((r) => `${r.label}: ${r.value}`).join('\n');
  assert(/x86_64/.test(req) && /4 GB RAM minimum, 8 GB recommended/.test(req) && /32 GB/.test(req) && /UEFI or legacy BIOS/.test(req), 'Requirements: x86_64, 4/8 GB RAM, 32 GB, UEFI or BIOS');
  assert(/Secure Boot: Must be off/.test(req) && /not signed/.test(req), 'Requirements: Secure Boot off because the kernel is not signed');
  const apps = Object.fromEntries(ALTURA_APPS.map((a) => [a.kind, a]));
  assert(apps['Linux apps']?.support === 'native' && /Flathub/.test(apps['Linux apps'].how), 'Apps: Linux native, Flathub');
  assert(apps['Windows programs']?.support === 'many' && /not all/.test(apps['Windows programs'].note) && /anti-cheat do not run/.test(apps['Windows programs'].note), 'Apps: Windows via Wine, not all, no anti-cheat');
  const android = apps['Android apps'];
  assert(android?.support === 'many' && /Waydroid/.test(android.how) && /1 GB/.test(android.note) && /LineageOS-based/.test(android.note), 'Apps: Android via Waydroid, ~1 GB LineageOS-based download');
  assert(/NVIDIA is limited/.test(android?.note ?? '') && /not Android/.test(android?.note ?? ''), 'Apps: NVIDIA limited, Altura OS is not Android');
  assert(apps['Apple Mac apps']?.support === 'no', 'Apps: Apple Mac apps not supported');
  assert(/ships no logo/.test(ALTURA_BOOT_NOTE) && /own firmware/.test(ALTURA_BOOT_NOTE), 'Boot note: no logo shipped, read from the PC’s firmware');
  assert(ALTURA_BOOT_STEPS.some((s) => /BGRT/.test(s)) && ALTURA_BOOT_STEPS.some((s) => /Altura OS mark/.test(s)), 'Boot steps: BGRT and the Altura OS mark fallback');
  assert(/not part of Altura OS 1\.0/.test(ALTURA_PHONES) && /No working port exists/.test(ALTURA_PHONES), 'Phones: not in 1.0, no working port');
  const faq = ALTURA_FAQ.map((f) => f.q).join('\n');
  assert(/Secure Boot/.test(faq) && /Android apps/.test(faq) && /Windows programs/.test(faq) && /phone/.test(faq), 'FAQ: Secure Boot, Android apps, Windows programs, phones');
  assert(ALTURA_FAQ.some((f) => /^No\. Only in QEMU/.test(f.a)), 'FAQ: says plainly it was not tested on real hardware');
  assert(ALTURA_GUIDES.map((g) => g.id).join(',') === 'usb,vm,install', 'Guides: live USB, virtual machine, install');
  assert(ALTURA_GUIDES[0].steps.some((s) => /DD Image mode/.test(s)) && ALTURA_GUIDES[0].steps.some((s) => /Ventoy/.test(s)), 'USB guide: Ventoy, Rufus DD mode');
  assert(/erases the whole disk/.test(ALTURA_GUIDES.find((g) => g.id === 'install')?.warning ?? ''), 'Install guide warns that the disk is erased');
  assert(alturaGuides('1.1')[0].steps.some((s) => s.includes('Altura OS 1.1 (Live)')), 'Guides name the shown version');
  assert(ALTURA_LIMITATIONS.some((l) => /Not tested on any real PC/.test(l)), 'Limitations: not tested on a real PC');
  assert(/^[0-9a-f]{64}$/.test(ALTURA_KERNEL.sha256) && ALTURA_KERNEL.url.startsWith('https://cdn.kernel.org/'), 'Kernel: kernel.org URL and full SHA-256');
  assert(/GPL-2\.0/.test(ALTURA_CREDITS) && /not made, endorsed or supported/.test(ALTURA_CREDITS), 'Credits: GPL kernel, no endorsement');
  assert(ALTURA_FEATURES.length >= 4 && ALTURA_DOCS.length === 5, 'Features and docs listed');
  assert(
    ALTURA_DOCS.every((d) => d.href.startsWith(`https://github.com/tahmidgaming700/Experience-Ui-Apps/blob/${ALTURA_TAG}/docs/`)),
    'Docs links point to the repository docs at the release tag (they exist once the release is published)',
  );

  // --- assets and wiring ----------------------------------------------------------------------
  for (const f of ['mark.svg', 'mark-128.png', 'boot-preview-maker.webp', 'boot-preview-fallback.webp', 'desktop-preview.webp']) {
    assert(existsSync(`public/assets/altura/${f}`), `Altura OS asset exists: ${f}`);
  }
  assert(/<title>Altura OS<\/title>/.test(readFileSync('public/assets/altura/mark.svg', 'utf8')), 'Mark SVG is the Altura OS mark');
  assert(/\| 'altura'/.test(readFileSync('src/types/index.ts', 'utf8')), "AppSection includes 'altura'");
  const rail = readFileSync('src/components/layout/NavigationRail.tsx', 'utf8');
  const ids = [...rail.matchAll(/\{ id: '([a-z]+)'/g)].map((m) => m[1]);
  const count = Number(/NAV_ECOSYSTEM_COUNT = (\d+)/.exec(rail)?.[1]);
  assert(ids.includes('altura') && ids.indexOf('altura') < count && ids.indexOf('altura') === ids.indexOf('desktopos') + 1, 'Navigation lists Altura OS after Experience Desktop OS in the ecosystem group');
  const app = readFileSync('src/App.tsx', 'utf8');
  assert(/currentSection === 'altura'/.test(app) && /AlturaOsPage/.test(app), 'App renders the Altura OS page');
  assert(/onNavigate\('altura'\)/.test(readFileSync('src/components/layout/Footer.tsx', 'utf8')), 'Footer links to Altura OS');
  assert(/onNavigate\('altura'\)/.test(readFileSync('src/components/dashboard/HomeDashboard.tsx', 'utf8')), 'Home links to Altura OS');
  assert(/targetSection === 'altura'/.test(readFileSync('src/components/layout/CommandPalette.tsx', 'utf8')), 'Search shows the Altura OS mark');
  assert(/targetSection: 'altura'/.test(readFileSync('src/lib/api.ts', 'utf8')), 'Search finds Altura OS');
  const page = readFileSync('src/components/altura/AlturaOsPage.tsx', 'utf8');
  assert(/newestAlturaRelease\(releaseList\)/.test(page) && /bootTestLine/.test(page), 'Page reads the newest Altura OS release and its boot test line');
  assert(/copy \/b/.test(page) && /cat \{isoName\}\.part\*/.test(page), 'Page tells how to join a split ISO on Windows and Linux');
  const { answerOffline } = await import('../src/lib/assistantKnowledge');
  assert(answerOffline('can altura os run android apps with waydroid').topics[0] === 'altura', 'Offline assistant answers Altura OS questions');
  assert(answerOffline('how do I put experience desktop os on a usb stick with ventoy').topics[0] === 'desktopos', 'Offline assistant still sends Desktop OS questions to Desktop OS');

  // --- words ----------------------------------------------------------------------------------
  const forbidden = new RegExp('mac' + '\\s*' + 'os', 'i');
  for (const f of FILES) {
    const text = readFileSync(f, 'utf8');
    assert(!forbidden.test(text), `${f}: no ${'mac' + 'OS'}`);
  }
}
