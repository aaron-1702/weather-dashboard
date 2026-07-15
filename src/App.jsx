import { useEffect, useRef, useState } from 'react'
import SearchBar from './components/SearchBar.jsx'
import CurrentWeatherCard from './components/CurrentWeatherCard.jsx'
import ForecastList from './components/ForecastList.jsx'
import FavoritesList from './components/FavoritesList.jsx'
import Loader from './components/Loader.jsx'
import { fetchForecast } from './lib/weatherApi.js'
import { useFavorites } from './hooks/useFavorites.js'
import { useGeolocation } from './hooks/useGeolocation.js'
import { getTheme, getWeatherMeta } from './lib/weatherCodes.js'

const DEFAULT_QUERY = 'Berlin'
const LAST_QUERY_KEY = 'weather-dashboard-last-query'
const FORECAST_DAYS = 3

function readLastQuery() {
  if (typeof window === 'undefined') return DEFAULT_QUERY
  try {
    return window.localStorage.getItem(LAST_QUERY_KEY) || DEFAULT_QUERY
  } catch {
    return DEFAULT_QUERY
  }
}

export default function App() {
  const [selectedQuery, setSelectedQuery] = useState(readLastQuery)
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const { favorites, toggle: toggleFavorite, remove: removeFavorite } =
    useFavorites()
  const { coords, error: geoError, loading: geoLoading, request: requestGeo } =
    useGeolocation()

  // Persist the last city so a refresh brings the user back.
  useEffect(() => {
    try {
      window.localStorage.setItem(LAST_QUERY_KEY, selectedQuery)
    } catch {
      // ignore quota errors
    }
  }, [selectedQuery])

  // Fetch whenever the query string changes.
  useEffect(() => {
   let cancelled = false
    setLoading(true)
    setError(null)
    fetchForecast(selectedQuery, FORECAST_DAYS)
      .then((json) => {
        if (!cancelled) setData(json)
      })
      .catch((err) => {
        if (cancelled) return
        setError(err.message)
        setData(null)
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [selectedQuery])

  // After geolocation resolves, switch the query to "lat,lon".
  const lastAppliedCoords = useRef(null)
  useEffect(() => {
    if (!coords) return
    if (
      lastAppliedCoords.current?.lat === coords.lat &&
      lastAppliedCoords.current?.lon === coords.lon
    )
      return
    lastAppliedCoords.current = coords
    setSelectedQuery(`${coords.lat},${coords.lon}`)
  }, [coords])

  // Dynamic gradient based on the current condition code.
  const meta = data ? getWeatherMeta(data.current.condition.code) : null
  const theme = meta ? getTheme(meta.category) : { from: '#1e3a8a', to: '#7c3aed' }
  const bgStyle = {
    backgroundImage: `linear-gradient(135deg, ${theme.from} 0%, ${theme.to} 100%)`,
    transition: 'background-image 0.9s ease-in-out',
    minHeight: '100vh',
  }

  function handleSelect(loc) {
    setSelectedQuery(loc.query || loc.name)
  }

  function handleToggleFavorite() {
    if (!data) return
    toggleFavorite({
      id: data.location.id ?? data.location.name,
      name: data.location.name,
      region: data.location.region,
      country: data.location.country,
    })
  }

  const isCurrentFavorite = data
    ? favorites.some((f) => f.id === (data.location.id ?? data.location.name))
    : false

  return (
    <div className="w-full" style={bgStyle}>
      <div className="mx-auto max-w-5xl px-4 sm:px-6 py-8 sm:py-14">
        <header className="mb-8 text-center text-white">
          <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight">
            🌤 Weather Dashboard
          </h1>
          <p className="text-white/70 mt-1 text-sm">
            Wetterdaten weltweit, powered by WeatherAPI.com
          </p>
        </header>

        <SearchBar onSelect={handleSelect} onLocateMe={requestGeo} />

        {(geoError || geoLoading) && (
          <div className="text-center mt-3 max-w-xl mx-auto text-sm">
            {geoLoading && (
              <span className="text-white/70">📍 Standort wird ermittelt…</span>
            )}
            {geoError && (
              <span className="text-white/90 bg-white/10 border border-white/20 rounded-xl px-4 py-2 inline-block">
                📍 {geoError}
              </span>
            )}
          </div>
        )}

        <FavoritesList
          favorites={favorites}
          onSelect={handleSelect}
          onRemove={removeFavorite}
        />

        <main className="mt-8 space-y-6">
          {loading && !data && <Loader />}

          {error && (
            <div className="bg-red-500/20 backdrop-blur border border-red-300/40 text-white rounded-2xl px-6 py-5 max-w-xl mx-auto shadow-lg">
              <div className="font-semibold mb-1 flex items-center gap-2">
                <span aria-hidden>⚠️</span> Konnte Wetter nicht laden
              </div>
              <div className="text-sm opacity-90 break-words">{error}</div>
              <div className="text-xs opacity-70 mt-3 leading-relaxed">
                Tipp: Erstelle eine <code className="bg-white/15 px-1 rounded">.env</code>{' '}
                Datei mit{' '}
                <code className="bg-white/15 px-1 rounded">WEATHER_API_KEY=…</code>
                . Auf Vercel: <em>Settings → Environment Variables</em>.
              </div>
            </div>
          )}

          {!loading && !error && data && (
            <>
              <CurrentWeatherCard
                data={data}
                isFavorite={isCurrentFavorite}
                onToggleFavorite={handleToggleFavorite}
              />
              <ForecastList days={data.forecast?.forecastday} />
            </>
          )}
        </main>

        <footer className="text-center text-white/60 text-xs mt-14">
          Daten via{' '}
          <a
            href="https://www.weatherapi.com/"
            target="_blank"
            rel="noreferrer"
            className="underline underline-offset-2 hover:text-white/90 transition"
          >
            WeatherAPI.com
          </a>
        </footer>
      </div>
    </div>
  )
}
