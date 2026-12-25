import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';
import { copyFileSync, mkdirSync } from 'node:fs';
import { defineConfig } from 'vitest/config';

export default defineConfig(({ mode }) => {
  // "single" maakt één los HTML-bestand; zie scripts/single-file.mjs.
  const single = mode === 'single';
  // "android" bouwt de bestanden voor in de app; zie capacitor.config.ts.
  const android = mode === 'android';
  const base = single ? './' : android ? '/' : '/summer_body/app/';

  return {
    base,
    define: {
      // Gelijk aan de versionCode in android/app/build.gradle.
      __BUILD__: 1000 + Number(process.env.GITHUB_RUN_NUMBER ?? 1),
      __STORE__: process.env.PLAY_STORE === '1',
    },
    build: single
      ? { outDir: 'dist-single', assetsInlineLimit: 10_000_000, cssCodeSplit: false, copyPublicDir: false }
      : { outDir: android ? 'dist-android' : 'dist' },
    plugins: [
      react(),
      VitePWA({
        disable: single || android,
        registerType: 'autoUpdate',
        includeAssets: ['favicon.svg', 'apple-touch-icon.png'],
        workbox: { globPatterns: ['**/*.{js,css,html,svg,png,woff2}'], navigateFallback: `${base}index.html` },
        manifest: {
          name: 'Summer Body',
          short_name: 'Summer Body',
          description: 'Thuis trainen zonder materiaal, in de tijd die jij hebt.',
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
        // GitHub Pages kent geen routes, dus elke vaste pagina krijgt een eigen bestand. Google Play wil ook dat de privacypagina echt bestaat.
        name: 'spa-fallback',
        apply: 'build',
        closeBundle() {
          if (single || android) return;
          for (const page of ['setup', 'uitdaging', 'reeks', 'levels', 'trofeeen', 'workouts', 'voeding-aan', 'nutrition', 'eetvoorkeuren', 'eigen-schema', 'progress', 'settings'])
            copyFileSync('dist/index.html', `dist/${page}.html`);
          for (const page of ['privacy', 'terms']) {
            mkdirSync(`dist/${page}`, { recursive: true });
            copyFileSync('dist/index.html', `dist/${page}/index.html`);
          }
        },
      },
    ],
    test: { environment: 'node' },
  };
});
