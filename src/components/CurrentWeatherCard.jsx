import { SunCloudHero, IconPin, IconStar } from './icons.jsx'

// Hero weather card mirroring the redesign: a location pill in the
// top-left, an F/C unit toggle in the top-right, the large temperature
// with "Feels like", and a sun / cloud illustration on the right.
export default function CurrentWeatherCard({
  data,
  isFavorite,
  onToggleFavorite,
  unit = 'C',
  onUnitChange,
}) {
  if (!data) return null

  const { current, location, forecast } = data
  const astro = forecast?.forecastday?.[0]?.astro
  const hi = Math.round(forecast?.forecastday?.[0]?.day?.maxtemp_c ?? current.temp_c)
  const lo = Math.round(forecast?.forecastday?.[0]?.day?.mintemp_c ?? current.temp_c)

  const temp = unit === 'F' ? Math.round(current.temp_f) : Math.round(current.temp_c)
  const feels =
    unit === 'F' ? Math.round(current.feelslike_f) : Math.round(current.feelslike_c)
  const unitLabel = unit === 'F' ? 'F' : 'C'

  return (
    <section
      className="relative overflow-hidden rounded-[28px] bg-panel p-6 sm:p-7 ring-1 ring-line/60 shadow-xl"
      aria-label={`Aktuelles Wetter für ${location.name}`}
    >
      {/* Decorative subtle star field */}
      <div className="pointer-events-none absolute inset-0 opacity-60" aria-hidden>
        <span className="absolute left-3 top-4 text-[6px] text-cream-dim/30">⋆</span>
        <span className="absolute left-1/3 top-12 text-[5px] text-cream-dim/25">⋆</span>
        <span className="absolute right-10 bottom-10 text-[5px] text-cream-dim/25">⋆</span>
      </div>

      {/* Top row: location pill + F/C toggle
          The pill is *not* a button — the city name is informational.
          The star is its own button so accidental clicks on the city
          don't toggle favourite state. */}
      <div className="relative flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 rounded-full bg-panel-2/90 py-1.5 pl-3 pr-2 ring-1 ring-line">
          <IconPin className="h-3.5 w-3.5 text-cream" aria-hidden />
          <span className="text-[13px] font-medium text-cream">{location.name}</span>
          <button
            type="button"
            onClick={onToggleFavorite}
            className="ml-1 inline-flex h-6 w-6 items-center justify-center rounded-full text-muted transition hover:bg-pill hover:text-cream focus-glow"
            title={isFavorite ? 'Aus Favoriten entfernen' : 'Zu Favoriten hinzufügen'}
            aria-label={
              isFavorite ? 'Aus Favoriten entfernen' : 'Zu Favoriten hinzufügen'
            }
            aria-pressed={isFavorite}
          >
            <IconStar filled={isFavorite} className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* Fahrenheit / Celsius segmented toggle */}
        {onUnitChange && (
          <div
            className="flex overflow-hidden rounded-full bg-panel-2/90 ring-1 ring-line"
            role="group"
            aria-label="Temperatureinheit"
          >
            <UnitButton active={unit === 'F'} onClick={() => onUnitChange('F')}>
              F°
            </UnitButton>
            <UnitButton active={unit === 'C'} onClick={() => onUnitChange('C')}>
              C°
            </UnitButton>
          </div>
        )}
      </div>

      {/* Middle: temperature + illustration */}
      <div className="relative mt-5 flex items-end justify-between gap-3">
        <div>
          <p className="text-[15px] font-medium text-cream">Weather</p>
          <p className="text-xs text-muted">Now</p>
          <p className="mt-6 text-[64px] font-light leading-none tracking-tight text-cream sm:text-[72px]">
            {temp}°
            <span className="text-[28px] align-top text-cream/80">{unitLabel}</span>
          </p>
          <p className="mt-2 text-[13px] text-muted">
            Feels like {feels}°{unitLabel}
          </p>
        </div>
        <SunCloudHero className="h-32 w-44 shrink-0 sm:h-36 sm:w-52" />
      </div>

      {/* Footer: high / low */}
      <div className="relative mt-4 flex items-center justify-center gap-8 text-[13px] text-cream-dim">
        <span>
          High: <span className="text-cream">{hi}°</span>
        </span>
        <span className="h-4 w-px bg-line" aria-hidden />
        <span>
          Low: <span className="text-cream">{lo}°</span>
        </span>
      </div>

      {/* Helper info kept for forecast reuse */}
      {astro && (
        <span className="sr-only">
          Sonnenaufgang {astro.sunrise}, Sonnenuntergang {astro.sunset}
        </span>
      )}
    </section>
  )
}

function UnitButton({ active, onClick, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={[
        'px-3.5 py-1.5 text-[13px] font-medium transition rounded-full',
        active
          ? 'bg-lime text-canvas shadow-sm'
          : 'text-muted hover:text-cream',
      ].join(' ')}
    >
      {children}
    </button>
  )
}
