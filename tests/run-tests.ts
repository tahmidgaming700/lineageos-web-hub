/**
 * Automated test suite for LineageOS Web Hub.
 * Run with: npx tsx tests/run-tests.ts
 */

import { compareChecksums, calculateStringSha256 } from '../src/lib/crypto';
import { FALLBACK_DEVICES } from '../server/data/fallbackDevices';
import { FALLBACK_GSI_RELEASES } from '../server/data/fallbackGsi';

let passed = 0;
let failed = 0;

function assert(condition: boolean, message: string) {
  if (condition) {
    console.log(`  ✓ PASS: ${message}`);
    passed++;
  } else {
    console.error(`  ✗ FAIL: ${message}`);
    failed++;
  }
}

async function runTests() {
  console.log('\n--- Running LineageOS Web Hub Automated Tests ---\n');

  // Test 1: Checksum Comparison
  console.log('[Test Suite 1: Checksum Comparison]');
  const hash1 = 'ffeba9979e7e060ce2e860be75e6d92d785b01d0cf4d964fa13487b7dbe32fe1';
  const hash1Upper = 'FFEBA9979E7E060CE2E860BE75E6D92D785B01D0CF4D964FA13487B7DBE32FE1';
  const hash1WithSpaces = ' ffeba997 9e7e060c e2e860be 75e6d92d 785b01d0 cf4d964f a13487b7 dbe32fe1 ';
  assert(compareChecksums(hash1, hash1Upper), 'Uppercase matches lowercase hash');
  assert(compareChecksums(hash1, hash1WithSpaces), 'Hash with spaces and newlines matches cleanly');
  assert(!compareChecksums(hash1, '0000000000000000000000000000000000000000000000000000000000000000'), 'Mismatching hash returns false');
  assert(!compareChecksums('', hash1), 'Empty actual hash returns false');

  // Test 2: WebCrypto SHA-256 calculation
  console.log('\n[Test Suite 2: Web Crypto SHA-256]');
  const computedEmpty = await calculateStringSha256('');
  // Known SHA-256 of empty string: e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855
  assert(
    computedEmpty === 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',
    'Empty string produces standard SHA-256 digest'
  );

  const computedLineage = await calculateStringSha256('LineageOS');
  assert(computedLineage.length === 64, 'SHA-256 output is 64 hex characters');

  // Test 3: Device Database Integrity
  console.log('\n[Test Suite 3: Fallback Device Database]');
  assert(FALLBACK_DEVICES.length >= 30, 'Contains at least 30 popular devices');
  const akita = FALLBACK_DEVICES.find((d) => d.model === 'akita');
  assert(!!akita, 'Pixel 8a (akita) exists in dataset');
  assert(akita?.oem === 'Google', 'Pixel 8a OEM is Google');
  assert(akita?.architecture === 'arm64', 'Pixel 8a architecture is ARM64');
  assert(!!akita?.wiki_url, 'Pixel 8a has wiki documentation link');

  const alioth = FALLBACK_DEVICES.find((d) => d.model === 'alioth');
  assert(!!alioth, 'POCO F3 (alioth) exists in dataset');
  assert(alioth?.oem === 'Xiaomi', 'POCO F3 OEM is Xiaomi');

  // Test 4: GSI Releases & Architecture Filtering
  console.log('\n[Test Suite 4: GSI Releases & Architecture Parsing]');
  assert(FALLBACK_GSI_RELEASES.length >= 2, 'Contains at least 2 community GSI releases');
  const los21 = FALLBACK_GSI_RELEASES[0];
  assert(los21.lineage_version.includes('21.0'), 'Includes LineageOS 21.0 GSI');
  assert(los21.assets.length > 0, 'Release contains downloadable assets');
  const arm64Asset = los21.assets.find((a) => a.architecture === 'arm64');
  assert(!!arm64Asset, 'Contains ARM64 variant asset');
  assert(
    Boolean(arm64Asset?.name.endsWith('.img.xz') || arm64Asset?.name.endsWith('.img')),
    'Asset is a valid raw or compressed image'
  );

  // Test 5: Harmony Recovery Build Script Validator
  console.log('\n[Test Suite 5: Harmony Recovery Build Script Validator]');
  const validUrlRegex = /^https:\/\/[A-Za-z0-9.-]+(?::[0-9]+)?\/[A-Za-z0-9._~:/-]+$/;
  const validBranchRegex = /^[A-Za-z0-9._/-]+$/;
  const validTargetRegex = /^[A-Za-z0-9_.-]+$/;

  assert(validUrlRegex.test('https://github.com/LineageOS/android'), 'Valid HTTPS git URL passes');
  assert(!validUrlRegex.test('http://insecure.site/manifest'), 'Plain HTTP URL is rejected');
  assert(!validUrlRegex.test('https://github.com/owner/repo; rm -rf /'), 'URL with shell metacharacters is rejected');

  assert(validBranchRegex.test('lineage-21.0'), 'Valid branch lineage-21.0 passes');
  assert(!validBranchRegex.test('branch; curl evil.com'), 'Branch with semicolon is rejected');

  assert(validTargetRegex.test('recoveryimage'), 'Build target recoveryimage passes');
  assert(validTargetRegex.test('lineage_akita-userdebug'), 'Lunch target lineage_akita-userdebug passes');

  // Test 6: Multi-ROM Datasets (dotOS & Pixel UI)
  console.log('\n[Test Suite 6: Multi-ROM Datasets]');
  const { DOTOS_BUILDS } = await import('../src/data/dotosData');
  const { PIXEL_UI_BUILDS } = await import('../src/data/pixeluiData');

  assert(DOTOS_BUILDS.length >= 5, 'Contains at least 5 verified dotOS builds');
  const dotosAlioth = DOTOS_BUILDS.find((b) => b.device === 'alioth');
  assert(!!dotosAlioth, 'dotOS POCO F3 (alioth) build exists');
  assert(dotosAlioth?.version === '5.2', 'dotOS alioth version is 5.2');
  assert(Boolean(dotosAlioth?.downloadUrl.startsWith('https://sourceforge.net')), 'dotOS download URL points to SourceForge');

  assert(PIXEL_UI_BUILDS.length >= 5, 'Contains at least 5 verified Pixel UI builds');
  const pixelAkita = PIXEL_UI_BUILDS.find((b) => b.device === 'akita');
  assert(!!pixelAkita, 'PixelOS Pixel 8a (akita) build exists');
  assert(pixelAkita?.androidVersion === 'Android 14', 'PixelOS akita is Android 14');
  assert(Boolean(pixelAkita?.downloadUrl.includes('pixelos.net')), 'PixelOS download URL is official');

  // Test 7: Experience apps download page data
  console.log('\n[Test Suite 7: Experience apps]');
  const apps = await import('../src/data/experienceAppsData');
  const { existsSync } = await import('node:fs');
  const releaseApks = [
    'ExperienceCalculator.apk', 'ExperienceCalendar.apk', 'ExperienceCamera.apk', 'ExperienceClock.apk',
    'ExperienceContacts.apk', 'ExperienceConverter.apk', 'ExperienceDesktop.apk', 'ExperienceDialer.apk',
    'ExperienceFiles.apk', 'ExperienceGallery.apk', 'ExperienceLauncher.apk', 'ExperienceMessages.apk',
    'ExperienceNotes.apk', 'ExperienceSettings.apk', 'ExperienceSetupWizard.apk',
  ];
  assert(apps.EXPERIENCE_APPS.length === 15, 'Exactly 15 Experience apps are listed');
  assert(
    [...apps.EXPERIENCE_APPS.map((a) => a.file)].sort().join() === [...releaseApks].sort().join(),
    'App files match the assets of experience-ui-1.0.1-apps-android9',
  );
  assert(new Set(apps.EXPERIENCE_APPS.map((a) => a.packageName)).size === 15, 'Package names are unique');
  assert(apps.EXPERIENCE_APPS.every((a) => /^com\.experience\.[a-z]+$/.test(a.packageName)), 'Package names are com.experience.*');
  assert(
    apps.EXPERIENCE_APPS.every((a) => existsSync(`public/assets/apps/${a.icon}`)),
    'Every app has its icon in public/assets/apps/',
  );
  assert(
    Object.values(apps.TV_APP_INFO).every((t) => existsSync(`public/assets/apps/${t.icon}`)),
    'Every TV app icon exists',
  );
  assert(
    apps.EXPERIENCE_APPS.every((a) => apps.APP_CATEGORIES.some((c) => c.id === a.category)),
    'Every app belongs to a filter category',
  );
  assert(
    apps.appFileUrl('ExperienceNotes.apk') ===
      'https://github.com/tahmidgaming700/Experience-Ui-Apps/releases/download/experience-ui-1.0.3-apps-android9/ExperienceNotes.apk',
    'APK links are direct release file URLs',
  );
  assert(
    apps.sha256Of({ name: 'x', size: 1, browser_download_url: '', digest: 'sha256:' + 'a'.repeat(64) }) === 'a'.repeat(64),
    'SHA-256 is read from the API digest field',
  );
  assert(apps.sha256Of({ name: 'x', size: 1, browser_download_url: '', digest: null }) === undefined, 'Missing digest gives no SHA-256');
  assert(apps.formatBytes(31222075) === '29.8 MB', 'Zip size is formatted in MB');
  assert(apps.formatBytes(65) === '65 B', 'Files under 1 KB are shown in bytes, not "0 KB"');

  // Live release states (src/lib/githubRelease.ts) and the TV file selector
  const gh = await import('../src/lib/githubRelease');
  const asset = (name: string, url = `https://github.com/o/r/releases/download/t/${name}`) => ({
    name, size: 1234, browser_download_url: url, digest: 'sha256:' + 'b'.repeat(64),
  });
  const appsRelease = { tag_name: apps.APPS_TAG, assets: releaseApks.map((n) => asset(n)) };
  const listOk = gh.releaseListStateFrom(200, [appsRelease]);
  assert(listOk.status === 'ok' && listOk.complete, 'A short releases list is complete');
  assert(gh.releaseFromList(listOk, apps.APPS_TAG).status === 'ok', 'Published apps release is found in the list');
  assert(gh.releaseFromList(listOk, apps.TV_TAG).status === 'missing', 'Unpublished TV release is "missing" (coming soon)');
  assert(gh.releaseListStateFrom(403, { message: 'rate limit' }).status === 'error', 'HTTP 403 (rate limit) gives error');
  assert(gh.releaseListStateFrom(404, null).status === 'error', 'HTTP 404 on the list gives error');
  assert(gh.releaseListStateFrom(200, { assets: [] }).status === 'error', 'A malformed (non-array) response gives error');
  assert(gh.releaseFromList({ status: 'error' }, apps.TV_TAG).status === 'error', 'A failed lookup is error, never "missing"');
  const fullPage = gh.releaseListStateFrom(200, Array.from({ length: 100 }, (_, i) => ({ tag_name: `v${i}`, assets: [] })));
  assert(gh.releaseFromList(fullPage, apps.TV_TAG).status === 'error', 'An absent tag in a full page is not reported as missing');
  const draftList = gh.releaseListStateFrom(200, [{ tag_name: apps.TV_TAG, draft: true, assets: [asset(apps.TV_IMAGE)] }]);
  assert(gh.releaseFromList(draftList, apps.TV_TAG).status === 'missing', 'A draft TV release is treated as not published');
  const badAssets = gh.releaseListStateFrom(200, [
    { tag_name: apps.TV_TAG, assets: [asset('ExperienceTvLauncher.apk', 'javascript:alert(1)'), { name: 'x.apk' }] },
  ]);
  const badTv = gh.releaseFromList(badAssets, apps.TV_TAG);
  assert(badTv.status === 'ok' && badTv.release.assets.length === 0, 'Assets without a GitHub download URL are dropped');

  const tvNoApks = { tag_name: apps.TV_TAG, assets: [asset(apps.TV_IMAGE), asset(apps.TV_FLASHABLE_ZIP), asset('SHA256SUMS')] };
  const tvFiles = apps.selectTvFiles(tvNoApks);
  assert(!!tvFiles?.image && !!tvFiles.zip && !!tvFiles.sums, 'TV image, zip and SHA256SUMS are picked from the release');
  assert(tvFiles?.apks.length === 0, 'A TV release without .apk assets lists no TV APKs');
  assert(apps.selectTvFiles({ tag_name: apps.TV_TAG, assets: [asset('SHA256SUMS')] }) === null, 'A TV release with nothing to download shows no section');
  const tvWithApk = apps.selectTvFiles({ tag_name: apps.TV_TAG, assets: [asset('ExperienceTvLauncher.apk')] });
  assert(tvWithApk?.apks.map((a) => a.name).join() === 'ExperienceTvLauncher.apk', 'TV APKs are listed only when they are release assets');

  // Test 8: ExperienceTWRP recoveries (src/data/experienceRecoveryData.ts)
  console.log('\n[Test Suite 8: Experience recoveries]');
  const rec = await import('../src/data/experienceRecoveryData');
  const jkm = rec.EXPERIENCE_RECOVERIES.find((r) => r.id === 'jkm-lx2')!;
  const tab = rec.EXPERIENCE_RECOVERIES.find((r) => r.id === 'chagalllte')!;
  assert(!!jkm && jkm.tag === 'twrp-jkm-lx2', 'JKM-LX2 recovery reads the twrp-jkm-lx2 release');
  assert(jkm.partition === 'recovery_ramdisk', 'JKM image goes to recovery_ramdisk');
  assert(jkm.flashCommand === 'fastboot flash recovery_ramdisk ExperienceTWRP-jkm-lx2.img', 'JKM flash command is the README command');
  assert(jkm.steps.some((s) => s.command === jkm.flashCommand), 'The flashing guide contains the flash command');
  assert(
    jkm.steps[0].command === 'dd if=/dev/block/bootdevice/by-name/recovery_ramdisk of=/sdcard/recovery_ramdisk-stock.img',
    'Backing up stock recovery_ramdisk is the first step',
  );
  assert(
    jkm.restore.some((s) => s.command === 'fastboot flash recovery_ramdisk recovery_ramdisk-stock.img'),
    'The restore command flashes the stock backup to recovery_ramdisk',
  );
  assert(!!jkm.requirement && /2018/.test(jkm.requirement.text), 'Bootloader warning mentions Huawei stopping unlock codes in 2018');
  assert(jkm.soc === 'Kirin 710' && jkm.models[0] === 'JKM-LX2', 'JKM card shows Kirin 710 and JKM-LX2 first');
  assert(
    rec.recoveryFileUrl(jkm, 'ExperienceTWRP-jkm-lx2.img') ===
      'https://github.com/tahmidgaming700/Experience-Ui-Apps/releases/download/twrp-jkm-lx2/ExperienceTWRP-jkm-lx2.img',
    'Recovery links are direct release file URLs',
  );
  const { getDevicePhoto } = await import('../src/lib/deviceImages');
  assert(getDevicePhoto('jkm') === null, 'JKM has no LineageOS Wiki render: generic outline, no wiki request');

  // A release shaped like the live twrp-jkm-lx2 release (names from the GitHub API).
  const jkmBody =
    '**Unofficial Experience build of TWRP 3.7.0_11 for the Huawei Y9 2019.**\n> **Not tested on a phone.**\n' +
    'Flash: `fastboot flash recovery_ramdisk ExperienceTWRP-jkm-lx2.img`, then Power + Volume Up.';
  const jkmAssets = [
    'ExperienceTWRP-jkm-lx2.img', 'SHA256SUMS', 'ExperienceTWRP-jkm-lx2-README.md', 'ExperienceTWRP-jkm-lx2-SOURCES.md',
    'ExperienceTWRP-jkm-lx2-LICENSES.txt', 'ExperienceTWRP-jkm-lx2-checks.json', 'ExperienceTWRP-jkm-lx2-device-tree.tar.gz',
    'ExperienceTWRP-jkm-lx2-manifest.xml', 'ExperienceTWRP-jkm-lx2.img.old',
  ].map((n) => asset(n));
  const jkmList = gh.releaseListStateFrom(200, [{ tag_name: rec.JKM_TAG, prerelease: true, body: jkmBody, assets: jkmAssets }]);
  const jkmState = gh.releaseFromList(jkmList, rec.JKM_TAG);
  assert(jkmState.status === 'ok' && jkmState.release.prerelease === true, 'The live pre-release flag is kept from the API');
  const files = rec.selectRecoveryFiles(jkm, jkmState.status === 'ok' ? jkmState.release : undefined);
  assert(files.image?.name === 'ExperienceTWRP-jkm-lx2.img', 'The image is picked by its exact name, not a look-alike');
  assert(!!files.sums && !!files.readme && !!files.sources && !!files.licenses, 'SHA256SUMS, README, SOURCES and LICENSES are picked');
  assert(Object.keys(rec.selectRecoveryFiles(jkm)).length === 0, 'No release gives no files');
  // Every file SHA256SUMS lists (all release files but SHA256SUMS itself) must be downloadable from the card,
  // or "sha256sum -c SHA256SUMS" fails for someone who downloads from the site.
  const offered = new Set(rec.RECOVERY_OFFERED_FILE_ROLES.map((r) => files[r]?.name).filter(Boolean));
  const listedInSums = jkmAssets.map((a) => a.name).filter((n) => n !== 'SHA256SUMS' && !n.endsWith('.old'));
  assert(listedInSums.every((n) => offered.has(n)), 'Every file listed in SHA256SUMS (incl. device tree and manifest) is offered for download');
  assert(
    !!jkm.critical && jkm.critical.some((c) => /Format Data only/.test(c) && /stop EMUI from booting/.test(c)) && jkm.critical.some((c) => /IMEI/.test(c)),
    'Format Data only (with the reason) and the IMEI warning are always-visible warnings',
  );
  assert(!jkm.limits.some((l) => /Format Data|IMEI/.test(l)), 'Critical warnings are not duplicated in the collapsible list');
  assert(tab.soc === undefined, 'chagalllte card states nothing its release/README does not (no SoC)');

  const live = rec.recoveryStatus(jkm, jkmState);
  assert(live.live && live.prerelease && live.untested, 'Live status: pre-release and not tested on a phone');
  assert(rec.recoveryBadges(jkm, live).join(' · ') === 'Unofficial · Not tested on a phone · Pre-release', 'Status line reads "Unofficial · Not tested on a phone · Pre-release"');
  assert(live.version === '3.7.0_11', 'TWRP version is read from the release notes');
  assert(live.flashCommandInNotes === true, 'The flash command is found in the release notes');
  assert(live.imageMissing === false, 'The image is present');

  const stable = rec.recoveryStatus(jkm, { status: 'ok', release: { tag_name: rec.JKM_TAG, prerelease: false, body: jkmBody, assets: jkmAssets } });
  assert(!rec.recoveryBadges(jkm, stable).includes('Pre-release'), 'No Pre-release badge once the release is no longer a pre-release');
  assert(rec.recoveryBadges(jkm, stable).includes('Not tested on a phone'), 'Not-tested badge stays while the notes say so');

  const loading = rec.recoveryStatus(jkm, { status: 'loading' });
  assert(!loading.live && loading.prerelease && loading.untested, 'Before the live read, JKM is shown as an untested pre-release');
  assert(loading.flashCommandInNotes === null, 'Before the live read, the release notes are not judged');
  const lookupFailed = rec.recoveryStatus(jkm, { status: 'error' });
  assert(!lookupFailed.missing && lookupFailed.untested, 'A failed lookup keeps the cautious status and is not "missing"');
  const gone = rec.recoveryStatus(jkm, gh.releaseFromList(gh.releaseListStateFrom(200, []), rec.JKM_TAG));
  assert(gone.missing, 'A release absent from a complete list is reported as not published');

  const noBody = rec.recoveryStatus(jkm, { status: 'ok', release: { tag_name: rec.JKM_TAG, prerelease: true, assets: jkmAssets } });
  assert(noBody.untested && noBody.flashCommandInNotes === null, 'Empty release notes never remove the not-tested badge');
  const changed = rec.recoveryStatus(jkm, {
    status: 'ok',
    release: { tag_name: rec.JKM_TAG, prerelease: true, body: 'Not tested on a phone. Flash: fastboot flash boot x.img', assets: jkmAssets },
  });
  assert(changed.flashCommandInNotes === false, 'Changed release notes are detected (command no longer shown)');
  const rebuilding = rec.recoveryStatus(jkm, {
    status: 'ok',
    release: { tag_name: rec.JKM_TAG, prerelease: true, body: jkmBody, assets: [asset('SHA256SUMS')] },
  });
  assert(rebuilding.imageMissing, 'A release without the image (mid-rebuild) is detected');

  assert(rec.twrpVersionFrom('official TWRP 3.7.0_9-0 reskinned') === '3.7.0_9', 'TWRP version parses "3.7.0_9-0"');
  assert(rec.twrpVersionFrom('no version here') === undefined, 'No TWRP version gives undefined');
  assert(tab.untestedPattern.test('**Not covered: booting on the tablet itself**'), 'chagalllte notes "Not covered: booting" count as not tested');
  assert(tab.files.image === 'ExperienceTWRP-chagalllte-3.7.0_9.img' && tab.files.odin === 'ExperienceTWRP-chagalllte.tar.md5', 'chagalllte recovery uses its published .img and Odin .tar.md5');
  assert(rec.recoveryBadges(tab, rec.recoveryStatus(tab, { status: 'loading' })).join() === 'Unofficial reskin,Not boot-tested', 'chagalllte (not a pre-release) shows no Pre-release badge');

  // Command palette: recoveries are found by model, codename, SoC and name; LineageOS devices are unaffected.
  const { searchGlobal } = await import('../src/lib/api');
  for (const q of ['jkm', 'JKM-LX2', 'Huawei Y9', 'kirin 710', 'twrp']) {
    const hits = await searchGlobal(q);
    assert(hits.some((h) => h.targetSection === 'recovery' && h.meta?.recoveryId === 'jkm-lx2'), `Search "${q}" finds ExperienceTWRP for JKM-LX2`);
  }
  assert(!(await searchGlobal('akita')).some((h) => h.targetSection === 'recovery'), 'Search "akita" does not list recoveries');
  assert(rec.recoveriesMatching('   ').length === 0, 'Blank search matches no recovery');

  console.log('\n[Test Suite 9: Support, SEO and Claude assistant]');
  const support = await import('../src/data/support');
  assert(support.SUPPORT_OPTIONS.length === 0, 'No donation option is listed until the owner adds a real one');
  assert(support.usableSupportOptions().length === 0, 'Empty support list shows no donation links');
  assert(
    support.usableSupportOptions([
      { kind: 'kofi', label: 'Ko-fi', url: 'https://ko-fi.com/example' },
      { kind: 'other', label: 'Bad', url: 'javascript:alert(1)' },
      { kind: 'bkash', label: 'bKash', number: '   ' },
      { kind: 'nagad', label: 'Nagad', number: '01700000000' },
    ]).map((o) => o.label).join(',') === 'Ko-fi,Nagad',
    'Only https links and non-empty numbers are shown',
  );
  assert(
    support.SUPPORT_ACTIONS.some((a) => a.url === 'https://github.com/tahmidgaming700/Experience-Ui-Apps'),
    'Support page always offers the GitHub star action',
  );
  assert((await searchGlobal('donate')).some((h) => h.targetSection === 'support'), 'Search "donate" finds the Support page');

  const { readFileSync } = await import('node:fs');
  const html = readFileSync('index.html', 'utf8');
  assert(/<title>DroidROM Web Hub\b/.test(html), 'Page title starts with "DroidROM Web Hub"');
  assert(html.includes('<link rel="canonical" href="https://tahmidgaming700.github.io/lineageos-web-hub/" />'), 'Canonical URL is the GitHub Pages URL');
  const ldMatch = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
  const ld = ldMatch ? JSON.parse(ldMatch[1]) : null;
  assert(
    !!ld && ld['@graph'].some((n: any) => n['@type'] === 'WebSite' && n.name === 'DroidROM Web Hub' && n.alternateName.includes('DroidROM Hub')),
    'JSON-LD WebSite is named "DroidROM Web Hub"',
  );
  assert(/<h1>DroidROM Web Hub<\/h1>/.test(html), 'Static fallback content has the H1 for crawlers');
  assert(existsSync('public/robots.txt') && existsSync('public/sitemap.xml'), 'robots.txt and sitemap.xml exist');

  // Material 3 Expressive design system (src/index.css, docs/material-3-expressive.md).
  const css = readFileSync('src/index.css', 'utf8');
  const roleBlock = (selector: string) => {
    const m = css.match(new RegExp(`(?:^|\\n)${selector.replace('.', '\\.')} \\{([\\s\\S]*?)\\n\\}`));
    return m ? m[1] : '';
  };
  const lightRoles = roleBlock(':root');
  const darkRoles = roleBlock('.dark');
  const M3_ROLES = [
    'primary', 'on-primary', 'primary-container', 'on-primary-container', 'secondary', 'secondary-container',
    'tertiary', 'tertiary-container', 'error', 'error-container', 'surface', 'surface-dim', 'surface-bright',
    'surface-container-lowest', 'surface-container-low', 'surface-container', 'surface-container-high',
    'surface-container-highest', 'on-surface', 'on-surface-variant', 'outline', 'outline-variant',
    'inverse-surface', 'inverse-on-surface', 'inverse-primary', 'scrim', 'shadow',
  ];
  assert(
    M3_ROLES.every((r) => new RegExp(`--md-sys-color-${r}: #[0-9a-f]{6};`).test(lightRoles) && new RegExp(`--md-sys-color-${r}: #[0-9a-f]{6};`).test(darkRoles)),
    'index.css defines every M3 colour role for light and dark',
  );
  assert(/--color-surface-container: var\(--md-sys-color-surface-container\)/.test(css), 'Tailwind colours map to the M3 roles (bg-surface-container, text-on-surface …)');
  assert(/--md-sys-shape-corner-extra-large: 28px/.test(css) && /--md-sys-shape-corner-extra-extra-large: 48px/.test(css), 'index.css has the M3 Expressive corner scale');
  assert(!/backdrop-filter/.test(css) && !/body::before/.test(css), 'No frosted-glass blur or ambient glass background left in index.css');
  assert(/Roboto\+Flex/.test(html) && !/Plus\+Jakarta/.test(html), 'index.html loads Roboto Flex (not Plus Jakarta Sans)');
  const { THEME_SURFACE } = await import('../src/lib/theme');
  assert(
    lightRoles.includes(`--md-sys-color-surface: ${THEME_SURFACE.light};`) && darkRoles.includes(`--md-sys-color-surface: ${THEME_SURFACE.dark};`),
    'theme-color meta uses the M3 surface colours',
  );
  const shellFiles = [
    'src/App.tsx', 'src/components/layout/Header.tsx', 'src/components/layout/NavigationRail.tsx',
    'src/components/layout/BottomNav.tsx', 'src/components/layout/CommandPalette.tsx', 'src/components/layout/Footer.tsx',
    'src/components/layout/ArtworkCredits.tsx', 'src/components/assistant/RomAssistantModal.tsx',
    'src/components/pwa/PWAInstallButton.tsx', 'src/components/pwa/OfflineIndicator.tsx',
  ];
  assert(
    shellFiles.every((f) => !/["'`\s](glass(-[a-z-]+)?|[a-z]+-glass(-[a-z]+)?)["'`\s]/.test(readFileSync(f, 'utf8'))),
    'App shell uses M3 classes only (no glass classes)',
  );
  const pagesP1 = [
    'src/components/dashboard/HomeDashboard.tsx', 'src/components/devices/DeviceExplorer.tsx',
    'src/components/devices/DevicePhoto.tsx', 'src/components/bookmarks/BookmarksView.tsx',
    'src/components/releases/ReleaseTracker.tsx', 'src/components/support/SupportHub.tsx',
    'src/components/brand/OsLogo.tsx',
  ].map((f) => [f, readFileSync(f, 'utf8')] as const);
  assert(
    pagesP1.every(([, src]) => {
      const code = src.replace(/glass design/g, ''); // product copy ("One UI × glass design") is not a class
      return !/["'`\s](glass(-[a-z-]+)?|[a-z]+-glass(-[a-z]+)?)["'`\s]/.test(code) && !/--glass-/.test(code);
    }),
    'Dashboard, devices, saved, releases, support and logo files use M3 classes only (no glass classes or variables)',
  );
  assert(
    pagesP1.every(([f, src]) => f.includes('/brand/') || !/\b(?:text|bg|border|ring)-slate-\d|dark:(?:text|bg|border)-/.test(src)),
    'Converted pages use M3 role colours (no slate palette or dark: colour pairs)',
  );
  const pagesP3 = [
    'src/components/toolbox/DeveloperToolbox.tsx', 'src/components/gsi/GsiCompatibilityLab.tsx',
    'src/components/gsi/GsiDiscoveryCenter.tsx', 'src/components/archive/HistoricalArchiveExplorer.tsx',
    'src/components/guides/InstallationGuides.tsx', 'src/components/recovery/HarmonyRecoveryCenter.tsx',
    'src/components/recovery/ExperienceRecoveries.tsx',
  ].map((f) => [f, readFileSync(f, 'utf8')] as const);
  assert(
    pagesP3.every(([, src]) =>
      !/["'`\s](glass(-[a-z-]+)?|[a-z]+-glass(-[a-z]+)?)["'`\s]/.test(src) && !/--glass-/.test(src) &&
      !/\b(?:text|bg|border|ring|from|to)-(?:slate|teal|emerald|amber|rose|cyan)-\d|dark:(?:text|bg|border)-|bg-white|text-white/.test(src)),
    'Toolbox, GSI, archive, guides and recovery pages use M3 classes and role colours only',
  );
  assert(!/liquid[\s_-]*glass/i.test(css + html), 'No third-party design-language names in the design system');

  // Glass aliases removed; every page (OS showcases, downloads, apps and the native-apps card included) is M3 only.
  assert(!/TEMPORARY ALIASES/.test(css) && !/\.glass\b|--glass-|@keyframes glass-/.test(css), 'The temporary glass alias block is gone from index.css');
  const pagesP2 = [
    'src/components/downloads/RomDownloadCenter.tsx', 'src/components/roms/DotOsExplorer.tsx',
    'src/components/roms/PixelUiExplorer.tsx', 'src/components/roms/ExperienceUiExplorer.tsx',
    'src/components/apps/ExperienceAppsCenter.tsx', 'src/components/apps/NativeAppsCard.tsx',
  ].map((f) => [f, readFileSync(f, 'utf8')] as const);
  assert(
    pagesP2.every(([, src]) => {
      const code = src.replace(/glass[ -]design|glass-clear|wallpaper-glass/g, ''); // product copy and an asset name
      return !/["'`\s](glass(-[a-z-]+)?|[a-z]+-glass(-[a-z]+)?)["'`\s]/.test(code) && !/--glass-/.test(code) &&
        !/\b(?:text|bg|border|ring|from|to)-(?:slate|neutral|teal|emerald|amber|rose|cyan)-\d|dark:(?:text|bg|border)-|text-\[1[01]px\]/.test(code);
    }),
    'Downloads, OS showcase, apps and native-apps pages use M3 classes and role colours only',
  );
  // Light containers are calm (tone ~90), dark containers dark (tone ~30): no neon notice banners.
  const hexLum = (hex: string) => {
    const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const roleHex = (block: string, name: string) => (block.match(new RegExp(`--md-(?:sys|ext)-color-${name}: (#[0-9a-f]{6});`)) || [])[1] || '#000000';
  const containers = ['primary-container', 'tertiary-container', 'error-container', 'success-container', 'warning-container', 'info-container', 'rose-container'];
  assert(containers.every((c) => hexLum(roleHex(lightRoles, c)) > 0.6), 'Light-theme container roles are light tones (not saturated mid-tones)');
  assert(containers.every((c) => hexLum(roleHex(darkRoles, c)) < 0.08), 'Dark-theme container roles are dark tones (no light lavender slabs on the dark surface)');
  const contrast = (a: string, b: string) => { const [x, y] = [hexLum(a), hexLum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
  assert(
    containers.every((c) => contrast(roleHex(lightRoles, `on-${c}`), roleHex(lightRoles, c)) >= 4.5 && contrast(roleHex(darkRoles, `on-${c}`), roleHex(darkRoles, c)) >= 4.5),
    'Every on-container colour keeps at least 4.5:1 on its container in both themes',
  );
  assert(/@media \(pointer: coarse\)[\s\S]*?width: max\(100%, 48px\)/.test(css), 'Touch screens get 48px hit areas on buttons, icon buttons and chips');
  assert(/\.m3-field-search \{[\s\S]*?box-shadow: inset 0 0 0 1px var\(--md-sys-color-outline\)/.test(css), 'Search fields have a visible outline (WCAG 1.4.11)');

  // Phones reach every section: the bar has a "More" sheet built from the same list as the rail.
  const nav = await import('../src/components/layout/NavigationRail');
  const navIds = nav.navItems(0).map((i) => i.id);
  assert(['releases', 'archive', 'support', 'bookmarks', 'recovery', 'apps'].every((id) => navIds.includes(id as any)), 'Navigation list covers Release Tracker, Archives, Support and every other section');
  const bottomNavSrc = readFileSync('src/components/layout/BottomNav.tsx', 'utf8');
  assert(/navItems\(/.test(bottomNavSrc) && /More/.test(bottomNavSrc) && /md:hidden/.test(bottomNavSrc) && !/osIcon\(/.test(bottomNavSrc), 'Navigation bar has a More sheet, hides from md (rail takes over) and uses monochrome icons');
  assert(/hidden md:flex/.test(readFileSync('src/components/layout/NavigationRail.tsx', 'utf8')), 'Navigation rail shows from the medium (md) window class');
  const footerSrc = readFileSync('src/components/layout/Footer.tsx', 'utf8');
  assert(/onNavigate\('releases'\)/.test(footerSrc) && /onNavigate\('archive'\)/.test(footerSrc), 'Footer links Release Tracker and Historical Archives');
  const paletteHits = async (q: string) => (await searchGlobal(q)).map((r) => r.targetSection);
  assert((await paletteHits('release tracker')).includes('releases') && (await paletteHits('archive')).includes('archive'), 'Command palette finds Release Tracker and Historical Archives');

  // Modal dialogs: Esc, focus in, Tab trap, focus back (src/lib/useModalDialog.ts).
  const modalUsers = ['src/components/assistant/RomAssistantModal.tsx', 'src/components/bookmarks/BookmarksView.tsx', 'src/components/pwa/PWAInstallButton.tsx', 'src/components/layout/BottomNav.tsx'];
  assert(modalUsers.every((f) => /useModalDialog\(/.test(readFileSync(f, 'utf8'))), 'Custom modal dialogs use useModalDialog (Esc, focus trap, focus return)');
  const hookSrc = readFileSync('src/lib/useModalDialog.ts', 'utf8');
  assert(/'Escape'/.test(hookSrc) && /'Tab'/.test(hookSrc) && /opener\.focus/.test(hookSrc), 'useModalDialog handles Escape, Tab and returns focus');

  // Release-note Markdown is shown as plain text; repeated project names are not doubled.
  const { markdownToPlainText } = await import('../src/lib/text');
  const md = markdownToPlainText('### Changelog\n- Fixed **boot** on [ci-20230830](https://example.org/x)\n```\nfastboot flash\n```');
  assert(md === 'Changelog\n• Fixed boot on ci-20230830\nfastboot flash', 'Release notes: Markdown headings, bold, links and fences become plain text');
  const apiSrc = readFileSync('src/lib/api.ts', 'utf8');
  assert(/startsWith\(label\.trim\(\)\.toLowerCase\(\)\)/.test(apiSrc) && !/lineage_version: [^\n]*'See upstream release notes'/.test(apiSrc), 'Release titles are not prefixed twice ("Magisk Magisk") and no placeholder version tag');

  // Native apps: card on the site (hidden inside the apps), release lookup, http links upgraded.
  const nativeApps = await import('../src/lib/nativeApps');
  const relJson = [
    { tag_name: 'experience-ui-2.0', draft: false, assets: [{ name: 'x.zip', browser_download_url: 'https://github.com/tahmidgaming700/lineageos-web-hub/releases/download/experience-ui-2.0/x.zip' }] },
    { tag_name: 'droidrom-hub-apps-1.1.0', draft: true, assets: [{ name: 'a', browser_download_url: 'https://github.com/tahmidgaming700/lineageos-web-hub/releases/download/droidrom-hub-apps-1.1.0/a' }] },
    { tag_name: 'droidrom-hub-apps-1.0.0', draft: false, assets: [
      { name: 'DroidROM-Web-Hub-1.0.0-android-universal.apk', browser_download_url: 'https://github.com/tahmidgaming700/lineageos-web-hub/releases/download/droidrom-hub-apps-1.0.0/DroidROM-Web-Hub-1.0.0-android-universal.apk' },
      { name: 'evil.exe', browser_download_url: 'https://evil.example/evil.exe' },
    ] },
  ];
  const found = nativeApps.nativeAppsStateFrom(relJson);
  assert(
    found.status === 'ready' && found.release.version === '1.0.0' && found.release.url.endsWith('/releases/tag/droidrom-hub-apps-1.0.0') &&
      Object.keys(found.release.assets).join() === 'DroidROM-Web-Hub-1.0.0-android-universal.apk',
    'Native apps card picks the newest published app release and only direct GitHub download links',
  );
  assert(nativeApps.nativeAppsStateFrom([relJson[0], relJson[1]]).status === 'none' && nativeApps.nativeAppsStateFrom({ message: 'rate limited' }).status === 'error', 'Native apps card handles "no release yet" and API errors');
  assert(nativeApps.NATIVE_APPS_RELEASES_URL === 'https://github.com/tahmidgaming700/lineageos-web-hub/releases', 'Without a release the card links to the releases page');
  const cardSrc = readFileSync('src/components/apps/NativeAppsCard.tsx', 'utf8');
  assert(/if \(inApp\) return null/.test(cardSrc) && /<NativeAppsCard/.test(readFileSync('src/components/dashboard/HomeDashboard.tsx', 'utf8')), 'Native apps card is on the dashboard and hidden inside the native apps');
  const platform = await import('../src/lib/externalUrl');
  assert(
    platform.externalUrlForApp('http://example.org/a', 'https://tauri.localhost/') === 'https://example.org/a' &&
      platform.externalUrlForApp('https://github.com/x', 'https://tauri.localhost/') === 'https://github.com/x' &&
      platform.externalUrlForApp('file:///etc/passwd', 'https://tauri.localhost/') === null,
    'Native app upgrades http links to https and refuses other schemes',
  );
  const pkgJson = JSON.parse(readFileSync('package.json', 'utf8'));
  const cargoLock = readFileSync('src-tauri/Cargo.lock', 'utf8');
  const lockedMinor = (crate: string) => ((cargoLock.match(new RegExp(`name = "${crate}"\\nversion = "(\\d+\\.\\d+)\\.`)) || [])[1]);
  assert(
    /^~/.test(pkgJson.dependencies['@tauri-apps/api']) && /^~/.test(pkgJson.dependencies['@tauri-apps/plugin-opener']) && /^~/.test(pkgJson.devDependencies['@tauri-apps/cli']) &&
      pkgJson.dependencies['@tauri-apps/plugin-opener'].slice(1).startsWith(lockedMinor('tauri-plugin-opener') + '.') &&
      pkgJson.devDependencies['@tauri-apps/cli'].slice(1).startsWith(lockedMinor('tauri') + '.'),
    'Tauri npm packages are pinned to the minor versions in src-tauri/Cargo.lock',
  );

  // ROM assistant: offline helper from the site's own data, or a self-hosted server.
  const assistant = await import('../src/lib/assistant');
  const knowledge = await import('../src/lib/assistantKnowledge');
  assert(assistant.assistantSource('') === 'offline' && assistant.assistantSource('/api/assistant') === 'server', 'Assistant uses the server only when VITE_ASSISTANT_URL is set');
  assert(assistant.ASSISTANT_URL === '' && assistant.ASSISTANT_PROVIDER_LABEL === 'Built-in helper (offline)', 'Assistant defaults to the built-in offline helper');
  const gsiAnswer = knowledge.answerOffline('how do I flash a GSI');
  assert(gsiAnswer.topics[0] === 'gsi-flash' && /fastboot reboot fastboot/.test(gsiAnswer.text), 'Offline helper: "how do I flash a GSI" gives the fastbootd steps');
  assert(gsiAnswer.links.some((l) => l.section === 'guides') && gsiAnswer.links.some((l) => l.section === 'gsi'), 'Offline helper: GSI answer links to the guides and GSI downloads');
  assert(knowledge.answerOffline('What does arm64_bgN mean?').topics[0] === 'gsi-variant', 'Offline helper: explains GSI variant names');
  assert(knowledge.answerOffline('how to unlok the bootlaoder').topics[0] === 'unlock', 'Offline helper: tolerates typos');
  assert(knowledge.answerOffline('why verify SHA-256 before flashing?').topics[0] === 'checksum', 'Offline helper: checksum question');
  const poco = knowledge.answerOffline('Is there a ROM for alioth?');
  assert(poco.links.some((l) => l.section === 'downloads' && l.meta?.codename === 'alioth'), 'Offline helper: links a named device to its downloads');
  assert(!knowledge.answerOffline('pixel 8a lineage').text.includes('(codename shiba)'), 'Offline helper: "Pixel 8a" does not match "Pixel 8"');
  const unknown = knowledge.answerOffline('what is the weather today');
  assert(unknown.topics.length === 0 && /could not match/.test(unknown.text), 'Offline helper: says so when nothing matches');
  const offlineReply = await assistant.askAssistant('how do I flash a GSI', { url: '' });
  assert(offlineReply.source === 'offline' && offlineReply.text === gsiAnswer.text, 'Assistant answers offline without a server URL');
  const calls: any[] = [];
  const okFetch = (async (url: string, init: any) => {
    calls.push({ url, body: JSON.parse(init.body) });
    return { ok: true, json: async () => ({ reply: 'Claude says hi' }) };
  }) as unknown as typeof fetch;
  const serverReply = await assistant.askAssistant('how do I flash a GSI', { url: '/api/assistant', deviceCodename: 'akita', fetchImpl: okFetch });
  assert(serverReply.source === 'server' && serverReply.text === 'Claude says hi', 'Assistant shows the self-hosted server reply');
  assert(calls[0]?.url === '/api/assistant' && calls[0].body.prompt === 'how do I flash a GSI' && /akita/.test(calls[0].body.context), 'Assistant posts { prompt, context } like server/routes/assistant.ts expects');
  const failFetch = (async () => { throw new Error('offline'); }) as unknown as typeof fetch;
  const fallback = await assistant.askAssistant('how do I flash a GSI', { url: '/api/assistant', fetchImpl: failFetch });
  assert(fallback.source === 'offline' && /could not be reached/.test(fallback.text) && /fastbootd/.test(fallback.text), 'Assistant falls back to the offline helper when the server fails');
  const limitedFetch = (async () => ({ ok: false, json: async () => ({ error: 'Too many questions' }) })) as unknown as typeof fetch;
  assert(/^Too many questions/.test((await assistant.askAssistant('gsi', { url: '/x', fetchImpl: limitedFetch })).text), 'Assistant shows the server error before the offline answer');

  // Saved & Notes: local storage with Export / Import.
  const prefsLib = await import('../src/lib/preferences');
  assert(prefsLib.PREFS_KEY === 'lineage_web_hub_user_prefs', 'Preferences keep the existing storage key, so saved data survives');
  const store = new Map<string, string>();
  (globalThis as any).window = { localStorage: { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => void store.set(k, v) } };
  assert(prefsLib.loadPreferences().savedDevices.length === prefsLib.DEFAULT_PREFERENCES.savedDevices.length, 'Preferences: defaults when nothing is saved');
  store.set(prefsLib.PREFS_KEY, JSON.stringify({ theme: 'dark', savedDevices: ['vayu'], bookmarkedBuilds: [], personalNotes: { vayu: 'needs firmware' } }));
  const loaded = prefsLib.loadPreferences();
  assert(loaded.theme === 'dark' && loaded.savedDevices[0] === 'vayu' && loaded.personalNotes.vayu === 'needs firmware', 'Preferences: data saved by the earlier site loads unchanged');
  store.set(prefsLib.PREFS_KEY, '{broken');
  assert(prefsLib.loadPreferences().theme === 'system', 'Preferences: broken storage falls back to defaults');
  (globalThis as any).window = { localStorage: { getItem: () => { throw new Error('blocked'); }, setItem: () => { throw new Error('blocked'); } } };
  assert(prefsLib.loadPreferences().theme === 'system' && prefsLib.savePreferences(loaded) === false, 'Preferences: blocked storage does not throw');
  delete (globalThis as any).window;
  const exported = prefsLib.exportPreferences(loaded, new Date('2026-12-18T00:00:00Z'));
  const reimported = prefsLib.parseImport(exported);
  assert(reimported.ok && JSON.stringify(reimported.prefs) === JSON.stringify(loaded), 'Export then Import gives the same data');
  assert(prefsLib.exportFileName(new Date('2026-12-18T00:00:00Z')) === 'droidrom-saved-2026-12-18.json', 'Export file name has the date');
  const legacy = prefsLib.parseImport(JSON.stringify({ theme: 'light', savedDevices: ['akita'], bookmarkedBuilds: [], personalNotes: {} }));
  assert(legacy.ok && legacy.prefs.savedDevices[0] === 'akita', 'Import accepts the older backup file (bare preferences object)');
  assert(!prefsLib.parseImport('not json').ok && !prefsLib.parseImport('{"foo":1}').ok && !prefsLib.parseImport('{"kind":"other","data":{}}').ok, 'Import rejects invalid and unrelated files');
  const unsafe = prefsLib.parseImport(JSON.stringify({ savedDevices: ['a', 'a', 7], bookmarkedBuilds: [{ filename: 'x.zip', url: 'javascript:alert(1)' }, { url: 'https://a' }], personalNotes: { a: 5, b: 'ok' } }));
  assert(
    unsafe.ok && unsafe.prefs.savedDevices.length === 1 && unsafe.prefs.bookmarkedBuilds.length === 1 && unsafe.prefs.bookmarkedBuilds[0].url === '' && Object.keys(unsafe.prefs.personalNotes).join() === 'b',
    'Import drops duplicates, bad entries and non-web links',
  );
  const merged = prefsLib.mergePreferences(
    { theme: 'dark', savedDevices: ['a'], bookmarkedBuilds: [{ codename: 'a', filename: 'one.zip', version: '', date: '', url: '' }], personalNotes: { a: 'mine' } },
    { theme: 'light', savedDevices: ['a', 'b'], bookmarkedBuilds: [{ codename: 'a', filename: 'one.zip', version: '', date: '', url: '' }, { codename: 'b', filename: 'two.zip', version: '', date: '', url: '' }], personalNotes: { a: 'theirs', b: 'new' } },
  );
  assert(
    merged.theme === 'dark' && merged.savedDevices.join() === 'a,b' && merged.bookmarkedBuilds.length === 2 && merged.personalNotes.a === 'mine' && merged.personalNotes.b === 'new',
    'Merge keeps this device\'s data and adds what is new',
  );
  const html2 = readFileSync('index.html', 'utf8');
  assert(!/<script[^>]*\ssrc=["']https?:/i.test(html2), 'index.html loads no third-party scripts (no outside sign-in or AI service)');

  const asst = await import('../server/routes/assistant');
  assert(asst.supportsFallbacks('claude-opus-5-5') && !asst.supportsFallbacks('claude-haiku-4-5'), 'Server assistant sends fallbacks only to models that accept them');
  assert(!asst.supportsEffort('claude-haiku-4-5') && asst.supportsEffort('claude-opus-5-5'), 'Server assistant sends effort only to models that accept it');
  const t0 = 1_000_000;
  const limited = Array.from({ length: asst.RATE_LIMIT + 1 }, (_, i) => asst.isRateLimited('test-ip', t0 + i));
  assert(limited.slice(0, asst.RATE_LIMIT).every((v) => !v) && limited[asst.RATE_LIMIT], 'Server assistant rate-limits after RATE_LIMIT requests per IP');
  assert(!asst.isRateLimited('test-ip', t0 + asst.RATE_WINDOW_MS + asst.RATE_LIMIT), 'Server assistant rate limit resets after the window');

  // Without a working Claude connection the route answers with an error (not a stock reply), so the
  // site falls back to its offline answer instead of labelling a non-answer as Claude's.
  {
    const express = (await import('express')).default;
    const app = express();
    app.use(express.json());
    app.use('/api/assistant', asst.assistantRouter);
    const server = await new Promise<import('http').Server>((resolve) => {
      const srv = app.listen(0, '127.0.0.1', () => resolve(srv));
    });
    const port = (server.address() as import('net').AddressInfo).port;
    const ask = async () => {
      const r = await fetch(`http://127.0.0.1:${port}/api/assistant`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: 'how do I flash a GSI' }),
      });
      return { status: r.status, body: (await r.json()) as { reply?: string; error?: string } };
    };
    const savedKey = process.env.ANTHROPIC_API_KEY;
    const savedBase = process.env.ANTHROPIC_BASE_URL;
    try {
      delete process.env.ANTHROPIC_API_KEY;
      const noKey = await ask();
      assert(noKey.status === 503 && !!noKey.body.error && !noKey.body.reply, 'Server assistant without an API key answers 503 { error }, not a stock reply');
      // A dummy key and an unreachable API address: the Claude call fails.
      process.env.ANTHROPIC_API_KEY = 'test-dummy-key';
      process.env.ANTHROPIC_BASE_URL = 'http://127.0.0.1:9';
      const down = await ask();
      assert(down.status === 502 && !!down.body.error && !down.body.reply, 'Server assistant answers 502 { error } when Claude cannot be reached');
    } finally {
      if (savedKey === undefined) delete process.env.ANTHROPIC_API_KEY;
      else process.env.ANTHROPIC_API_KEY = savedKey;
      if (savedBase === undefined) delete process.env.ANTHROPIC_BASE_URL;
      else process.env.ANTHROPIC_BASE_URL = savedBase;
      server.close();
    }
    const notConfiguredFetch = (async () =>
      new Response(JSON.stringify({ error: 'The assistant is not configured on this server.' }), { status: 503 })) as unknown as typeof fetch;
    const nc = await assistant.askAssistant('how do I flash a GSI', { url: '/api/assistant', fetchImpl: notConfiguredFetch });
    assert(nc.source === 'offline' && /^The assistant is not configured/.test(nc.text) && /fastboot/i.test(nc.text), 'Site shows the offline answer (with the note) when the server has no Claude key');
  }

  const devStatus = JSON.parse(readFileSync('public/dev-status.json', 'utf8'));
  const flasherStep = devStatus.steps.find((s: any) => s.id === 'flasher');
  assert(!flasherStep || flasherStep.status === 'pending', 'Progress page does not claim the unbuilt flasher is in progress');

  await (await import('../src/components/next/preview.test')).runNextPreviewTests(assert);

  await (await import('./recovery-guide.test')).runRecoveryGuideTests(assert);

  await (await import('./desktop-os.test')).runDesktopOsTests(assert);

  await (await import('./altura.test')).runAlturaTests(assert);

  const pkg = JSON.parse(readFileSync('package.json', 'utf8'));
  assert(!!pkg.dependencies['@anthropic-ai/sdk'] && !pkg.dependencies['@google/genai'], 'Server assistant uses the Anthropic SDK, not Gemini');

  console.log(`\n========================================`);
  console.log(`Total tests executed: ${passed + failed}`);
  console.log(`Passed: ${passed}`);
  console.log(`Failed: ${failed}`);
  console.log(`========================================\n`);

  if (failed > 0) {
    process.exit(1);
  }
}

runTests().catch((err) => {
  console.error('Test execution error:', err);
  process.exit(1);
});
