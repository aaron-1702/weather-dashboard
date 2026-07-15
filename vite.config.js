// Vite config: Tailwind v4 + dev middleware that proxies /api/weather to
// WeatherAPI directly so `npm run dev` works without the Vercel CLI. The
// shared handler is imported from api/_lib/weatherProxy.js, ensuring dev and
// production share identical logic.

import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { createHttpHandler } from './api/_lib/weatherProxy.js'

export default defineConfig(({ mode }) => {
  // Load .env so WEATHER_API_KEY is available to the dev middleware via
  // process.env. (`import.meta.env.VITE_*` is only for client code.)
  const env = loadEnv(mode, process.cwd(), '')
  if (env.WEATHER_API_KEY && !process.env.WEATHER_API_KEY) {
    process.env.WEATHER_API_KEY = env.WEATHER_API_KEY
  }

  return {
    plugins: [
      tailwindcss(),
      react(),
      {
        name: 'weather-api-dev-middleware',
        apply: 'serve',
        configureServer(server) {
          server.middlewares.use('/api/weather', createHttpHandler())
        },
      },
    ],
  }
})
