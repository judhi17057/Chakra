/// <reference types="vitest/config" />
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

const TAGLINE = 'Special care for my special little one';

// https://vite.dev/config/
// `vite build --mode android` builds for the Android app (see capacitor.config.ts).
export default defineConfig(({ mode }) => ({
  // Relative base so the built app works from any folder (GitHub Pages, Netlify, a USB stick...).
  base: './',
  build: {
    // The Android app gets its own folder so it never mixes with the website build.
    outDir: mode === 'android' ? 'dist-android' : 'dist',
    // Cheap Android phones often run older Chrome; Chrome 87 (late 2020) is our floor.
    target: ['chrome87', 'safari14', 'firefox78', 'edge88'],
    cssTarget: ['chrome87', 'safari14'],
    chunkSizeWarningLimit: 400,
  },
  plugins: [
    react(),
    VitePWA({
      // Inside the Android app every file is already on the phone: no service worker.
      disable: mode === 'android',
      registerType: 'autoUpdate',
      injectRegister: 'auto',
      includeAssets: ['favicon.svg', 'apple-touch-icon.png'],
      manifest: {
        name: 'Chakra',
        short_name: 'Chakra',
        description: `${TAGLINE}. A calm, offline speech, communication and learning companion.`,
        lang: 'en',
        dir: 'ltr',
        start_url: './',
        scope: './',
        display: 'standalone',
        orientation: 'any',
        background_color: '#f7f4ee',
        theme_color: '#f7f4ee',
        categories: ['education', 'kids', 'medical'],
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
          {
            src: 'icon-maskable-512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
        ],
      },
      workbox: {
        // Precache everything the app needs so it works fully offline after the first visit.
        // Only woff2 fonts are cached (every supported browser reads woff2).
        globPatterns: ['**/*.{js,css,html,svg,png,webp,woff2,webmanifest}'],
        navigateFallback: 'index.html',
        cleanupOutdatedCaches: true,
        // No runtime caching rules: the app never calls the network after install.
      },
      devOptions: { enabled: false },
    }),
  ],
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./src/test/setup.ts'],
    include: ['src/**/*.test.{ts,tsx}'],
    css: false,
  },
}));
