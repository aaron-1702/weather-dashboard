import { getWeatherMeta } from '../lib/weatherCodes.js'

export default function ForecastList({ days }) {
  if (!days || days.length === 0) return null

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
      {days.map((day) => {
        const meta = getWeatherMeta(day.day.condition.code)
        const date = new Date(day.date + 'T00:00:00')
        const weekday = date.toLocaleDateString('de-DE', {
          weekday: 'short',
        })
        const dayNum = date.toLocaleDateString('de-DE', {
          day: '2-digit',
          month: '2-digit',
        })
        const maxTemp = Math.round(day.day.maxtemp_c)
        const minTemp = Math.round(day.day.mintemp_c)
        const range = Math.max(1, maxTemp - minTemp)

        return (
          <div
            key={day.date}
            className="bg-white/15 backdrop-blur-lg border border-white/25 rounded-2xl p-5 text-white shadow-lg hover:bg-white/20 transition"
          >
            <div className="flex items-center justify-between mb-3">
              <div>
                <div className="font-semibold capitalize">{weekday}</div>
                <div className="text-xs text-white/70">{dayNum}</div>
              </div>
              <div className="text-4xl drop-shadow">{meta.icon}</div>
            </div>

            <div className="text-sm text-white/80 mb-3 min-h-10">
              {meta.de}
            </div>

            <div className="flex items-baseline gap-3 mb-2 tabular-nums">
              <div className="text-2xl font-light">{maxTemp}°</div>
              <div className="text-base text-white/60">{minTemp}°</div>
            </div>

            {/* Mini temperature range visualization */}
            <div className="h-1.5 bg-white/15 rounded-full overflow-hidden mb-3">
              <div
                className="h-full bg-gradient-to-r from-sky-300 to-amber-300 rounded-full"
                style={{
                  width: `${Math.min(100, 60 + range * 2)}%`,
                  marginLeft: `${Math.max(0, 20 - minTemp)}%`,
                }}
              />
            </div>

            <div className="pt-3 border-t border-white/10 grid grid-cols-3 gap-1 text-xs text-white/70 tabular-nums">
              <div title="Regenwahrscheinlichkeit">
                💧 {day.day.daily_chance_of_rain ?? 0}%
              </div>
              <div title="Max. Wind">💨 {Math.round(day.day.maxwind_kph ?? 0)}</div>
              <div title="UV-Index">☀️ UV {day.day.uv ?? 0}</div>
            </div>
          </div>
        )
      })}
    </div>
  )
}
