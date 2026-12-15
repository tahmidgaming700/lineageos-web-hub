import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import { defineConfig, type Plugin } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

// GitHub Pages serves this project from /<repository>/ rather than the
// account root. Keep this value in sync with the repository name.
const base = '/lineageos-web-hub/';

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

export default defineConfig({
  base,
  plugins: [
    googleSiteVerification(),
    sitemapLastmod(),
    react(),
    tailwindcss(),
    VitePWA({
      base,
      registerType: 'autoUpdate',
      // OS logos are tiny SVGs (~18 KB in total) used in the navigation, so they are pre-cached.
      includeAssets: ['icon.svg', 'assets/logos/*.svg'],
      workbox: {
        // Device renders are cached when first viewed instead of pre-cached (60 files, ~0.9 MB).
        runtimeCaching: [
          {
            urlPattern: ({ url }) => url.pathname.startsWith(`${base}assets/devices/`),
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
        theme_color: '#006874',
        background_color: '#0f1415',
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
      '@': path.resolve(__dirname, '.'),
    },
  },
  server: {
    // HMR is disabled in AI Studio via DISABLE_HMR env var.
    hmr: process.env.DISABLE_HMR !== 'true',
    watch: process.env.DISABLE_HMR === 'true' ? null : {},
  },
});
