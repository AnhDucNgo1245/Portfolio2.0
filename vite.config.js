import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Absolute site URL for link-preview tags (og:image must be absolute for most scrapers).
// Override with SITE_URL when building for another host.
const SITE_URL = (process.env.SITE_URL || 'https://www.thedarkduck.id.vn').replace(/\/$/, '')

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [
    react(),
    {
      name: 'site-url',
      transformIndexHtml: (html) => html.replaceAll('%SITE_URL%', SITE_URL),
    },
  ],
  build: {
    // three.js lives in its own lazily-loaded chunk
    chunkSizeWarningLimit: 650,
  },
})
