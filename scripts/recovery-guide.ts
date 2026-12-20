/**
 * Internet Recovery guide: public/recovery/guide.json -> public/recovery/*.html
 *
 *   npm run guide          (= tsx scripts/recovery-guide.ts)          writes the pages
 *   npm run guide:check    (= tsx scripts/recovery-guide.ts --check)  fails if they differ
 *
 * guide.json is the only source. The recovery (Experience-Ui-Apps, twrp/inetrec) ships a copy of
 * it for its offline Help and reads the live file when it is online; the human pages here are
 * generated from the same file, so the two never drift (npm test and npm run build run --check).
 *
 * Contract (shared with the recovery; the recovery refuses format != 1 and ignores unknown keys):
 *   {"format":1,"title":"Internet Recovery guide","updated":"YYYY-MM-DD","web":"<GUIDE_BASE>",
 *    "topics":[{"id":"[a-z0-9-]{1,32}","title":"<=48","summary":"<=80","text":"<=6000",
 *               "web":"<GUIDE_BASE>#<id> or <GUIDE_BASE><id>.html"}]}
 *   1..24 topics, unique ids, every string printable ASCII (0x20-0x7E) plus "\n" in text only
 *   (the recovery's font is a Latin subset), whole file <= 96 KiB.
 * Text: paragraphs separated by one blank line; lines are plain sentences; "- item" lines are a
 * list. This site also renders "1. step" lines as numbered steps, "$ command" lines as commands,
 * a first line ending in ":" or "?" (with more lines after it) as a small heading, and https://
 * links as links. In the recovery the same text is shown as it is.
 *
 * The pages are plain HTML with one inline <style>: no JavaScript at all, no external fonts,
 * images, scripts or trackers, readable in the recovery's own no-JavaScript framebuffer browser
 * (NetSurf: basic CSS, no custom properties, flex gap or grid needed) and in any desktop or phone
 * browser, light or dark (prefers-color-scheme).
 */
import { existsSync, readdirSync, readFileSync, unlinkSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

export const GUIDE_BASE = 'https://tahmidgaming700.github.io/lineageos-web-hub/recovery/';
export const GUIDE_DIR = 'public/recovery';
export const GUIDE_FILE = `${GUIDE_DIR}/guide.json`;
export const GUIDE_MAX_BYTES = 96 * 1024;
export const GUIDE_MAX_TOPICS = 24;

export interface GuideTopic {
  id: string;
  title: string;
  summary: string;
  text: string;
  web: string;
}

export interface Guide {
  format: 1;
  title: string;
  updated: string;
  web: string;
  topics: GuideTopic[];
}

const GUIDE_KEYS = ['format', 'title', 'updated', 'web', 'topics'];
const TOPIC_KEYS = ['id', 'title', 'summary', 'text', 'web'];
const PRINTABLE = /^[\x20-\x7e]*$/;
const PRINTABLE_TEXT = /^[\x20-\x7e\n]*$/;

/** Parses and checks guide.json against the contract. Throws one Error that lists every problem. */
export function validateGuide(raw: string): Guide {
  const problems: string[] = [];
  const bytes = Buffer.byteLength(raw, 'utf8');
  if (bytes > GUIDE_MAX_BYTES) problems.push(`guide.json is ${bytes} bytes; at most ${GUIDE_MAX_BYTES}`);
  if (!/^[\x20-\x7e\n]*$/.test(raw)) problems.push('guide.json must be plain ASCII (printable characters and line breaks)');
  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch (err) {
    throw new Error(`guide.json is not valid JSON: ${(err as Error).message}`);
  }
  const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
  if (!isObj(data)) throw new Error('guide.json must be a JSON object');

  const str = (where: string, v: unknown, max: number, text = false): v is string => {
    if (typeof v !== 'string') {
      problems.push(`${where} must be a string`);
      return false;
    }
    if (v.length === 0) problems.push(`${where} is empty`);
    if (v.length > max) problems.push(`${where} has ${v.length} characters; at most ${max}`);
    if (!(text ? PRINTABLE_TEXT : PRINTABLE).test(v)) {
      problems.push(`${where} has characters other than printable ASCII${text ? ' and line breaks' : ''}`);
    }
    if (!text && v !== v.trim()) problems.push(`${where} starts or ends with a space`);
    // TWRP reads "%name%" as a variable and "{@" as a translation, so the recovery shows "%" as
    // " percent" and "{@" as "{ @": keep them out so the phone shows what the website shows
    if (v.includes('%')) problems.push(`${where} has "%" (the recovery cannot show it; write "percent")`);
    if (v.includes('{@')) problems.push(`${where} has "{@" (the recovery cannot show it)`);
    return true;
  };

  for (const k of Object.keys(data)) if (!GUIDE_KEYS.includes(k)) problems.push(`unknown key "${k}"`);
  if (data.format !== 1) problems.push('format must be 1');
  if (str('title', data.title, 80) && data.title !== 'Internet Recovery guide') problems.push('title must be "Internet Recovery guide"');
  if (str('updated', data.updated, 10)) {
    const d = data.updated;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(d) || new Date(`${d}T00:00:00Z`).toISOString().slice(0, 10) !== d) {
      problems.push('updated must be a real date, YYYY-MM-DD');
    }
  }
  if (data.web !== GUIDE_BASE) problems.push(`web must be ${GUIDE_BASE}`);

  const topics = data.topics;
  if (!Array.isArray(topics) || topics.length < 1 || topics.length > GUIDE_MAX_TOPICS) {
    problems.push(`topics must be a list of 1 to ${GUIDE_MAX_TOPICS} topics`);
  } else {
    const seen = new Set<string>();
    topics.forEach((t, i) => {
      const at = `topics[${i}]`;
      if (!isObj(t)) {
        problems.push(`${at} must be an object`);
        return;
      }
      for (const k of Object.keys(t)) if (!TOPIC_KEYS.includes(k)) problems.push(`${at}: unknown key "${k}"`);
      const id = typeof t.id === 'string' ? t.id : '';
      if (!/^[a-z0-9-]{1,32}$/.test(id)) problems.push(`${at}.id must match [a-z0-9-]{1,32}`);
      if (id === 'index' || id === 'guide' || id === 'contents') problems.push(`${at}.id "${id}" is reserved`);
      if (seen.has(id)) problems.push(`${at}.id "${id}" is used twice`);
      seen.add(id);
      str(`${at}.title`, t.title, 48);
      str(`${at}.summary`, t.summary, 80);
      if (str(`${at}.text`, t.text, 6000, true)) problems.push(...textProblems(`${at}.text`, t.text));
      if (t.web !== `${GUIDE_BASE}${id}.html` && t.web !== `${GUIDE_BASE}#${id}`) {
        problems.push(`${at}.web must be ${GUIDE_BASE}${id}.html or ${GUIDE_BASE}#${id}`);
      }
    });
  }
  if (problems.length) throw new Error(`guide.json breaks the contract:\n- ${problems.join('\n- ')}`);
  return data as unknown as Guide;
}

/** Layout rules of a topic text: blank-line paragraphs, no empty or padded lines, real list items. */
function textProblems(where: string, text: string): string[] {
  const out: string[] = [];
  if (text !== text.trim()) out.push(`${where} starts or ends with blank space`);
  if (/\n\n\n/.test(text)) out.push(`${where} has more than one blank line in a row`);
  text.split('\n').forEach((line, n) => {
    if (line !== line.trimEnd()) out.push(`${where} line ${n + 1} ends with a space`);
    if (/^\s+\S/.test(line)) out.push(`${where} line ${n + 1} starts with a space`);
    if (/^(- |\$ |\d+\. )\s*$/.test(line) || line === '-' || line === '$') out.push(`${where} line ${n + 1} is an empty list item or command`);
  });
  return out;
}

/* ------------------------------------------------------------------------------------------
 * HTML
 * ---------------------------------------------------------------------------------------- */

const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');

/** Escapes a line and turns https:// links into <a> (trailing sentence punctuation stays text). */
function inline(line: string): string {
  let out = '';
  let last = 0;
  for (const m of line.matchAll(/https:\/\/[A-Za-z0-9._~:/?#@!$&*+,;=%()-]+/g)) {
    let url = m[0];
    while (/[.,;:)]$/.test(url)) url = url.slice(0, -1);
    const start = m.index ?? 0;
    out += esc(line.slice(last, start)) + `<a href="${esc(url)}">${esc(url)}</a>`;
    last = start + url.length;
  }
  return out + esc(line.slice(last));
}

/** One topic text -> HTML blocks (see the header for the rules). */
export function renderText(text: string, headingTag = 'h3'): string {
  const html: string[] = [];
  for (const block of text.split('\n\n')) {
    const lines = block.split('\n');
    if (lines.length > 1 && /[:?]$/.test(lines[0]) && !/^(- |\$ |\d+\. )/.test(lines[0])) {
      html.push(`<${headingTag}>${inline(lines.shift()!)}</${headingTag}>`);
    }
    let i = 0;
    while (i < lines.length) {
      const line = lines[i];
      if (line.startsWith('- ')) {
        const items: string[] = [];
        while (i < lines.length && lines[i].startsWith('- ')) items.push(`<li>${inline(lines[i++].slice(2))}</li>`);
        html.push(`<ul>\n${items.join('\n')}\n</ul>`);
      } else if (line.startsWith('$ ')) {
        const cmds: string[] = [];
        while (i < lines.length && lines[i].startsWith('$ ')) cmds.push(esc(lines[i++].slice(2)));
        html.push(`<pre>${cmds.join('\n')}</pre>`);
      } else if (/^\d+\. /.test(line)) {
        const first = Number(line.match(/^\d+/)![0]);
        const items: string[] = [];
        while (i < lines.length && /^\d+\. /.test(lines[i])) items.push(`<li>${inline(lines[i++].replace(/^\d+\. /, ''))}</li>`);
        html.push(`<ol${first === 1 ? '' : ` start="${first}"`}>\n${items.join('\n')}\n</ol>`);
      } else {
        const para: string[] = [];
        while (i < lines.length && !/^(- |\$ |\d+\. )/.test(lines[i])) para.push(inline(lines[i++]));
        html.push(`<p>${para.join('\n')}</p>`);
      }
    }
  }
  return html.join('\n');
}

/**
 * Plain CSS 2.1 plus two media queries, so the recovery's browser reads it (no custom properties,
 * no grid, no flex gap). Colours are the site's Material 3 Expressive roles (src/index.css).
 */
const CSS = `
html { -webkit-text-size-adjust: 100%; text-size-adjust: 100%; }
body { margin: 0; background: #f4fbf8; color: #283533; font-family: sans-serif; font-size: 20px; line-height: 1.55; word-wrap: break-word; overflow-wrap: break-word; }
.wrap { max-width: 880px; margin: 0 auto; padding: 0 24px; }
.top { background: #aeefe5; color: #005049; padding: 20px 0 28px; border-bottom-left-radius: 32px; border-bottom-right-radius: 32px; }
.crumb { margin: 0 0 12px; font-size: 0.85em; }
.top a { color: #005049; }
h1 { font-size: 2em; line-height: 1.2; margin: 0 0 8px; }
h2 { font-size: 1.4em; line-height: 1.25; margin: 20px 0 6px; color: #005049; }
h3 { font-size: 1.05em; margin: 18px 0 4px; }
.lead { margin: 0; font-size: 1.05em; }
p, ul, ol { margin: 0 0 14px; }
ul, ol { padding-left: 1.4em; }
li { margin: 0 0 6px; }
a { color: #006b62; text-decoration: underline; }
a:focus { outline: 3px solid #006b62; outline-offset: 2px; }
.note { background: #ffdad7; color: #871f21; border-radius: 20px; padding: 14px 20px; margin: 24px 0; }
.note p { margin: 0 0 6px; }
.card { background: #ecf6f3; border: 1px solid #d7e6e2; border-radius: 28px; padding: 18px 24px 10px; margin: 24px 0; }
.card h2:first-child, .card h3:first-child { margin-top: 0; }
.summary { color: #54625f; margin: 0 0 14px; }
.toc { padding-left: 1.6em; }
.toc li { margin: 0 0 12px; }
.toc a { font-weight: bold; }
.toc span { display: block; color: #54625f; font-size: 0.9em; }
pre { background: #d7e6e2; color: #283533; border-radius: 14px; padding: 12px 16px; margin: 0 0 14px; font-family: monospace; font-size: 0.85em; line-height: 1.45; white-space: pre-wrap; word-wrap: break-word; }
.links { margin: 6px 0 8px; font-size: 0.9em; }
.pager { margin: 24px 0; }
.pager a { display: block; margin: 0 0 10px; }
.foot { color: #54625f; font-size: 0.85em; padding: 8px 0 48px; }
@media (max-width: 600px) {
  body { font-size: 18px; }
  .wrap { padding: 0 16px; }
  .card { padding: 14px 16px 8px; border-radius: 24px; }
  h1 { font-size: 1.7em; }
}
@media (prefers-color-scheme: dark) {
  body { background: #090f0e; color: #dae9e5; }
  .top { background: #005049; color: #73f8e7; }
  .top a { color: #73f8e7; }
  h2 { color: #73f8e7; }
  a { color: #52dbcb; }
  a:focus { outline-color: #52dbcb; }
  .note { background: #871f21; color: #ffdad7; }
  .card { background: #0c1514; border-color: #1b2826; }
  .summary, .toc span, .foot { color: #9faeab; }
  pre { background: #1b2826; color: #dae9e5; }
}
`.trim();

const SITE = '../';
/** The main site is a JavaScript app: say so, because the recovery's browser has no JavaScript. */
const SITE_LINK = `<a href="${SITE}">DroidROM Web Hub</a> (needs JavaScript)`;
const DISCLAIMER =
  'Internet Recovery is an unofficial community project. It is not made or supported by the phone maker or by the TWRP team.';

function page(opts: { title: string; description: string; canonical: string; crumb: string; heading: string; sub: string; body: string }): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light dark">
<meta name="description" content="${esc(opts.description)}">
<title>${esc(opts.title)}</title>
<link rel="canonical" href="${esc(opts.canonical)}">
<style>
${CSS}
</style>
</head>
<body>
<div class="top"><div class="wrap">
<p class="crumb">${opts.crumb}</p>
<h1>${esc(opts.heading)}</h1>
<p class="lead">${opts.sub}</p>
</div></div>
<div class="wrap">
${opts.body}
</div>
</body>
</html>
`;
}

function footer(guide: Guide): string {
  return `<div class="foot">
<p>Updated ${esc(guide.updated)}. The same guide as data for programs: <a href="guide.json">guide.json</a>.</p>
<p>${esc(DISCLAIMER)} Part of ${SITE_LINK}.</p>
</div>`;
}

const STATUS_NOTE = `<div class="note">
<p><strong>Unofficial. Not tested on a phone.</strong></p>
<p>Sound is not available, video sites do not play, and the web browser in the recovery has no JavaScript.</p>
</div>`;

const SUB = 'For the Huawei Y9 2019 (JKM-LX2): a recovery that can download, check and install a system.';

export function renderIndex(guide: Guide): string {
  const toc = guide.topics
    .map((t) => `<li><a href="#${t.id}">${esc(t.title)}</a><span>${esc(t.summary)}</span></li>`)
    .join('\n');
  const sections = guide.topics
    .map(
      (t) => `<div class="card" id="${t.id}">
<h2>${esc(t.title)}</h2>
<p class="summary">${esc(t.summary)}</p>
${renderText(t.text)}
<p class="links"><a href="#contents">Back to contents</a> | <a href="${t.id}.html">This topic on its own page</a></p>
</div>`,
    )
    .join('\n');
  return page({
    title: `${guide.title} - DroidROM Web Hub`,
    description: 'How to flash, open and use Internet Recovery for the Huawei Y9 2019 (JKM-LX2): Wi-Fi, reinstalling a system, backups, disk tools, browser, videos and logs.',
    canonical: GUIDE_BASE,
    crumb: `${SITE_LINK} / Recoveries`,
    heading: guide.title,
    sub: esc(SUB),
    body: `${STATUS_NOTE}
<h2 id="contents">Contents</h2>
<ol class="toc">
${toc}
</ol>
${sections}
${footer(guide)}`,
  });
}

export function renderTopic(guide: Guide, index: number): string {
  const t = guide.topics[index];
  const prev = guide.topics[index - 1];
  const next = guide.topics[index + 1];
  const pager = [
    prev ? `<a href="${prev.id}.html">Previous: ${esc(prev.title)}</a>` : '',
    `<a href="./#contents">All topics</a>`,
    next ? `<a href="${next.id}.html">Next: ${esc(next.title)}</a>` : '',
  ].filter(Boolean);
  return page({
    title: `${t.title} - ${guide.title}`,
    description: t.summary,
    canonical: `${GUIDE_BASE}${t.id}.html`,
    crumb: `${SITE_LINK} / <a href="./">${esc(guide.title)}</a>`,
    heading: t.title,
    sub: esc(t.summary),
    body: `${STATUS_NOTE}
<div class="card">
${renderText(t.text, 'h2')}
</div>
<div class="pager">
${pager.join('\n')}
</div>
${footer(guide)}`,
  });
}

/** Every generated page: file name (inside public/recovery) -> HTML. */
export function renderPages(guide: Guide): Map<string, string> {
  const pages = new Map<string, string>([['index.html', renderIndex(guide)]]);
  guide.topics.forEach((t, i) => pages.set(`${t.id}.html`, renderTopic(guide, i)));
  return pages;
}

/** Differences between the generated pages and the files in dir (missing, changed or extra .html). */
export function diffPages(dir: string, pages: Map<string, string>): string[] {
  const out: string[] = [];
  for (const [name, html] of pages) {
    const file = path.join(dir, name);
    if (!existsSync(file)) out.push(`${name} is missing`);
    else if (readFileSync(file, 'utf8') !== html) out.push(`${name} differs from guide.json`);
  }
  if (existsSync(dir)) {
    for (const name of readdirSync(dir)) if (name.endsWith('.html') && !pages.has(name)) out.push(`${name} is not generated from guide.json`);
  }
  return out;
}

function main(argv: string[]): number {
  const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
  const dir = path.join(root, GUIDE_DIR);
  let guide: Guide;
  try {
    guide = validateGuide(readFileSync(path.join(root, GUIDE_FILE), 'utf8'));
  } catch (err) {
    console.error((err as Error).message);
    return 1;
  }
  const pages = renderPages(guide);
  if (argv.includes('--check')) {
    const diff = diffPages(dir, pages);
    if (diff.length) {
      console.error(`Recovery guide pages are out of date (run npm run guide):\n- ${diff.join('\n- ')}`);
      return 1;
    }
    console.log(`Recovery guide: guide.json is valid and ${pages.size} pages match it.`);
    return 0;
  }
  for (const name of readdirSync(dir)) if (name.endsWith('.html') && !pages.has(name)) unlinkSync(path.join(dir, name));
  for (const [name, html] of pages) writeFileSync(path.join(dir, name), html);
  console.log(`Recovery guide: wrote ${pages.size} pages to ${GUIDE_DIR}/.`);
  return 0;
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  process.exit(main(process.argv.slice(2)));
}
