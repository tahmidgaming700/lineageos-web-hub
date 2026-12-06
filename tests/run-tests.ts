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
      'https://github.com/tahmidgaming700/Experience-Ui-Apps/releases/download/experience-ui-1.0.1-apps-android9/ExperienceNotes.apk',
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
