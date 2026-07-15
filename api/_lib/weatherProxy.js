// Shared weather-fetching logic used by both the Vercel serverless function
// (/api/weather) AND the Vite dev middleware (vite.config.js). Centralizes
// API-key handling, error normalisation and WeatherAPI URL construction.

const BASE = 'https://api.weatherapi.com/v1'

const VALID_TYPES = new Set(['search', 'current', 'forecast'])

export async function fetchWeather({ type = 'forecast', q = 'Berlin', days = 3 } = {}) {
  if (!VALID_TYPES.has(type)) {
    const err = new Error(`Unbekannter type: ${type}`)
    err.status = 400
    throw err
  }
  if (!q || !String(q).trim()) {
    const err = new Error('Parameter "q" (Ort) fehlt.')
    err.status = 400
    throw err
  }

  const apiKey = process.env.WEATHER_API_KEY
  if (!apiKey) {
    const err = new Error(
      'WEATHER_API_KEY ist nicht gesetzt. Lege eine .env Datei mit WEATHER_API_KEY=… an (lokal) oder hinterlege die Variable in den Vercel-Projekt-Einstellungen.'
    )
    err.status = 500
    throw err
  }

  const endpoint =
    type === 'search'
      ? 'search.json'
      : type === 'current'
        ? 'current.json'
        : 'forecast.json'

  const params = new URLSearchParams({ key: apiKey, q, aqi: 'no' })
  if (type === 'forecast') {
    // WeatherAPI free tier caps forecast at 3 days.
    params.set('days', String(Math.min(Math.max(parseInt(days, 10) || 3, 1), 3)))
  }
  if (type === 'search') params.set('lang', 'de')

  const url = `${BASE}/${endpoint}?${params.toString()}`

  let response
  try {
    response = await fetch(url)
  } catch (networkError) {
    const err = new Error(`Wetter-API nicht erreichbar: ${networkError.message}`)
    err.status = 502
    throw err
  }

  if (!response.ok) {
    let body
    try {
      body = await response.json()
    } catch {
      body = null
    }
    const message = body?.error?.message || response.statusText || 'Unbekannter API-Fehler'
    const err = new Error(message)
    err.status = response.status
    throw err
  }

  return response.json()
}

// Adapter for plain Node http-style handlers (used by Vite dev middleware
// and Vercel serverless functions both).
export function createHttpHandler() {
  return async function handler(req, res) {
    try {
      // Works for both Vercel (req.query) and a parsed URL for the dev middleware.
      let type, q, days
      if (req.query) {
        type = req.query.type
        q = req.query.q
        days = req.query.days
      } else {
        const url = new URL(req.url, 'http://localhost')
        type = url.searchParams.get('type')
        q = url.searchParams.get('q')
        days = url.searchParams.get('days')
      }

      const data = await fetchWeather({
        type: type || 'forecast',
        q: q || 'Berlin',
        days: Number(days) || 3,
      })

      // Cache on Vercel CDN for 10 min, allow stale up to 24h.
      if (typeof res.setHeader === 'function') {
        res.setHeader('Cache-Control', 's-maxage=600, stale-while-revalidate=86400')
      }

      send(res, 200, data)
    } catch (err) {
      send(res, err.status || 500, { error: { message: err.message } })
    }
  }
}

function send(res, status, payload) {
  res.statusCode = status
  res.setHeader?.('Content-Type', 'application/json')
  if (typeof res.status === 'function') {
    // Vercel / Express signature
    res.status(status).json(payload)
    return
  }
  res.end(JSON.stringify(payload))
}
