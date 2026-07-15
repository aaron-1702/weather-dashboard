import { getWeatherMeta } from '../lib/weatherCodes.js'

function formatLocaltime(localtime) {
  if (!localtime) return null
  const [datePart, timePart] = localtime.split(' ')
  if (!datePart) return timePart || null
  try {
    const d = new Date(localtime.replace(' ', 'T'))
    if (Number.isNaN(d.getTime())) return null
    const weekday = d.toLocaleDateString('de-DE', { weekday: 'long' })
    const dayMonth = d.toLocaleDateString('de-DE', {
      day: '2-digit',
      month: 'long',
    })
    return { weekday, dayMonth, time: timePart }
  } catch {
    return null
  }
}

export default function CurrentWeatherCard({
  data,
  isFavorite,
  onToggleFavorite,
}) {
  if (!data) return null

  const { current, location, forecast } = data
  const meta = getWeatherMeta(current.condition.code)
  const isDay = current.is_day === 1
  const time = formatLocaltime(location.localtime)
  const astro = forecast?.forecastday?.[0]?.astro

  return (
    <div className="bg-white/15 backdrop-blur-lg border border-white/25 rounded-3xl shadow-2xl p-6 sm:p-8 text-white">
      <div className="flex items-start justify-between gap-4 mb-6">
        <div className="min-w-0">
          <h2 className="text-2xl sm:text-3xl font-semibold truncate">
            {location.name}
          </h2>
          <p className="text-white/80 truncate">
            {location.region ? `${location.region}, ` : ''}
            {location.country}
          </p>
          {time && (
            <p className="text-white/60 text-sm mt-1">
              {time.weekday}, {time.dayMonth} · {time.time}
            </p>
          )}
        </div>
        <button
          type="button"
          onClick={onToggleFavorite}
          className="text-3xl active:scale-90 transition hover:scale-110 leading-none"
          aria-label={isFavorite ? 'Aus Favoriten entfernen' : 'Zu Favoriten hinzufügen'}
          title={isFavorite ? 'Aus Favoriten entfernen' : 'Zu Favoriten hinzufügen'}
        >
          <span aria-hidden style={{ color: isFavorite ? '#fde047' : 'rgba(255,255,255,0.7)' }}>
            {isFavorite ? '★' : '☆'}
          </span>
        </button>
      </div>

      <div className="flex items-center justify-between gap-4 mb-6">
        <div>
          <div className="text-6xl sm:text-7xl font-light leading-none tabular-nums">
            {Math.round(current.temp_c)}
            <span className="text-3xl sm:text-4xl align-top">°C</span>
          </div>
          <div className="text-white/70 mt-2">
            Gefühlt {Math.round(current.feelslike_c)}°C
          </div>
        </div>
        <div className="text-6xl sm:text-7xl leading-none drop-shadow-lg">
          {meta.icon}
        </div>
      </div>

      <div className="text-lg sm:text-xl text-white/90 mb-6">{meta.de}</div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Stat label="💧 Luftfeuchte" value={`${current.humidity ?? '–'}%`} />
        <Stat label="💨 Wind" value={`${Math.round(current.wind_kph ?? 0)} km/h`} />
        <Stat label="🧭 Richtung" value={current.wind_dir || '–'} />
        <Stat label="☀️ UV-Index" value={current.uv ?? '–'} />
        <Stat label="👁️ Sichtweite" value={`${current.vis_km ?? '–'} km`} />
        <Stat label="🔽 Druck" value={`${current.pressure_mb ?? '–'} hPa`} />
        <Stat label="🌅 Sonnenaufgang" value={astro?.sunrise || '–'} />
        <Stat label="🌇 Sonnenuntergang" value={astro?.sunset || '–'} />
      </div>

      <div className="mt-4 text-white/70 text-sm">
        {isDay ? '☀️ Tag' : '🌙 Nacht'}
        {current.cloud !== undefined ? ` · Wolken ${current.cloud}%` : ''}
      </div>
    </div>
  )
}

function Stat({ label, value }) {
  return (
    <div className="bg-white/10 rounded-xl px-4 py-3 border border-white/10">
      <div className="text-xs text-white/70 leading-tight">{label}</div>
      <div className="text-base font-medium mt-1 tabular-nums">{value}</div>
    </div>
  )
}
