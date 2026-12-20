/**
 * Internet Recovery guide (public/recovery/): the guide.json contract shared with the recovery,
 * the generated pages, and the links from the site. Called from tests/run-tests.ts.
 */
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import {
  GUIDE_BASE,
  GUIDE_DIR,
  GUIDE_FILE,
  GUIDE_MAX_BYTES,
  diffPages,
  renderPages,
  renderText,
  validateGuide,
} from '../scripts/recovery-guide';
import { RECOVERY_GUIDE_URL, recoveryGuideHref } from '../src/lib/recoveryGuide';

type Assert = (condition: boolean, message: string) => void;

/** Same words the recovery's own branding check refuses (scripts/inetrec/pack_inetrec.py BRANDING_DENY), split so they are not in this file as words. */
const DENIED = [
  'mac' + 'OS', 'Mac' + ' OS', 'Mac' + 'OS', 'OS' + ' X', 'App' + 'le', 'Saf' + 'ari', 'Time' + ' Machine', 'Disk' + ' Utility',
  'Fin' + 'der', 'SF' + ' Pro', 'San' + ' Francisco', 'Goo' + 'gle', 'Chr' + 'ome', 'Chrom' + 'ium', 'You' + 'Tube', 'Robo' + 'to',
];
const deniedIn = (text: string) =>
  DENIED.filter((w) => new RegExp(`(?<![A-Za-z0-9])${w.replace(/ /g, '\\s+')}(?![A-Za-z0-9])`).test(text))
    .concat(/mac\s*os/i.test(text) ? ['mac' + 'os (any case)'] : []);

const throws = (raw: string, pattern: RegExp): boolean => {
  try {
    validateGuide(raw);
    return false;
  } catch (err) {
    return pattern.test((err as Error).message);
  }
};

export async function runRecoveryGuideTests(assert: Assert): Promise<void> {
  console.log('\n[Test Suite: Internet Recovery guide]');
  const raw = readFileSync(GUIDE_FILE, 'utf8');
  let guide: ReturnType<typeof validateGuide> | null = null;
  try {
    guide = validateGuide(raw);
  } catch (err) {
    console.error((err as Error).message);
  }
  assert(!!guide, 'public/recovery/guide.json follows the contract (format 1, ids, lengths, ASCII, web links)');
  if (!guide) return;

  // Contract details.
  assert(Buffer.byteLength(raw) <= GUIDE_MAX_BYTES && GUIDE_MAX_BYTES === 96 * 1024, 'guide.json is at most 96 KiB');
  assert(/^[\x20-\x7e\n]*$/.test(raw), 'guide.json is plain printable ASCII');
  const strings: string[] = [guide.title, guide.updated, guide.web];
  for (const t of guide.topics) strings.push(t.id, t.title, t.summary, t.web);
  assert(strings.every((s) => /^[\x20-\x7e]+$/.test(s)), 'Every string but text is printable ASCII without line breaks');
  assert(guide.topics.every((t) => /^[\x20-\x7e\n]+$/.test(t.text) && t.text.length <= 6000), 'Every text is printable ASCII plus line breaks, at most 6000 characters');
  assert(guide.format === 1 && guide.web === GUIDE_BASE && GUIDE_BASE === RECOVERY_GUIDE_URL, 'format is 1 and web is the published guide URL');
  assert(guide.topics.length >= 1 && guide.topics.length <= 24, 'Between 1 and 24 topics');
  assert(new Set(guide.topics.map((t) => t.id)).size === guide.topics.length, 'Topic ids are unique');
  assert(guide.topics.every((t) => t.web === `${GUIDE_BASE}${t.id}.html`), 'Every topic links its own page');

  const base = JSON.parse(raw);
  const mutate = (f: (g: any) => void) => {
    const g = JSON.parse(JSON.stringify(base));
    f(g);
    return JSON.stringify(g, null, 2);
  };
  assert(throws(mutate((g) => { g.format = 2; }), /format must be 1/), 'Validator refuses format 2');
  assert(throws(mutate((g) => { g.topics[0].id = 'Bad_ID'; }), /id must match/), 'Validator refuses a bad id');
  assert(throws(mutate((g) => { g.topics[1].id = g.topics[0].id; g.topics[1].web = g.topics[0].web; }), /used twice/), 'Validator refuses a repeated id');
  assert(throws(mutate((g) => { g.topics[0].title = 'x'.repeat(49); }), /at most 48/), 'Validator refuses a title over 48 characters');
  assert(throws(mutate((g) => { g.topics[0].summary = 'x'.repeat(81); }), /at most 80/), 'Validator refuses a summary over 80 characters');
  assert(throws(mutate((g) => { g.topics[0].text = 'x'.repeat(6001); }), /at most 6000/), 'Validator refuses a text over 6000 characters');
  assert(throws(mutate((g) => { g.topics[0].title = 'Caf\u00e9'; }), /printable ASCII/), 'Validator refuses a non-ASCII character');
  assert(throws(mutate((g) => { g.topics[0].summary = 'two\nlines'; }), /printable ASCII/), 'Validator refuses a line break outside text');
  assert(throws(mutate((g) => { g.topics[0].text = 'a\tb'; }), /printable ASCII/), 'Validator refuses a tab in text');
  assert(throws(mutate((g) => { g.topics[0].web = 'https://example.org/'; }), /web must be/), 'Validator refuses a topic link outside the guide');
  assert(throws(mutate((g) => { g.web = 'https://example.org/'; }), /web must be/), 'Validator refuses another guide URL');
  assert(throws(mutate((g) => { g.updated = '2026-02-30'; }), /real date/), 'Validator refuses an impossible date');
  assert(throws(mutate((g) => { g.topics = Array.from({ length: 25 }, (_, i) => ({ ...g.topics[0], id: `t${i}`, web: `${GUIDE_BASE}t${i}.html` })); }), /1 to 24/), 'Validator refuses 25 topics');
  assert(throws(mutate((g) => { g.topics = []; }), /1 to 24/), 'Validator refuses an empty topic list');
  assert(throws(mutate((g) => { g.extra = 1; }), /unknown key/), 'Validator refuses unknown keys in this file');
  assert(throws(mutate((g) => { g.topics[0].text = 'a\n\n\nb'; }), /blank line/), 'Validator refuses double blank lines in text');
  assert(throws(raw.replace(/\s*$/, ' '.repeat(GUIDE_MAX_BYTES)), /at most/), 'Validator refuses a file over 96 KiB');
  assert(!throws(mutate((g) => { g.topics[0].web = `${GUIDE_BASE}#${g.topics[0].id}`; }), /./), 'Validator accepts a #id topic link');
  assert(throws(mutate((g) => { g.topics[0].text = '100% sure'; }), /"%"/) && throws(mutate((g) => { g.topics[0].title = '50%'; }), /"%"/), 'Validator refuses "%" (the recovery shows it as " percent")');
  assert(throws(mutate((g) => { g.topics[0].text = 'a {@b} c'; }), /"\{@"/), 'Validator refuses "{@" (the recovery shows it as "{ @")');

  // Content rules: honest, simple, and only the allowed names.
  const all = guide.topics.map((t) => `${t.title}\n${t.summary}\n${t.text}`).join('\n');
  const topic = (id: string) => guide!.topics.find((t) => t.id === id);
  const required = [
    'about', 'safety', 'flash', 'back-to-stock', 'open', 'home', 'wifi', 'wifi-problems', 'usb-network', 'reinstall',
    'download-checks', 'backup', 'disk-tools', 'repair', 'terminal', 'classic-twrp', 'browser', 'videos', 'troubleshooting', 'faq',
  ];
  assert(required.every((id) => !!topic(id)), 'Guide covers safety, flashing, stock, opening, network, reinstall, backup, disk, repair, terminal, TWRP, browser, videos, logs and FAQ');
  assert(/Unofficial/.test(topic('about')!.text) && /Not tested on a phone/.test(topic('about')!.text), 'Guide says it is unofficial and not tested on a phone');
  assert(/Sound is not available/.test(all) && /Video sites do not play/.test(all) && /no JavaScript/.test(all), 'Guide says: no sound, video sites do not play, no JavaScript');
  // Every "tested on a phone" is "not tested on a phone" or the FAQ question "Was it tested on a phone?".
  const testedClaims = [...all.matchAll(/(\S+)\s+(?:tested|tried|verified) on (?:a|the|this|my|your) (?:phone|device)(\?)?/gi)]
    .filter((m) => !/^not$/i.test(m[1]) && !(m[1] === 'it' && m[2] === '?'));
  assert(testedClaims.length === 0, `Guide never claims it was tested on a phone (${testedClaims.map((m) => m[0]).join('; ') || 'none'})`);
  assert(deniedIn(all).length === 0, `Guide names no other vendors' products (${deniedIn(all).join(', ') || 'none'})`);
  assert((all.match(/Huawei/g) || []).length === (all.match(/Huawei Y9 2019/g) || []).length, 'Huawei is named only as the device name');
  assert(!/\bKirin\b/.test(all.replace(/kirin710/g, '')), 'Kirin is named only as the chip name kirin710');
  const reinstall = topic('reinstall')!.text;
  assert(/8 GiB/.test(reinstall) && /22,573,744,128 bytes/.test(reinstall) && /kirin710/.test(reinstall) && /InternetRecovery\//.test(reinstall), 'Reinstall topic: 8 GiB limit, repartitioned size note and microSD folder');
  assert(/wpa_supplicant did not start/.test(topic('wifi-problems')!.text) && /USB network/.test(topic('wifi-problems')!.text), 'Wi-Fi topic explains "wpa_supplicant did not start" and the USB fallback');
  assert(/InternetRecovery\/media/.test(topic('videos')!.text) && /https:\/\//.test(topic('videos')!.text), 'Videos topic: microSD media folder and direct https links');
  assert(/fastboot flash erecovery_ramdisk InternetRecovery-jkm-lx2\.img/.test(topic('flash')!.text), 'Flash topic has the exact erecovery_ramdisk command');
  assert(/fastboot flash erecovery_ramdisk erecovery_ramdisk-backup\.img/.test(topic('back-to-stock')!.text), 'Stock topic has the restore command');
  // The Help pages of the recovery image use this same file as their built-in copy.
  assert(/^- Help and guide/m.test(topic('home')!.text) && /Open on the website/.test(topic('home')!.text), 'Home topic lists the Help and guide row and Open on the website');
  assert(/Help for this/.test(topic('troubleshooting')!.text), 'Troubleshooting topic explains Help for this on the error page');
  // The error page's Help for this opens these ids (the recovery's engine names them per step).
  const errorTopics = ['wifi-problems', 'wifi', 'usb-network', 'reinstall', 'download-checks', 'repair', 'disk-tools', 'browser', 'videos', 'troubleshooting'];
  assert(errorTopics.every((id) => !!topic(id)), 'Every topic the recovery error page opens exists');
  assert(!/Wi-Fi writes nothing to disk/.test(all) && /saved to InternetRecovery\/ on the card/.test(topic('back-to-stock')!.text), 'Stock topic says the Wi-Fi report goes to the microSD card');
  assert(/without asking/.test(topic('safety')!.text) && /misc partition/.test(topic('safety')!.text), 'Safety topic names the two writes made without asking');
  assert(/should still start as before/.test(topic('flash')!.text) && /not verified/.test(topic('flash')!.text), 'Flash topic does not claim the fallback start was verified');

  // Generated pages: committed == generated, no scripts or external resources.
  const pages = renderPages(guide);
  const diff = diffPages(GUIDE_DIR, pages);
  assert(diff.length === 0, `Committed recovery pages equal the generated ones (${diff.join('; ') || 'npm run guide'})`);
  assert(pages.has('index.html') && guide.topics.every((t) => pages.has(`${t.id}.html`)), 'An index page and one page per topic are generated');
  const committed = readdirSync(GUIDE_DIR).filter((f) => f.endsWith('.html')).map((f) => [f, readFileSync(`${GUIDE_DIR}/${f}`, 'utf8')] as const);
  assert(committed.length === pages.size, 'No stray HTML files in public/recovery');
  const bad = (html: string): string[] => {
    const out: string[] = [];
    if (/<script\b/i.test(html)) out.push('script');
    if (/\son[a-z]+\s*=/i.test(html)) out.push('on* handler');
    if (/javascript:/i.test(html)) out.push('javascript: URL');
    if (/<(?:img|iframe|object|embed|video|audio|source|form|base|svg|frame)\b/i.test(html)) out.push('embedded resource');
    if (/\ssrc\s*=|srcset\s*=/i.test(html)) out.push('src attribute');
    if ((html.match(/<link\b[^>]*>/gi) || []).some((l) => !/rel="canonical"/.test(l))) out.push('link other than canonical');
    if (/url\(|@import|@font-face/i.test(html)) out.push('CSS resource');
    if (/http-equiv/i.test(html)) out.push('meta http-equiv');
    if (/\bvar\(--|display:\s*(?:grid|flex)|\bgap:/.test(html)) out.push('CSS the recovery browser lacks');
    if (!/^[\x20-\x7e\n]*$/.test(html)) out.push('non-ASCII');
    if (deniedIn(html).length) out.push(`names ${deniedIn(html).join(', ')}`);
    return out;
  };
  const problems = committed.flatMap(([f, html]) => bad(html).map((b) => `${f}: ${b}`));
  assert(problems.length === 0, `Recovery pages: no JavaScript, handlers, external resources or non-ASCII (${problems.join('; ') || 'clean'})`);
  const index = pages.get('index.html')!;
  assert(/prefers-color-scheme: dark/.test(index) && /name="viewport"/.test(index) && /<html lang="en">/.test(index), 'Pages have light/dark colours, a viewport and a language');
  assert(guide.topics.every((t) => index.includes(`id="${t.id}"`) && index.includes(`href="#${t.id}"`)), 'Index has the contents and every topic');
  assert(/Not tested on a phone/.test(index) && /Unofficial/.test(index), 'Index says unofficial and not tested on a phone');
  // Links to the main site (a JavaScript app) say so: the recovery's browser has no JavaScript.
  const siteLinks = [...pages.values()].flatMap((html) => [...html.matchAll(/<a href="\.\.\/">[^<]*<\/a>(.{0,20})/g)].map((m) => m[1]));
  assert(siteLinks.length > 0 && siteLinks.every((rest) => rest.startsWith(' (needs JavaScript)')), 'Links to the main site say they need JavaScript');
  assert(
    renderText('Head:\n- one <b>\n- two\n\n$ fastboot reboot\n\n1. step\n2. step two\n\nSee https://example.org/a.') ===
      '<h3>Head:</h3>\n<ul>\n<li>one &lt;b&gt;</li>\n<li>two</li>\n</ul>\n<pre>fastboot reboot</pre>\n<ol>\n<li>step</li>\n<li>step two</li>\n</ol>\n<p>See <a href="https://example.org/a">https://example.org/a</a>.</p>',
    'Text renders lists, commands, steps, links and escapes HTML',
  );

  // The site links the guide and lists it in the sitemap.
  const sitemap = readFileSync('public/sitemap.xml', 'utf8');
  assert([guide.web, ...guide.topics.map((t) => t.web)].every((u) => sitemap.includes(`<loc>${u}</loc>`)), 'sitemap.xml lists the guide and every topic page');
  assert(recoveryGuideHref('/lineageos-web-hub/', false) === '/lineageos-web-hub/recovery/' && recoveryGuideHref('/', true) === GUIDE_BASE, 'Guide link: ./recovery/ on the site, the published URL in the native apps');
  const cardSrc = readFileSync('src/components/recovery/InternetRecoveryGuideCard.tsx', 'utf8');
  assert(/<a href=\{href\}/.test(cardSrc) && /Recovery guide/.test(cardSrc) && /recoveryGuideHref\(import\.meta\.env\.BASE_URL/.test(cardSrc), 'Recovery guide card is a normal <a href> to the guide');
  assert(/<InternetRecoveryGuideCard \/>/.test(readFileSync('src/components/recovery/HarmonyRecoveryCenter.tsx', 'utf8')), 'Recoveries page shows the Recovery guide card');
  assert(/Internet Recovery guide/.test(readFileSync('src/components/layout/Footer.tsx', 'utf8')), 'Footer links the Internet Recovery guide');
  const viteSrc = readFileSync('vite.config.ts', 'utf8');
  assert(/navigateFallbackDenylist: \[\/\\\/recovery\\\/\/\]/.test(viteSrc), 'Service worker never answers guide pages with the app');
  assert(!/urlPattern: \(/.test(viteSrc) && /urlPattern: new RegExp\(/.test(viteSrc), 'Service worker routes are RegExps built at config time (a function would lose `base` in sw.js)');
  const pkg = JSON.parse(readFileSync('package.json', 'utf8'));
  assert(/recovery-guide\.ts --check && vite build/.test(pkg.scripts.build), 'npm run build checks the guide pages first');
  assert(existsSync(`${GUIDE_DIR}/index.html`) && existsSync(GUIDE_FILE), 'public/recovery has index.html and guide.json (Vite copies them to dist/recovery)');
}
