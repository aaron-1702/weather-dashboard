import { useState } from 'react'
import { WeatherIcon, WaveIcon } from './icons.jsx'

// "Other Cities" panel. Shows up to two preview cards pulled from the
// user's favourites list. The "Show All" pill reveals the full list
// inline since we don't have a dedicated route.
export default function OtherCities({ favorites = [], onSelect, onShowAll }) {
  const [expanded, setExpanded] = useState(false)
  // Empty-state tests need two cards; the design shows two preview
  // cards which double as the "Show All" anchor.
  const preview = expanded ? favorites : favorites.slice(0, 2)

  function handleShowAll() {
    if (favorites.length > 2) {
      setExpanded(true)
    }
    onShowAll?.()
  }

  return (
    <section
      className="rounded-[28px] bg-panel p-6 sm:p-7 ring-1 ring-line/60 shadow-xl"
      aria-label="Other Cities"
    >
      <div className="flex items-center justify-between">
        <h2 className="text-[22px] font-semibold text-cream">Other Cities</h2>
        <button
          type="button"
          onClick={handleShowAll}
          disabled={favorites.length <= 2}
          aria-disabled={favorites.length <= 2}
          className="rounded-full bg-pill-strong px-4 py-1.5 text-[13px] font-medium text-cream transition hover:bg-pill focus-glow disabled:opacity-50 disabled:cursor-not-allowed"
          aria-label="Alle Städte anzeigen"
        >
          {expanded ? 'Hide' : 'Show All'}
        </button>
      </div>

      <div
        className={[
          'mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2',
          expanded ? 'lg:grid-cols-2' : '',
        ].join(' ')}
      >
        {preview.length === 0 ? (
          <EmptyState />
        ) : (
          preview.map((f) => <CityCard key={f.id} city={f} onSelect={onSelect} />)
        )}
      </div>
    </section>
  )
}

function EmptyState() {
  return (
    <div className="col-span-full flex items-center justify-between rounded-2xl bg-panel-2 px-5 py-4 ring-1 ring-line/60">
      <div>
        <p className="text-[15px] font-medium text-cream">No cities yet</p>
        <p className="text-[11px] text-muted">
          Tippe auf das ⭐ einer Stadt, um sie hier zu speichern.
        </p>
      </div>
    </div>
  )
}

function CityCard({ city, onSelect }) {
  // Render from the snapshot the hook persisted — never invent values.
  // Older favourites without a snapshot fall back to a calm "—"
  // placeholder so the card stays honest.
  const snap = city.snapshot
  const tempC = typeof snap?.temp_c === 'number' ? Math.round(snap.temp_c) : null
  const conditionText = snap?.condition?.text || null
  const code = snap?.condition?.code ?? null

  return (
    <button
      type="button"
      onClick={() => onSelect?.({ ...city, query: city.name })}
      className="group flex items-center justify-between rounded-2xl bg-panel-2 px-5 py-4 text-left ring-1 ring-line/60 transition hover:bg-pill focus-glow"
    >
      <div>
        <p className="text-[20px] font-medium text-cream group-hover:text-lime">
          {city.name}
        </p>
        <p className="text-[11px] text-muted">
          {conditionText ? titleCase(conditionText) : 'No data yet'}
        </p>
      </div>
      <div className="flex flex-col items-end">
        <span className="text-[22px] font-semibold text-cream">
          {tempC != null ? `${tempC}°` : '—'}
        </span>
        {snap ? (
          <WeatherIcon code={code} className="mt-1 h-7 w-8" />
        ) : (
          <WaveIcon className="mt-2 h-5 w-9" />
        )}
      </div>
    </button>
  )
}

function titleCase(text) {
  return text.toLowerCase().replace(/(^\w|\s\w)/g, (m) => m.toUpperCase())
}
