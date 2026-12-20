import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import { defineConfig, type Plugin } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

// GitHub Pages serves this project from /<repository>/ rather than the
// account root. Keep this value in sync with the repository name.
const pagesBase = '/lineageos-web-hub/';

/** Escapes a string for use inside a RegExp. */
const escapeRegExp = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * Native app builds (Tauri, src-tauri/): the Tauri CLI sets TAURI_ENV_PLATFORM for
 * beforeDevCommand / beforeBuildCommand, and `vite --mode native` (npm run build:native /
 * dev:native) or VITE_NATIVE=1 select it by hand. The app bundles the site and serves it from
 * the root of its own origin, so the base is '/', and there is no service worker or web app
 * manifest (the app is already installed; a service worker would only serve stale copies).
 * GitHub Pages builds are unchanged.
 */
const isNativeBuild = (mode: string) =>
  mode === 'native' || Boolean(process.env.TAURI_ENV_PLATFORM) || process.env.VITE_NATIVE === '1';

/**
 * Adds the Google Search Console "HTML tag" verification meta tag when
 * VITE_GOOGLE_SITE_VERIFICATION is set (in the environment or a .env file) at build time.
 * When it is empty the tag is left out entirely.
 */
const googleSiteVerification = (): Plugin => {
  let token = '';
  return {
    name: 'google-site-verification',
    configResolved(config) {
      token = String(config.env.VITE_GOOGLE_SITE_VERIFICATION ?? process.env.VITE_GOOGLE_SITE_VERIFICATION ?? '').trim();
    },
    transformIndexHtml() {
      if (!token) return [];
      return [{ tag: 'meta', attrs: { name: 'google-site-verification', content: token }, injectTo: 'head' }];
    },
  };
};

/**
 * Sets <lastmod> in the built sitemap.xml to the build date, so it never goes stale.
 * public/sitemap.xml keeps a placeholder date; only dist/sitemap.xml is rewritten.
 */
const sitemapLastmod = (): Plugin => {
  let outDir = 'dist';
  return {
    name: 'sitemap-lastmod',
    apply: 'build',
    configResolved(config) {
      outDir = path.resolve(config.root, config.build.outDir);
    },
    async closeBundle() {
      const fs = await import('node:fs/promises');
      const file = path.join(outDir, 'sitemap.xml');
      try {
        const xml = await fs.readFile(file, 'utf8');
        const today = new Date().toISOString().slice(0, 10);
        await fs.writeFile(file, xml.replace(/<lastmod>[^<]*<\/lastmod>/g, `<lastmod>${today}</lastmod>`));
      } catch {
        /* no sitemap in this build */
      }
    },
  };
};

/**
 * The Internet Recovery guide (public/recovery/, static HTML generated from guide.json by
 * scripts/recovery-guide.ts) is a folder of plain pages, not part of the app. GitHub Pages and
 * `vite preview` serve <base>recovery/ as recovery/index.html by themselves; the dev server would
 * answer it with the app's index.html instead, so this serves the guide's own index there.
 */
const recoveryGuideDevRoute = (): Plugin => ({
  name: 'recovery-guide-dev-route',
  apply: 'serve',
  configureServer(server) {
    server.middlewares.use((req, res, next) => {
      const base = server.config.base;
      const [pathname, query] = (req.url ?? '').split('?');
      if (pathname === `${base}recovery`) {
        res.statusCode = 301;
        res.setHeader('Location', `${base}recovery/${query ? `?${query}` : ''}`);
        res.end();
        return;
      }
      if (pathname === `${base}recovery/`) req.url = `${base}recovery/index.html${query ? `?${query}` : ''}`;
      next();
    });
  },
});

export default defineConfig(({ mode }) => {
  const native = isNativeBuild(mode);
  const base = native ? '/' : pagesBase;
  return {
    base,
    // import.meta.env.VITE_NATIVE is '1' in native builds (see src/lib/platform.ts) and is left
    // undefined, exactly as before, in web builds.
    ...(native ? { define: { 'import.meta.env.VITE_NATIVE': JSON.stringify('1') } } : {}),
    plugins: [
      googleSiteVerification(),
      sitemapLastmod(),
      recoveryGuideDevRoute(),
      react(),
      tailwindcss(),
      !native && VitePWA({
        base,
        registerType: 'autoUpdate',
        // OS logos are tiny SVGs (~18 KB in total) used in the navigation, so they are pre-cached.
        includeAssets: ['icon.svg', 'assets/logos/*.svg'],
        workbox: {
          // The Internet Recovery guide (public/recovery/) is plain HTML pages, not part of the app:
          // the service worker must never answer their navigations with the app's index.html.
          navigateFallbackDenylist: [/\/recovery\//],
          // Device renders are cached when first viewed instead of pre-cached (60 files, ~0.9 MB).
          runtimeCaching: [
            {
              // A RegExp built here: a function would be copied into sw.js as source text, where
              // `base` does not exist (it threw, so device renders were never cached). Workbox tests
              // it against the full URL; a match not at the start is ignored for other origins, so
              // this only caches this site's own device renders.
              urlPattern: new RegExp(`${escapeRegExp(base)}assets/devices/`),
              handler: 'CacheFirst',
              options: {
                cacheName: 'device-renders',
                expiration: { maxEntries: 100, maxAgeSeconds: 60 * 60 * 24 * 30 },
              },
            },
          ],
        },
        manifest: {
          id: base,
          name: 'DroidROM Hub',
          short_name: 'DroidROM Hub',
          description: 'Android ROM discovery, downloads, firmware information and developer tools. Independent; not affiliated with LineageOS, dotOS, PixelOS or Google.',
          theme_color: '#006b62',
          background_color: '#090f0e',
          display: 'standalone',
          start_url: base,
          scope: base,
          icons: [
            {
              src: `${base}icon.svg`,
              sizes: 'any',
              type: 'image/svg+xml',
              purpose: 'any',
            },
          ],
        },
        devOptions: {
          enabled: false,
        },
      }),
    ],
    resolve: {
      alias: {
        '@': path.resolve(import.meta.dirname, '.'),
      },
    },
    server: {
      // Native dev server: Tauri's devUrl (src-tauri/tauri.conf.json). For `tauri android dev`
      // on a device the CLI sets TAURI_DEV_HOST to this machine's address.
      ...(native ? { port: 1420, strictPort: true, host: process.env.TAURI_DEV_HOST || false } : {}),
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      hmr: process.env.DISABLE_HMR !== 'true',
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
    // Keep Rust compiler output visible when the Tauri CLI runs Vite.
    ...(native ? { clearScreen: false } : {}),
  };
});
