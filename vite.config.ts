import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig(({ command, isPreview }) => ({
  base: command === 'build' || isPreview ? '/gigglemoji/' : '/',
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      injectRegister: 'auto',
      includeAssets: ['fluent/*.png', 'fluent/anim/*.webp', 'sfx/*.mp3', 'icons/*.png'],
      manifest: {
        name: "Uncle Honzi's Gigglemoji",
        short_name: 'Gigglemoji',
        description: 'Make your own emojis and stickers.',
        display: 'standalone',
        orientation: 'portrait',
        background_color: '#ffd9ee',
        theme_color: '#ff2d95',
        start_url: '.',
        scope: '.',
        icons: [
          { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icons/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,png,webp,mp3,svg,woff2,webmanifest}'],
        maximumFileSizeToCacheInBytes: 5 * 1024 * 1024,
        navigateFallback: 'index.html',
      },
    }),
  ],
}));
