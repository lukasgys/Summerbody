import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';
import { copyFileSync, mkdirSync } from 'node:fs';
import { defineConfig } from 'vitest/config';

export default defineConfig(({ mode }) => {
  // "single" maakt één los HTML-bestand; zie scripts/single-file.mjs.
  const single = mode === 'single';
  // "android" bouwt de bestanden voor in de app; zie capacitor.config.ts.
  const android = mode === 'android';
  const base = single ? './' : android ? '/' : '/Summerbody/';

  return {
    base,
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
        // Google Play wil dat de privacypagina echt bestaat, dus die krijgt een eigen bestand.
        name: 'spa-fallback',
        apply: 'build',
        closeBundle() {
          if (single || android) return;
          copyFileSync('dist/index.html', 'dist/404.html');
          // De vaste pagina's krijgen settings.html en zo: dan geeft een rechtstreekse link geen foutcode.
          for (const page of ['setup', 'uitdaging', 'reeks', 'levels', 'trofeeen', 'workouts', 'nutrition', 'eetvoorkeuren', 'eigen-schema', 'progress', 'settings'])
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
