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

  const { extractReplyText, CLAUDE_MODELS } = await import('../src/lib/puter');
  assert(CLAUDE_MODELS.every((m) => m.includes('claude')), 'Puter assistant only uses Claude models');
  assert(extractReplyText('hi') === 'hi', 'Puter reply: plain string');
  assert(extractReplyText({ message: { content: 'hi' } }) === 'hi', 'Puter reply: normalized string content');
  assert(extractReplyText({ message: { content: [{ type: 'text', text: 'hi' }] } }) === 'hi', 'Puter reply: Anthropic content blocks');
  assert(extractReplyText({ choices: [{ message: { content: 'hi' } }] }) === 'hi', 'Puter reply: OpenAI-style choices');
  assert(extractReplyText({}) === '', 'Puter reply: empty object gives no text');
  const { isModelUnavailableError } = await import('../src/lib/puter');
  assert(new Set(CLAUDE_MODELS).size === CLAUDE_MODELS.length && !CLAUDE_MODELS.some((m) => m.startsWith('anthropic/')), 'Puter model list has no aliases of the same model');
  assert(isModelUnavailableError({ error: { code: 'model_not_found', message: 'Model not found' } }), 'Puter: unknown model moves to the next model');
  assert(isModelUnavailableError(new Error('The model claude-x is not available')), 'Puter: unavailable model moves to the next model');
  assert(!isModelUnavailableError(new Error('User cancelled sign in')), 'Puter: cancelled sign-in stops the loop');
  assert(!isModelUnavailableError({ error: { code: 'insufficient_funds', message: 'Usage limit reached' } }), 'Puter: usage limit stops the loop');
  assert(!isModelUnavailableError(undefined), 'Puter: empty error stops the loop');

  const asst = await import('../server/routes/assistant');
  assert(asst.supportsFallbacks('claude-opus-5-5') && !asst.supportsFallbacks('claude-haiku-4-5'), 'Server assistant sends fallbacks only to models that accept them');
  assert(!asst.supportsEffort('claude-haiku-4-5') && asst.supportsEffort('claude-opus-5-5'), 'Server assistant sends effort only to models that accept it');
  const t0 = 1_000_000;
  const limited = Array.from({ length: asst.RATE_LIMIT + 1 }, (_, i) => asst.isRateLimited('test-ip', t0 + i));
  assert(limited.slice(0, asst.RATE_LIMIT).every((v) => !v) && limited[asst.RATE_LIMIT], 'Server assistant rate-limits after RATE_LIMIT requests per IP');
  assert(!asst.isRateLimited('test-ip', t0 + asst.RATE_WINDOW_MS + asst.RATE_LIMIT), 'Server assistant rate limit resets after the window');

  const devStatus = JSON.parse(readFileSync('public/dev-status.json', 'utf8'));
  const flasherStep = devStatus.steps.find((s: any) => s.id === 'flasher');
  assert(!flasherStep || flasherStep.status === 'pending', 'Progress page does not claim the unbuilt flasher is in progress');

  await (await import('../src/components/next/preview.test')).runNextPreviewTests(assert);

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
