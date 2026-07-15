// Vercel Serverless Function: /api/weather
// Handles ?type=search|current|forecast&q=…&days=… and forwards to
// WeatherAPI.com. The API key lives in process.env.WEATHER_API_KEY and is
// never exposed to the browser.

import { createHttpHandler } from './_lib/weatherProxy.js'

export default createHttpHandler()
