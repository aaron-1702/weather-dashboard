// Thin frontend wrapper around our /api/weather endpoint. All fetch calls
// stay on our serverless function so the WeatherAPI key never ships to the
// browser bundle.

const API_PATH = '/api/weather'

export async function searchCities(query) {
  if (!query || query.length < 2) return []
  const params = new URLSearchParams({ type: 'search', q: query })
  const res = await fetch(`${API_PATH}?${params}`)
  if (!res.ok) {
    throw new Error('Stadtsuche fehlgeschlagen')
  }
  const data = await res.json()
  return Array.isArray(data) ? data : []
}

export async function fetchForecast(query, days = 3) {
  if (!query || !String(query).trim()) {
    throw new Error('Kein Ort angegeben')
  }
  const params = new URLSearchParams({
    type: 'forecast',
    q: query,
    days: String(days),
  })
  const res = await fetch(`${API_PATH}?${params}`)
  if (!res.ok) {
    let body
    try {
      body = await res.json()
    } catch {
      body = null
    }
    const message = body?.error?.message || `HTTP ${res.status}`
    throw new Error(message)
  }
  return res.json()
}
