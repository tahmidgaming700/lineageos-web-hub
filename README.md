# DroidROM Web Hub

> Discover. Download. Verify. Explore.

DroidROM Web Hub (formerly LineageOS Web Hub) is an independent community web application for discovering LineageOS devices and builds, exploring community GSI releases, browsing historical archive records, and using browser-based Android developer utilities.

## Live deployment

The project is configured for GitHub Pages at:

https://tahmidgaming700.github.io/lineageos-web-hub/

The URL becomes active after GitHub Pages is enabled and the deployment workflow succeeds.

## Technology

- React 19 + TypeScript
- Vite 8
- Tailwind CSS 4
- Material 3 Expressive interface (Roboto Flex, teal tonal colour scheme, light and dark); design guide in `docs/material-3-expressive.md`
- Saved devices, bookmarks and notes kept in the browser (localStorage), with JSON Export/Import to move them
- ROM Assistant: a built-in offline helper on the public site, and Claude through the Anthropic TypeScript SDK
  (`@anthropic-ai/sdk`) on a self-hosted server
- GitHub Actions + GitHub Pages for free static hosting
- Progressive Web App support

## Deploy with GitHub Pages

1. Open **Settings → Pages** in this repository.
2. Under **Build and deployment → Source**, select **GitHub Actions**.
3. Push a commit to the `main` branch, or manually run **Build and deploy LineageOS Web Hub** from the Actions tab.
4. Wait for both the build and deploy jobs to finish successfully.
5. Open https://tahmidgaming700.github.io/lineageos-web-hub/.

The workflow installs dependencies, runs the Vite production build, uploads the `dist/` directory, and deploys it to GitHub Pages. No custom domain, Cloudflare account, VPS, or paid hosting is required.

### Repository path configuration

The Vite base path and PWA scope are configured for `/lineageos-web-hub/`. If the repository is renamed, update the `base` constant in `vite.config.ts` and the website URL in this document.

## Run locally

Requirements: Node.js 22 or newer and npm.

```bash
npm install
npm run dev
```

The development command starts the Express/Vite development server. To test the same static output used by GitHub Pages:

```bash
npm run build
npm run preview
```

## Internet Recovery guide

https://tahmidgaming700.github.io/lineageos-web-hub/recovery/ is the user guide of Internet Recovery (the
unofficial JKM-LX2 recovery from Experience-Ui-Apps, `twrp/inetrec`). Its only source is
`public/recovery/guide.json`, which the recovery also reads for its Help (a copy ships in the recovery image;
it fetches the live file when online). `npm run guide` (`scripts/recovery-guide.ts`) checks the file against
the shared contract (format 1, at most 24 topics, printable ASCII only, at most 96 KiB) and writes
`public/recovery/index.html` plus one page per topic: plain HTML with no JavaScript, so the recovery's own
browser can show them. `npm run build` and `npm test` fail when the pages differ from `guide.json`, so edit the
JSON, run `npm run guide`, and commit both. The Recoveries page links it ("Recovery guide" card), as does the footer.

No `%` or `{@` in any string (the recovery's TWRP screens would change them). Keep the topic ids the
recovery's error page opens (`wifi-problems`, `wifi`, `usb-network`, `reinstall`, `download-checks`, `repair`,
`disk-tools`, `browser`, `videos`, `troubleshooting`). After a change, copy `public/recovery/guide.json` to
Experience-Ui-Apps `twrp/inetrec/ramdisk/inetrec/etc/guide.json` (byte-identical) so the next recovery image
ships the same built-in copy, and check it there with `python3 scripts/inetrec/guide_contract.py`.

## Native apps (Windows, macOS, Linux, Android)

DroidROM Web Hub also ships as native apps built with [Tauri 2](https://tauri.app) from `src-tauri/`: a small
Rust shell that shows the site in the system webview (WebView2 on Windows, WebKit on macOS and Linux, Android
System WebView). The site is bundled inside the app (`npm run build:native`, base path `/`, no service worker or
web manifest); GitHub Pages builds are unchanged. Links to other sites and ROM downloads open in your browser.
The website's dashboard has a **Get the app** card (`src/components/apps/NativeAppsCard.tsx`) that links the newest
`droidrom-hub-apps-*` release, or the releases page while none is published; it is hidden inside the apps. In the
apps, Saved & Notes **Export** shares the file (Android) or copies the JSON to the clipboard, because the app's
webview has no download manager.
The ROM assistant uses the built-in offline helper, as on GitHub Pages; a self-hosted assistant URL
(`VITE_ASSISTANT_URL`) would also have to be allowed in the CSP `connect-src` of `src-tauri/tauri.conf.json`.

Downloads are published as GitHub pre-releases tagged `droidrom-hub-apps-<version>` (with `SHA256SUMS`):
Windows installer and MSI, a universal macOS DMG, Linux AppImage / .deb / .rpm and an Android APK (Android 7.0+).
The Windows and macOS builds are **not code-signed**, so SmartScreen and Gatekeeper warn on first launch: on
Windows choose *More info > Run anyway*; on macOS right-click the app and choose *Open* (or *System Settings >
Privacy & Security > Open Anyway*), or run `xattr -dr com.apple.quarantine "/Applications/DroidROM Web Hub.app"`.

Build locally (needs Rust; on Linux also `libwebkit2gtk-4.1-dev libappindicator3-dev librsvg2-dev patchelf`):

```bash
npm install
npm run app:dev       # app window with the Vite dev server (port 1420)
npm run app:build     # installers for the current OS in src-tauri/target/release/bundle/
npm run app:android   # Android APK (needs the Android SDK, NDK_HOME and the Rust Android targets)
```

`npm run app:icons` regenerates every app icon from `src-tauri/app-icon.png` (rendered from `public/icon.svg`);
the Android adaptive-icon foreground in `src-tauri/gen/android/app/src/main/res/mipmap-*/` is the same icon
without its background square, on the `#005C67` background colour.

CI: `.github/workflows/native-apps.yml` builds all platforms on every push that touches `src-tauri/`. To publish,
run it from *Actions > Native apps > Run workflow* with **publish** ticked, or:

```bash
gh workflow run native-apps.yml -f publish=true -f tag=droidrom-hub-apps-1.0.0
```

The Android APK is signed with a stable key from the repository secrets `DROIDROM_ANDROID_KEYSTORE_B64`
(base64 of a PKCS#12/JKS keystore), `DROIDROM_ANDROID_KEYSTORE_PASSWORD`, `DROIDROM_ANDROID_KEY_ALIAS` and
optionally `DROIDROM_ANDROID_KEY_PASSWORD`. Without them a publish run fails, unless it is dispatched with
`allow_one_off_key=true`: the APK is then signed with a throw-away key (stated in the release notes), and a later
version signed with another key needs an uninstall first. To create a stable key once:

```bash
keytool -genkeypair -keystore droidrom-release.p12 -storetype PKCS12 -alias droidrom \
  -keyalg RSA -keysize 3072 -validity 10000 -dname "CN=DroidROM Web Hub"
base64 -w0 droidrom-release.p12   # paste into the DROIDROM_ANDROID_KEYSTORE_B64 secret
```

Keep the keystore and its password safe and out of the repository: every later version must be signed with it.

## Static-hosting architecture and limitations

GitHub Pages serves static files; it does not run the Express server in `server.ts`. The published frontend therefore uses browser-side requests to public upstream sources where browser access is allowed.

- Official device metadata: LineageOS Hudson repository.
- Official builds: LineageOS download API.
- Community GSI and add-on releases: public GitHub Releases API.
- Historical archive: TimSchumi archive API, when browser CORS policy permits access.
- ROM Assistant: the built-in offline helper (`src/lib/assistantKnowledge.ts`). It is not AI: it matches the question
  against topics written from the site's own guides and data (devices, ROMs, GSIs, recoveries, Experience UI) and
  answers with a short text and links to the right views. Nothing is sent to a third party.
- Saved & Notes: saved devices, bookmarked builds, notes and the theme are stored only in the visitor's browser
  (`src/lib/preferences.ts`, localStorage key `lineage_web_hub_user_prefs`). **Export** downloads them as a JSON file
  and **Import** loads that file on another device (merge or replace, after a confirmation).

Some upstream services may block browser requests through CORS, rate-limit unauthenticated requests, or be temporarily unavailable. The interface handles these failures without claiming that unavailable data is current. Historical archive details may not load when the archive API does not permit cross-origin browser requests.

The Express server and its server-only routes remain in the repository for local/server deployments, but they are not part of the GitHub Pages deployment.

### Self-hosted server assistant (optional)

When you run the Express server yourself (`npm run dev` / `npm start`), `/api/assistant` answers with Claude through
the Anthropic API. The site only calls it when it is built with `VITE_ASSISTANT_URL` set to that endpoint, for example
`VITE_ASSISTANT_URL=/api/assistant npm run build` when server.ts serves the built site (same origin, so no CORS setup is
needed). It sends `{ "prompt", "context" }` and shows the `reply`; if the server answers with `{ "error" }` or cannot be
reached it shows that note and the offline helper's answer. Leave `VITE_ASSISTANT_URL` unset for GitHub Pages. Set `ANTHROPIC_API_KEY` in the server environment or a local `.env` file (never commit it); without
it the route answers `503 { "error" }` (and `502` when Claude cannot be reached), so the site uses its offline answer. `ANTHROPIC_MODEL` optionally overrides the default model
(`claude-opus-5-5`); use a current model (Claude Opus/Sonnet 4.6 or newer). Refusal fallbacks are sent only for
`claude-opus-5-5`, `claude-opus-5`, `claude-sonnet-5-5` and Claude Fable 5.1/5.2. `/api/health` reports whether the
Claude assistant is configured. None of this runs on GitHub Pages.

To keep costs bounded the route accepts at most 4,000 characters of question and 8,000 of context (413 otherwise), a
32 KB request body, and 10 questions per IP per minute (429 otherwise). Behind a reverse proxy, set Express
`trust proxy` so the limit applies to the real client IP.

## Support / donations

The **Support DroidROM Web Hub** page (footer link "Support / Donate", dashboard card, or search "donate") always offers
"Star the project on GitHub" and "Report a problem". Donation options come from `src/data/support.ts`, which is empty
until you add a real account, so the page shows "Donation options coming soon" and no made-up links.

To add one, append a single line to `SUPPORT_OPTIONS` in `src/data/support.ts`, for example:

```ts
{ kind: 'kofi', label: 'Ko-fi', url: 'https://ko-fi.com/<your-handle>' },
{ kind: 'bkash', label: 'bKash (personal)', number: '01XXXXXXXXX' },
```

Kinds: `github-sponsors`, `kofi`, `buymeacoffee`, `bkash`, `nagad`, `paypal`, `other`. Only `https://` links and
non-empty numbers are shown. If you set up GitHub Sponsors or Ko-fi, you can also add a `.github/FUNDING.yml` with your
real handles to show GitHub's "Sponsor" button.

## Google Search ("DroidROM Web Hub")

`index.html` carries the title, description, canonical URL, Open Graph/Twitter tags and JSON-LD (`WebSite` and
`SoftwareApplication` named "DroidROM Web Hub", alternate names "DroidROM Hub" and "LineageOS Web Hub"). It also holds a
short static summary inside `#root`, so crawlers and visitors without JavaScript see real text; React replaces it when
the app starts. `public/sitemap.xml` lists the site URL (the app has one URL; sections are switched in the page).

Google decides what to index and when; nothing guarantees the site appears, and it can take days or weeks. To help:

0. **First turn off development mode**: set `"maintenance": false` in `public/dev-status.json` and deploy. While it is
   `true` the whole site is replaced by the progress page, and Google (which runs JavaScript) would index that page
   instead of the site. Do steps 1–4 only after the normal site is live.
1. Open [Google Search Console](https://search.google.com/search-console), add a **URL prefix** property for
   `https://tahmidgaming700.github.io/lineageos-web-hub/`, and choose the **HTML tag** verification method.
2. Copy only the `content` value of the tag Google shows. In this repository open **Settings → Secrets and variables →
   Actions → Variables** and add a variable named `GOOGLE_SITE_VERIFICATION` with that value. The deploy workflow passes
   it to the build as `VITE_GOOGLE_SITE_VERIFICATION`; when it is not set, the meta tag is left out.
3. Re-run the deploy workflow, then click **Verify** in Search Console.
4. In Search Console, submit the sitemap `https://tahmidgaming700.github.io/lineageos-web-hub/sitemap.xml` and use
   **URL inspection → Request indexing** for the home page.

`public/robots.txt` allows everything, but crawlers only read `robots.txt` at the host root
(`https://tahmidgaming700.github.io/robots.txt`), so submitting the sitemap in Search Console is what counts. The build
sets the sitemap's `<lastmod>` to the build date. Link previews use `public/og-image.png` (1200×630).

## Security and flashing safety

- Never put private API keys or service credentials in frontend files.
- Verify checksums against the publisher's own release page before flashing.
- Bootloader unlocking and partition flashing can erase data or permanently damage a device. Confirm device-specific instructions before proceeding.
- Browser tools can inspect files and generate commands; they cannot directly flash device partitions or execute ADB/fastboot commands on the user's device.

## Disclaimer

DroidROM Web Hub is an independent community project. It is not an official LineageOS product and is not affiliated with, endorsed by, or sponsored by the LineageOS project or Google LLC. Product names and trademarks belong to their respective owners.

## Experience UI

The hub also lists **Experience UI** (`tahmidgaming700/Experience-Ui-Apps`): a One UI × glass design reskin of
LineageOS 18.1 with 15 native Jetpack Compose apps, a One UI Home-style launcher, dynamic colour on Android 11 and a
DeX / macOS-style Desktop Mode. It ships as a Treble GSI (`arm64_bgS`), a Galaxy Tab S 10.5 (`chagalllte`) build with an
Experience-themed TWRP, and a standalone app bundle for Android 9+.

The **Experience UI** section (`src/components/roms/ExperienceUiExplorer.tsx`, data in `src/data/experienceuiData.ts`)
reads file names, sizes and download links live from the GitHub releases, so it stays current as new builds are
published. Media previews live in `public/assets/experience/`.
