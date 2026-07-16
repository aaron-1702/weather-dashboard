import { useEffect, useRef, useState } from 'react'
import Sidebar from './components/Sidebar.jsx'
import TopHeader from './components/TopHeader.jsx'
import SidebarPopover from './components/SidebarPopover.jsx'
import CurrentWeatherCard from './components/CurrentWeatherCard.jsx'
import HighlightCards from './components/HighlightCards.jsx'
import ForecastList from './components/ForecastList.jsx'
import OtherCities from './components/OtherCities.jsx'
import Loader from './components/Loader.jsx'
import { fetchForecast } from './lib/weatherApi.js'
import { useFavorites } from './hooks/useFavorites.js'
import { useGeolocation } from './hooks/useGeolocation.js'
import {
  LAST_QUERY_KEY,
  LAST_UNIT_KEY,
  FAVORITES_KEY,
} from './lib/storageKeys.js'

const DEFAULT_QUERY = 'Kathmandu'
const FORECAST_DAYS = 5 // today + 4 future days so the rain chart has 4 bars

function readLastQuery() {
  if (typeof window === 'undefined') return DEFAULT_QUERY
  try {
    return window.localStorage.getItem(LAST_QUERY_KEY) || DEFAULT_QUERY
  } catch {
    return DEFAULT_QUERY
  }
}

function readLastUnit() {
  if (typeof window === 'undefined') return 'C'
  try {
    const v = window.localStorage.getItem(LAST_UNIT_KEY)
    return v === 'F' || v === 'C' ? v : 'C'
  } catch {
    return 'C'
  }
}

// WeatherAPI's `last_updated` is in the *city's* local timezone
// (e.g. "2024-05-12 14:30"). We slice the hour part so hourly tiles
// align with the city clock, not the device clock.
function hourFromLastUpdated(last) {
  if (!last) return null
  const m = String(last).slice(11, 13)
  const n = Number(m)
  return Number.isFinite(n) ? n : null
}

export default function App() {
  const [selectedQuery, setSelectedQuery] = useState(readLastQuery)
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [unit, setUnit] = useState(readLastUnit)
  // 'settings' | 'alerts' | null — what (if any) popover the sidebar
  // toggled open. Drives the floating panel and is the source of
  // truth for the sidebar icon highlight when a popover is open.
  const [popover, setPopover] = useState(null)
  // Last navigation action (apps | locations | weather). The sidebar
  // highlight falls back to this key whenever no popover is open.
  const [lastNav, setLastNav] = useState(null)

  const { favorites, toggle: toggleFavorite } = useFavorites()
  const { coords, error: geoError, loading: geoLoading, request: requestGeo } =
    useGeolocation()

  // Persist last city + unit so a refresh feels continuous.
  useEffect(() => {
    try {
      window.localStorage.setItem(LAST_QUERY_KEY, selectedQuery)
    } catch {
      /* localStorage unavailable — fail silently */
    }
  }, [selectedQuery])

  useEffect(() => {
    try {
      window.localStorage.setItem(LAST_UNIT_KEY, unit)
    } catch {
      /* localStorage unavailable — fail silently */
    }
  }, [unit])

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

  const isCurrentFavorite = data
    ? favorites.some((f) => f.id === (data.location.id ?? data.location.name))
    : false

  // Source of truth for the "current local hour" used to align the
  // hourly tile row with the city's clock rather than the device.
  const nowHour = data ? hourFromLastUpdated(data.current?.last_updated) : null

  function handleSelect(loc) {
    setSelectedQuery(loc.query || loc.name)
  }

  function handleToggleFavorite() {
    if (!data) return
    const { current, location } = data
    toggleFavorite(
      {
        id: location.id ?? location.name,
        name: location.name,
        region: location.region,
        country: location.country,
      },
      {
        temp_c: current.temp_c,
        condition: {
          text: current.condition?.text ?? '',
          code: current.condition?.code ?? null,
        },
        updatedAt: current.last_updated,
      }
    )
  }

  function showAllCities() {
    const input = document.querySelector('input[role="combobox"]')
    if (input) input.focus()
  }

  // Smoothly scroll a section into view. Sections identify themselves
  // via `data-section="…"` attributes so we don't need to forward refs
  // through every child component.
  function scrollToSection(key) {
    if (typeof document === 'undefined') return
    const el = document.querySelector(`[data-section="${key}"]`)
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }

  function handleResetDefaults() {
    try {
      window.localStorage.removeItem(LAST_QUERY_KEY)
    } catch {
      /* ignore */
    }
    setSelectedQuery(DEFAULT_QUERY)
    setPopover(null)
  }

  // Single entry point for sidebar clicks. The two popover-style
  // actions (alerts, settings) toggle their own panel; the navigation
  // actions (apps, locations, weather) record themselves in `lastNav`
  // so the sidebar highlight tracks the user's last *nav* action when
  // no popover is open.
  function handleSidebarAction(action) {
    switch (action) {
      case 'apps':
        setLastNav('apps')
        setPopover(null)
        if (typeof window !== 'undefined') {
          window.scrollTo({ top: 0, behavior: 'smooth' })
        }
        break
      case 'locations':
        setLastNav('locations')
        setPopover(null)
        scrollToSection('othercities')
        break
      case 'weather':
        setLastNav('weather')
        setPopover(null)
        scrollToSection('weather')
        break
      case 'alerts':
        setPopover((p) => (p === 'alerts' ? null : 'alerts'))
        break
      case 'settings':
        setPopover((p) => (p === 'settings' ? null : 'settings'))
        break
      case 'logout':
        if (
          typeof window !== 'undefined' &&
          window.confirm('Alle Präferenzen zurücksetzen?')
        ) {
          try {
            window.localStorage.removeItem(LAST_QUERY_KEY)
            window.localStorage.removeItem(LAST_UNIT_KEY)
            window.localStorage.removeItem(FAVORITES_KEY)
          } catch {
            /* ignore */
          }
          window.location.reload()
        }
        break
      default:
        setPopover(null)
    }
  }

  // Sidebar highlight: open popover wins; otherwise the last nav
  // action; falls back to 'apps' so the dashboard icon lights up on
  // first paint.
  const sidebarActive = popover ?? lastNav ?? 'apps'

  return (
    <div className="flex min-h-screen bg-canvas text-cream">
      <Sidebar
        favoriteCount={favorites.length}
        onAction={handleSidebarAction}
        active={sidebarActive}
      />

      <div className="flex w-full min-w-0 flex-col">
        <TopHeader onSelect={handleSelect} onLocateMe={requestGeo} />

        <SidebarPopover
          type={popover}
          onClose={() => setPopover(null)}
          unit={unit}
          onUnitChange={setUnit}
          data={data}
          onResetDefaults={handleResetDefaults}
        />

        <main className="flex-1 px-4 pb-10 sm:px-6">
          {(geoError || geoLoading) && (
            <div className="mt-4 max-w-2xl text-[13px]">
              {geoLoading && (
                <span className="text-muted">📍 Standort wird ermittelt…</span>
              )}
              {geoError && (
                <span className="inline-block rounded-2xl bg-panel-2 px-4 py-2 text-cream-dim ring-1 ring-line">
                  📍 {geoError}
                </span>
              )}
            </div>
          )}

          {loading && !data && <Loader />}

          {error && (
            <div className="mt-6 max-w-xl rounded-2xl border border-orange/40 bg-panel-2 px-6 py-5 text-cream shadow-xl">
              <div className="mb-1 flex items-center gap-2 font-semibold">
                <span aria-hidden>⚠️</span> Konnte Wetter nicht laden
              </div>
              <div className="break-words text-sm opacity-90">{error}</div>
              <div className="mt-3 text-xs leading-relaxed text-muted">
                Tipp: Erstelle eine <code className="bg-canvas-2 px-1 rounded">.env</code>{' '}
                Datei mit{' '}
                <code className="bg-canvas-2 px-1 rounded">WEATHER_API_KEY=…</code>.
              </div>
            </div>
          )}

          {!loading && !error && data && (
            <div className="mt-6 grid grid-cols-1 gap-5 xl:grid-cols-[1.05fr_1fr]">
              {/* Left column */}
              <div className="flex flex-col gap-5">
                <div data-section="weather" className="scroll-mt-20">
                  <CurrentWeatherCard
                    data={data}
                    isFavorite={isCurrentFavorite}
                    onToggleFavorite={handleToggleFavorite}
                    unit={unit}
                    onUnitChange={setUnit}
                  />
                </div>
                <div data-section="todayweek" className="scroll-mt-20">
                  <ForecastList
                    days={data.forecast?.forecastday}
                    nowHour={nowHour}
                  />
                </div>
              </div>

              {/* Right column */}
              <div className="flex flex-col gap-5">
                <div data-section="highlights" className="scroll-mt-20">
                  <HighlightCards data={data} />
                </div>
                <div data-section="othercities" className="scroll-mt-20">
                  <OtherCities
                    favorites={favorites}
                    onSelect={handleSelect}
                    onShowAll={showAllCities}
                  />
                </div>
              </div>
            </div>
          )}

          <footer className="mt-10 text-center text-[11px] text-faint">
            Daten via{' '}
            <a
              href="https://www.weatherapi.com/"
              target="_blank"
              rel="noreferrer"
              className="underline underline-offset-2 hover:text-muted transition"
            >
              WeatherAPI.com
            </a>
          </footer>
        </main>
      </div>
    </div>
  )
}
