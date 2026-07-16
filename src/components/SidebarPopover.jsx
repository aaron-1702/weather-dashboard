import { useEffect, useRef } from 'react'
import { SIDEBAR_DATA_ATTR } from '../lib/sidebar.js'

// Slide-in panel that opens from the sidebar. Two modes rendering
// distinct content: settings (unit toggle + reset) and alerts (live
// conditions derived from current weather data). Closes on outside
// click (except clicks on the sidebar itself) and Escape.
//
// Implementation notes:
// - The document listeners are bound against `onCloseRef.current` so
//   the effect doesn't need to re-bind every time the parent passes a
//   fresh inline arrow.
// - On open, focus moves to the popover's close button so keyboard
//   users land somewhere sensible. On close, focus is restored to the
//   element that triggered the popover (typically the sidebar button).
// - aria-modal="true" + aria-labelledby/aria-describedby signal the
//   dialog semantics.
// - Tab/Shift+Tab are trapped inside the popover so keyboard users
//   can't walk through the underlying dashboard while the panel is
//   open.

// CSS selector that picks up user-focusable elements inside the
// popover. Used to find first/last elements for the Tab cycle trap.
const FOCUSABLE_SELECTOR = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled]):not([type="hidden"])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(',')

export default function SidebarPopover({
  type,
  onClose,
  unit,
  onUnitChange,
  data,
  onResetDefaults,
}) {
  const popoverRef = useRef(null)
  const closeBtnRef = useRef(null)
  const titleId = 'sidebar-popover-title'
  const descId = 'sidebar-popover-desc'

  // Keep a ref to the latest onClose so listeners can call the
  // always-current callback without forcing this effect to re-bind on
  // every parent render.
  const onCloseRef = useRef(onClose)
  useEffect(() => {
    onCloseRef.current = onClose
  })

  // Focus management: capture + restore around the popover lifecycle.
  const restoreFocusRef = useRef(null)

  useEffect(() => {
    if (!type) return

    // Capture the element that had focus when the popover opened so we
    // can return focus to it on close (matters most for Escape).
    const previouslyFocused =
      typeof document !== 'undefined' ? document.activeElement : null
    restoreFocusRef.current = previouslyFocused

    // Move focus inside the popover. Defer to the next paint so the
    // popover's first interactive node is mounted by then.
    const focusTimer = setTimeout(() => {
      closeBtnRef.current?.focus()
    }, 0)

    function handlePointerDown(e) {
      if (popoverRef.current && popoverRef.current.contains(e.target)) return
      const sidebar = document.querySelector(`[${SIDEBAR_DATA_ATTR}]`)
      if (sidebar && sidebar.contains(e.target)) return
      onCloseRef.current?.()
    }
    function handleKey(e) {
      if (e.key === 'Escape') {
        e.stopPropagation()
        onCloseRef.current?.()
        return
      }
      if (e.key === 'Tab' && popoverRef.current) {
        trapTab(e, popoverRef.current)
      }
    }

    document.addEventListener('mousedown', handlePointerDown)
    document.addEventListener('keydown', handleKey)

    return () => {
      clearTimeout(focusTimer)
      document.removeEventListener('mousedown', handlePointerDown)
      document.removeEventListener('keydown', handleKey)

      // Restore focus on unmount (i.e. when type becomes null).
      const restore = restoreFocusRef.current
      if (restore && typeof restore.focus === 'function') {
        restore.focus()
      }
      restoreFocusRef.current = null
    }
  }, [type])

  if (!type) return null

  const isSettings = type === 'settings'
  const title = isSettings ? 'Einstellungen' : 'Warnungen'
  const description = isSettings
    ? 'Konfiguriere Temperatureinheit und setze die zuletzt gesuchte Stadt zurück.'
    : 'Live-Wetterwarnungen, abgeleitet aus den aktuellen Beobachtungen für den gewählten Ort.'

  return (
    <div
      ref={popoverRef}
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      aria-describedby={descId}
      className="fixed inset-x-4 top-[88px] z-50 w-auto rounded-2xl bg-panel-2 p-5 shadow-2xl ring-1 ring-line/70 backdrop-blur-md sm:left-[80px] sm:right-auto sm:w-[320px]"
    >
      <div className="mb-4 flex items-center justify-between gap-3">
        <h3
          id={titleId}
          className="text-[15px] font-semibold text-cream"
        >
          {title}
        </h3>
        <button
          ref={closeBtnRef}
          type="button"
          onClick={onClose}
          aria-label="Schließen"
          className="inline-flex h-7 w-7 items-center justify-center rounded-full text-muted transition hover:bg-pill hover:text-cream focus-glow"
        >
          <span aria-hidden>✕</span>
        </button>
      </div>

      <p id={descId} className="mb-4 text-[11px] leading-relaxed text-muted">
        {description}
      </p>

      {isSettings ? (
        <SettingsContent
          unit={unit}
          onUnitChange={onUnitChange}
          onResetDefaults={onResetDefaults}
        />
      ) : (
        <AlertsContent data={data} />
      )}
    </div>
  )
}

/**
 * Trap Tab / Shift+Tab inside the popover. On the last focusable
 * element Tab cycles to the first; on the first Shift+Tab cycles to
 * the last. Other Tab presses are allowed through normally — but
 * because focus was placed inside the popover on open, they will land
 * on a popover element until the user reaches the end of the list.
 */
function trapTab(e, container) {
  const focusable = container.querySelectorAll(FOCUSABLE_SELECTOR)
  if (!focusable || focusable.length === 0) return
  const first = focusable[0]
  const last = focusable[focusable.length - 1]
  const active = document.activeElement

  if (e.shiftKey && active === first) {
    e.preventDefault()
    last.focus()
  } else if (!e.shiftKey && active === last) {
    e.preventDefault()
    first.focus()
  }
}

function SettingsContent({ unit, onUnitChange, onResetDefaults }) {
  return (
    <div className="space-y-4">
      <div>
        <p className="mb-2 text-[11px] uppercase tracking-wide text-muted">
          Temperatureinheit
        </p>
        <div className="flex gap-2">
          <UnitChoice
            active={unit === 'C'}
            onClick={() => onUnitChange('C')}
            label="Celsius"
            hint="°C"
          />
          <UnitChoice
            active={unit === 'F'}
            onClick={() => onUnitChange('F')}
            label="Fahrenheit"
            hint="°F"
          />
        </div>
      </div>

      <div className="border-t border-line/50 pt-4">
        <button
          type="button"
          onClick={onResetDefaults}
          className="w-full rounded-full bg-pill px-4 py-2.5 text-[13px] font-medium text-cream transition hover:bg-pill-strong focus-glow"
        >
          Stadt auf Standard zurücksetzen
        </button>
        <p className="mt-2 text-[11px] leading-relaxed text-faint">
          Setzt die zuletzt gesuchte Stadt auf den Standard zurück. Andere
          Voreinstellungen (Temperatureinheit, Favoriten) bleiben erhalten.
        </p>
      </div>
    </div>
  )
}

function UnitChoice({ active, onClick, label, hint }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={[
        'flex-1 rounded-xl px-3 py-2 text-left transition focus-glow',
        active
          ? 'bg-lime text-canvas ring-1 ring-lime/60'
          : 'bg-pill text-cream ring-1 ring-line hover:bg-pill-strong',
      ].join(' ')}
    >
      <span className="block text-[13px] font-semibold">{label}</span>
      <span
        className={[
          'block text-[11px]',
          active ? 'text-canvas/70' : 'text-muted',
        ].join(' ')}
      >
        Anzeige in {hint}
      </span>
    </button>
  )
}

function AlertsContent({ data }) {
  if (!data) {
    return (
      <p className="py-3 text-center text-[13px] text-muted">
        Lade aktuelle Bedingungen…
      </p>
    )
  }

  const alerts = deriveAlerts(data)

  if (alerts.length === 0) {
    return (
      <div className="rounded-xl bg-panel px-4 py-5 text-center ring-1 ring-line/50">
        <span
          aria-hidden
          className="mb-2 inline-block h-2.5 w-2.5 rounded-full bg-lime"
        />
        <p className="text-[13px] font-medium text-cream">
          Keine aktiven Warnungen
        </p>
        <p className="mt-1 text-[11px] text-muted">
          Alles sieht ruhig aus für {data.location?.name ?? 'diesen Ort'}.
        </p>
      </div>
    )
  }

  return (
    <ul className="space-y-2">
      {alerts.map((a, i) => (
        <li
          key={i}
          className={[
            'flex items-start gap-3 rounded-xl px-3 py-2.5',
            severityClass(a.level, 'container'),
          ].join(' ')}
        >
          <span
            aria-hidden
            className={[
              'mt-1 inline-block h-2 w-2 shrink-0 rounded-full',
              severityClass(a.level, 'dot'),
            ].join(' ')}
          />
          <div>
            <p className="text-[13px] font-medium text-cream">{a.title}</p>
            <p className="text-[11px] text-muted">{a.detail}</p>
          </div>
        </li>
      ))}
    </ul>
  )
}

// Derive a list of warning-shaped bullet points from the live weather
// observation. Pure function — easy to unit-test if we add a test
// framework later.
function deriveAlerts(data) {
  const alerts = []
  const cur = data.current ?? {}
  const today = data.forecast?.forecastday?.[0]?.day ?? {}

  const uv = Number(cur.uv ?? 0)
  if (uv >= 8) {
    alerts.push({
      level: 'high',
      title: 'Hoher UV-Index',
      detail: `UV ${uv}/10 — Schutz empfohlen.`,
    })
  } else if (uv >= 6) {
    alerts.push({
      level: 'medium',
      title: 'UV erhöht',
      detail: `UV ${uv}/10.`,
    })
  }

  const wind = Number(cur.wind_kph ?? 0)
  if (wind >= 40) {
    alerts.push({
      level: 'high',
      title: 'Sturmartiger Wind',
      detail: `${wind} km/h aus ${cur.wind_dir || '—'}.`,
    })
  } else if (wind >= 25) {
    alerts.push({
      level: 'medium',
      title: 'Windig',
      detail: `${wind} km/h.`,
    })
  }

  const rainPct = Number(today.daily_chance_of_rain ?? 0)
  if (rainPct >= 70) {
    alerts.push({
      level: 'medium',
      title: 'Hohe Regenwahrscheinlichkeit',
      detail: `${rainPct}% heute.`,
    })
  }

  const humidity = Number(cur.humidity ?? 0)
  if (humidity >= 85) {
    alerts.push({
      level: 'medium',
      title: 'Hohe Luftfeuchtigkeit',
      detail: `${humidity}% — kann sich schwül anfühlen.`,
    })
  }

  return alerts
}

function severityClass(level, slot) {
  if (level === 'high') {
    return slot === 'container'
      ? 'bg-orange/15 ring-1 ring-orange/40'
      : 'bg-orange'
  }
  if (level === 'medium') {
    return slot === 'container'
      ? 'bg-pill ring-1 ring-line'
      : 'bg-yellow-400'
  }
  return slot === 'container' ? 'bg-pill ring-1 ring-line' : 'bg-lime'
}
