import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Absolute site URL for link-preview tags (og:image must be absolute for most scrapers).
// Set SITE_URL when building, e.g. SITE_URL=https://my-portfolio.vercel.app — on Vercel
// the production domain is picked up automatically.
const SITE_URL = (
  process.env.SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : '')
).replace(/\/$/, '')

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
