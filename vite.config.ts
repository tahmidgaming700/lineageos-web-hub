import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

// GitHub Pages serves this project from /<repository>/ rather than the
// account root. Keep this value in sync with the repository name.
const base = '/lineageos-web-hub/';

export default defineConfig({
  base,
  plugins: [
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
