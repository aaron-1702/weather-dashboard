import { WeatherIcon } from './icons.jsx'

// "Today / Week" panel: 5-up hourly tiles + sunrise/sunset side column
// + a Tomorrow teaser card underneath.
export default function ForecastList({ days, nowHour = null }) {
  if (!days || days.length === 0) return null

  const todayHourly = days[0]?.hour ?? []
  const todayAstro = days[0]?.astro ?? {}
  const tomorrow = days[1]

  // Pick five sequential hourly slots starting at the city's local
  // hour. The hour comes from the API's `last_updated` field, not from
  // `new Date().getHours()` — that way the row aligns with the city's
  // clock even when the device is in a different timezone.
  const hourly = pickHourlySlots(todayHourly, 5, nowHour)

  return (
    <section
      className="rounded-[28px] bg-panel p-6 sm:p-7 ring-1 ring-line/60 shadow-xl"
      aria-label="Today and upcoming week"
    >
      <h2 className="text-[22px] font-semibold text-cream">Today / Week</h2>

      <div className="mt-5 flex flex-col gap-5 xl:flex-row xl:items-stretch">
        {/* Hourly tile row */}
        <div className="flex flex-1 gap-2 overflow-x-auto pb-1 scroll-thin">
          {hourly.map((slot, idx) => (
            <HourTile key={slot.timeEpoch ?? idx} slot={slot} />
          ))}
        </div>

        {/* Sunrise / Sunset / Day length panel */}
        <aside className="rounded-2xl bg-panel-2 p-4 ring-1 ring-line/60 xl:w-56">
          <Row label="Sunrise" value={todayAstro.sunrise} suffix="AM" />
          <Row label="Sunset" value={todayAstro.sunset} suffix="PM" />
          <Row label="Day Length" value={dayLength(todayAstro)} />
        </aside>
      </div>

      {/* Tomorrow teaser */}
      {tomorrow && <TomorrowCard day={tomorrow} />}
    </section>
  )
}

function HourTile({ slot }) {
  const time = formatHourLabel(slot.time)
  const temp = Math.round(slot.temp_c)
  const code = slot.condition?.code
  return (
    <div className="flex min-w-[68px] flex-1 flex-col items-center gap-2 rounded-2xl bg-panel-2 px-3 py-3 ring-1 ring-line/60">
      <span className="text-[12px] text-muted">{time}</span>
      <WeatherIcon code={code} className="h-7 w-7" />
      <span className="text-[18px] font-medium text-cream">{temp}°</span>
    </div>
  )
}

function Row({ label, value, suffix }) {
  return (
    <div className="border-b border-line/40 py-2 last:border-b-0 last:pb-0 first:pt-0">
      <p className="text-[12px] text-muted">{label}</p>
      <p className="mt-1 text-[18px] font-medium text-cream">
        {value || '—'}
        {suffix && <span className="ml-1 text-[11px] text-muted">{suffix}</span>}
      </p>
    </div>
  )
}

function TomorrowCard({ day }) {
  const date = parseLocalDate(day.date)
  const weekday = date.toLocaleDateString('en-US', { weekday: 'long' })
  const min = Math.round(day.day.mintemp_c)
  const max = Math.round(day.day.maxtemp_c)
  const code = day.day.condition?.code
  return (
    <div className="mt-5 flex items-center justify-between rounded-2xl bg-panel-2 px-5 py-4 ring-1 ring-line/60">
      <div>
        <p className="text-[15px] font-medium text-cream">{weekday}</p>
        <p className="text-[11px] text-muted">{formatCondition(day.day.condition?.text)}</p>
      </div>
      <div className="flex items-center gap-3">
        <span className="text-[12px] text-muted">
          {min}° / <span className="text-cream">{max}°</span>
        </span>
        <WeatherIcon code={code} className="h-9 w-9" />
      </div>
    </div>
  )
}

/* ─── helpers ────────────────────────────────────────────────────────── */

// Choose `count` hourly entries starting at `nowHour`. Falls back to
// the first non-empty slot if the hour is missing.
function pickHourlySlots(hourly, count, nowHour) {
  if (!hourly.length) return []
  let start = 0
  if (nowHour != null) {
    const idx = hourly.findIndex((h) => {
      const hourFromApi = Number(String(h.time || '').slice(11, 13))
      return hourFromApi === nowHour
    })
    if (idx >= 0) start = idx
  }
  const out = []
  for (let i = 0; i < count; i++) {
    out.push(hourly[start + i] || hourly[hourly.length - 1])
  }
  return out
}

function formatHourLabel(time) {
  if (!time) return 'Now'
  const raw = String(time).slice(11, 16)
  if (!raw) return 'Now'
  const [hStr] = raw.split(':')
  const h = Number(hStr)
  if (Number.isNaN(h)) return 'Now'
  if (h === 0) return '12AM'
  if (h === 12) return '12PM'
  const period = h < 12 ? 'AM' : 'PM'
  const display = ((h + 11) % 12) + 1
  return `${display}${period}`
}

function parseLocalDate(s) {
  return new Date(s + 'T00:00:00')
}

function formatCondition(text) {
  if (!text) return '—'
  return text
    .toLowerCase()
    .replace(/(^\w|\s\w)/g, (m) => m.toUpperCase())
}

// Compute the difference between sunset and sunrise for the day length
// label (e.g. "13 hr 2 min"). Strings like "06:05 AM" round-trip
// cleanly through a regex-based parse.
function dayLength(astro = {}) {
  if (!astro.sunrise || !astro.sunset) return '—'
  const rise = parseTime12(astro.sunrise)
  const set = parseTime12(astro.sunset)
  if (rise == null || set == null) return '—'
  const minutes = ((set - rise) + 24 * 60) % (24 * 60)
  const hrs = Math.floor(minutes / 60)
  const mins = minutes % 60
  return `${hrs} hr ${mins} min`
}

function parseTime12(text) {
  const m = text.match(/(\d{1,2}):(\d{2})\s*(AM|PM)/i)
  if (!m) return null
  let h = Number(m[1])
  const min = Number(m[2])
  const period = m[3].toUpperCase()
  if (period === 'PM' && h !== 12) h += 12
  if (period === 'AM' && h === 12) h = 0
  return h * 60 + min
}

// Map WeatherAPI condition codes onto our small icon set lives in
// `icons.jsx` as the module-scoped `WeatherIcon` component. Keeping
// the picker inside icons.jsx avoids reassigning a new component
// reference per render — which would fail the
// `react-hooks/static-components` lint rule.
