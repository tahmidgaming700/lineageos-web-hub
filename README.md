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
- Google Material 3-inspired interface
- Puter.js for optional sign-in and cloud preferences
- ROM Assistant powered by Claude: through Puter.js in the browser (no API key in the site), and through the
  Anthropic TypeScript SDK (`@anthropic-ai/sdk`) on a self-hosted server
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

## Static-hosting architecture and limitations

GitHub Pages serves static files; it does not run the Express server in `server.ts`. The published frontend therefore uses browser-side requests to public upstream sources where browser access is allowed.

- Official device metadata: LineageOS Hudson repository.
- Official builds: LineageOS download API.
- Community GSI and add-on releases: public GitHub Releases API.
- Historical archive: TimSchumi archive API, when browser CORS policy permits access.
- ROM Assistant: Claude through Puter.js (`src/lib/puter.ts`). Puter runs the model call for the visitor's Puter
  account, so no Anthropic API key is embedded in the public website. Claude models are tried in order
  (`CLAUDE_MODELS`); if Puter rejects one, the next is used.

Some upstream services may block browser requests through CORS, rate-limit unauthenticated requests, or be temporarily unavailable. The interface handles these failures without claiming that unavailable data is current. Historical archive details may not load when the archive API does not permit cross-origin browser requests.

The Express server and its server-only routes remain in the repository for local/server deployments, but they are not part of the GitHub Pages deployment.

### Self-hosted server assistant (optional)

When you run the Express server yourself (`npm run dev` / `npm start`), `/api/assistant` answers with Claude through
the Anthropic API. Set `ANTHROPIC_API_KEY` in the server environment or a local `.env` file (never commit it); without
it the route stays in offline reference mode. `ANTHROPIC_MODEL` optionally overrides the default model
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

The hub also lists **Experience UI** (`tahmidgaming700/Experience-Ui-Apps`): a One UI × Liquid Glass reskin of
LineageOS 18.1 with 15 native Jetpack Compose apps, a One UI Home-style launcher, dynamic colour on Android 11 and a
DeX / macOS-style Desktop Mode. It ships as a Treble GSI (`arm64_bgS`), a Galaxy Tab S 10.5 (`chagalllte`) build with an
Experience-themed TWRP, and a standalone app bundle for Android 9+.

The **Experience UI** section (`src/components/roms/ExperienceUiExplorer.tsx`, data in `src/data/experienceuiData.ts`)
reads file names, sizes and download links live from the GitHub releases, so it stays current as new builds are
published. Media previews live in `public/assets/experience/`.
