import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  // Relative paths, so the build works at any address, including a subfolder.
  base: './',
  plugins: [
    react(),
    VitePWA({
      registerType: 'prompt',
      includeManifestIcons: false,
      workbox: {
        // Everything, photos included, is stored on the first visit. That is what makes offline work.
        globPatterns: ['**/*.{js,css,html,woff2,png,jpg}'],
        maximumFileSizeToCacheInBytes: 10 * 1024 * 1024,
      },
      manifest: {
        id: './',
        name: 'Daily Movement',
        short_name: 'Movement',
        description: 'A personal training guide and tracker.',
        display: 'standalone',
        orientation: 'any',
        background_color: '#f3f5f2',
        theme_color: '#f3f5f2',
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
    }),
  ],
  test: { include: ['tests/**/*.test.ts'], setupFiles: ['tests/setup.ts'] },
})
