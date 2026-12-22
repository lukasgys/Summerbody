import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';
import { copyFileSync } from 'node:fs';
import { defineConfig } from 'vitest/config';

export default defineConfig(({ mode }) => {
  // "single" maakt één los HTML-bestand; zie scripts/single-file.mjs.
  const single = mode === 'single';
  const base = single ? './' : '/Summerbody/';

  return {
    base,
    build: single
      ? { outDir: 'dist-single', assetsInlineLimit: 10_000_000, cssCodeSplit: false, copyPublicDir: false }
      : { outDir: 'dist' },
    plugins: [
      react(),
      VitePWA({
        disable: single,
        registerType: 'autoUpdate',
        includeAssets: ['favicon.svg', 'apple-touch-icon.png'],
        workbox: { globPatterns: ['**/*.{js,css,html,svg,png,woff2}'], navigateFallback: `${base}index.html` },
        manifest: {
          name: 'Summer Body',
          short_name: 'Summer Body',
          description: 'Thuis trainen zonder materiaal, met een voedingsplan op jouw maat.',
          lang: 'nl',
          theme_color: '#123047',
          background_color: '#123047',
          display: 'standalone',
          scope: base,
          start_url: base,
          icons: [
            { src: 'pwa-192x192.png', sizes: '192x192', type: 'image/png' },
            { src: 'pwa-512x512.png', sizes: '512x512', type: 'image/png' },
            { src: 'maskable-512x512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
          ],
        },
      }),
      {
        // GitHub Pages kent geen routes: 404.html laat de app elke link zelf openen.
        name: 'spa-fallback',
        apply: 'build',
        closeBundle() {
          if (!single) copyFileSync('dist/index.html', 'dist/404.html');
        },
      },
    ],
    test: { environment: 'node' },
  };
});
