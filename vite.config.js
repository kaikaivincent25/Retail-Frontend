import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      manifest: {
        name: 'RIS',
        short_name: 'RIS',
        description: 'Retail Information System',
        theme_color: '#0f766e',
        background_color: '#ffffff',
        display: 'standalone',
        start_url: '/',
        icons: [
          { src: 'pwa-192x192.png', sizes: '192x192', type: 'image/png' },
          { src: 'pwa-512x512.png', sizes: '512x512', type: 'image/png' },
          { src: 'pwa-512x512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }
        ]
      },
      // API calls are intentionally not intercepted by Workbox. IndexedDB
      // provides the app's offline catalogue, while Axios owns backend
      // timeouts/retries. This prevents an unreachable Render host from
      // becoming an uncaught Workbox `no-response` error when no API cache
      // entry exists.
    })
  ]
})
