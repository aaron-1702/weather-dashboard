import { UvGauge, RainBars, WindBars, HumidityCloud } from './icons.jsx'

// 2×2 grid of "Today's Highlight" cards. Cards adapt to the same
// panel palette and reuse the artwork defined in icons.jsx.
export default function HighlightCards({ data }) {
  const current = data?.current ?? {}
  const forecast = data?.forecast?.forecastday ?? []

  // Build a 4-up rain probability series of the upcoming days. App
  // fetches `FORECAST_DAYS = 5` so indices [1,2,3,4] are valid; we
  // defensively clamp each value to 0..100.
  const rainSeries = [1, 2, 3, 4].map((offset) => {
    const day = forecast[offset]
    const raw = day?.day?.daily_chance_of_rain ?? 0
    return Math.max(0, Math.min(100, raw))
  })

  // Live wind speed + the timestamp at which the observation was made.
  const windKph = Math.round(current.wind_kph ?? 0)
  const windStamp = formatStamp(current.last_updated)

  const uvValue = Math.round(current.uv ?? 0)
  const uvRating = uvRatingFromValue(uvValue)
  const humidity = current.humidity ?? 0

  return (
    <section
      className="rounded-[28px] bg-panel p-6 sm:p-7 ring-1 ring-line/60 shadow-xl"
      aria-label="Today's Highlight"
    >
      <h2 className="text-[22px] font-semibold text-cream">Today's Highlight</h2>

      <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Card title="Chances of Rain">
          <div className="flex h-32 items-center justify-center overflow-hidden">
            <RainBars
              values={rainSeries}
              className="h-28 w-full max-w-[180px] sm:max-w-[200px]"
            />
          </div>
          <Caption>
            Highest expected{' '}
            <span className="text-lime">{Math.max(0, ...rainSeries)}%</span> this week
          </Caption>
        </Card>

        <Card title="UV Index">
          <div className="flex h-32 items-center justify-between gap-2">
            <UvGauge value={uvValue} className="h-28 w-36" />
            <div className="flex flex-col text-right">
              <span className="text-[28px] font-semibold text-cream">
                {uvValue}/<span className="text-muted text-[18px]">10</span>
              </span>
              <span className="text-[13px] text-lime">{uvRating}</span>
            </div>
          </div>
        </Card>

        <Card title="Wind Status">
          <div className="flex h-28 items-center">
            <WindBars className="h-24 w-full" />
          </div>
          <Caption>
            Wind speed{' '}
            <span className="text-lime">{windKph} km/h</span>{' '}
            {current.wind_dir ? `· ${current.wind_dir}` : ''}
            {windStamp && (
              <>
                {' '}
                · observed <span className="text-cream-dim">{windStamp}</span>
              </>
            )}
          </Caption>
        </Card>

        <Card title="Humidity">
          <div className="flex h-32 items-center justify-center">
            <HumidityCloud value={humidity} className="h-28 w-32" />
          </div>
          <Caption>
            {humidity >= 70
              ? 'Feels humid today'
              : humidity >= 40
              ? 'Comfortable humidity'
              : 'Air is dry'}
          </Caption>
        </Card>
      </div>
    </section>
  )
}

function Card({ title, children }) {
  return (
    <div className="rounded-2xl bg-panel-2 p-4 ring-1 ring-line/60">
      <p className="text-[13px] font-medium text-muted">{title}</p>
      <div className="mt-2">{children}</div>
    </div>
  )
}

function Caption({ children }) {
  return <p className="mt-2 text-[11px] text-faint">{children}</p>
}

// Map a UV index value onto the standard 5-step rating used by
// weather services: Low (0-2), Moderate (3-5), High (6-7), Very High
// (8-10), Extreme (11+).
function uvRatingFromValue(uv) {
  if (uv == null) return '—'
  if (uv <= 2) return 'Low'
  if (uv <= 5) return 'Moderate'
  if (uv <= 7) return 'High'
  if (uv <= 10) return 'Very High'
  return 'Extreme'
}

// Trim "2024-05-12 14:30" down to just the 24-hour time portion. Falls
// back to null when the API doesn't provide a timestamp.
function formatStamp(last) {
  if (!last) return null
  const m = String(last).match(/(\d{1,2}):(\d{2})/)
  return m ? `${m[1]}:${m[2]}` : null
}
