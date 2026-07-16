import { useEffect, useRef, useState } from 'react'
import { searchCities } from '../lib/weatherApi.js'
import { useDebounce } from '../hooks/useDebounce.js'
import { IconSearch, IconPin } from './icons.jsx'

const MIN_CHARS = 2
const DEBOUNCE_MS = 300
const MAX_SUGGESTIONS = 6

// Top header bar: search pill on the left, full row width. The profile
// chip has been removed per design — the search now stretches across.
export default function TopHeader({ onSelect, onLocateMe }) {
  const [query, setQuery] = useState('')
  const debounced = useDebounce(query, DEBOUNCE_MS)
  const [suggestions, setSuggestions] = useState([])
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const containerRef = useRef(null)

  useEffect(() => {
    if (debounced.trim().length < MIN_CHARS) {
      setSuggestions([])
      return
    }
    let cancelled = false
    setLoading(true)
    searchCities(debounced)
      .then((data) => {
        if (cancelled) return
        setSuggestions(data.slice(0, MAX_SUGGESTIONS))
        setOpen(true)
      })
      .catch(() => {
        if (cancelled) return
        setSuggestions([])
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [debounced])

  useEffect(() => {
    function handleClick(e) {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [])

  function handleSelect(loc) {
    onSelect({ ...loc, query: loc.name })
    setQuery(`${loc.name}${loc.country ? `, ${loc.country}` : ''}`)
    setOpen(false)
  }

  function handleSubmit(e) {
    e.preventDefault()
    const trimmed = query.trim()
    if (!trimmed) return
    onSelect({ id: null, name: trimmed, region: '', country: '', query: trimmed })
    setOpen(false)
  }

  const showDropdown = open && (loading || suggestions.length > 0)

  return (
    <header className="sticky top-0 z-30 flex items-center bg-canvas/85 px-4 py-4 backdrop-blur-md sm:px-6">
      <div ref={containerRef} className="relative w-full max-w-3xl flex-1">
        <form
          onSubmit={handleSubmit}
          role="search"
          className="flex items-center gap-3 rounded-full bg-pill py-2.5 pl-5 pr-2 ring-1 ring-line/70 transition focus-within:ring-lime/70 focus-within:bg-pill-strong"
        >
          <IconSearch className="h-[18px] w-[18px] text-muted" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onFocus={() => suggestions.length > 0 && setOpen(true)}
            placeholder="Search City"
            className="w-full bg-transparent text-[15px] text-cream placeholder:text-muted outline-none focus-glow"
            aria-label="Stadt suchen"
            role="combobox"
            aria-autocomplete="list"
            aria-expanded={showDropdown}
            aria-controls="city-suggestions"
            autoComplete="off"
            spellCheck={false}
          />
          <button
            type="button"
            onClick={onLocateMe}
            title="Meinen Standort verwenden"
            aria-label="Meinen Standort verwenden"
            className="flex h-8 w-8 items-center justify-center rounded-full text-muted transition hover:bg-pill-strong hover:text-cream"
          >
            <IconPin className="h-[16px] w-[16px]" />
          </button>
        </form>

        {showDropdown && (
          <ul
            id="city-suggestions"
            role="listbox"
            aria-label="Stadtvorschläge"
            className="absolute top-full left-0 right-0 mt-2 overflow-hidden rounded-2xl bg-panel-2/95 shadow-2xl ring-1 ring-line backdrop-blur-md z-40"
          >
            {loading && suggestions.length === 0 && (
              <li className="px-4 py-3 text-sm text-muted">Suche…</li>
            )}
            {suggestions.map((s) => (
              <li key={s.id} role="option" aria-selected="false">
                <button
                  type="button"
                  onClick={() => handleSelect(s)}
                  className="w-full px-4 py-2.5 text-left text-cream transition hover:bg-pill focus:bg-pill focus:outline-none"
                >
                  <div className="text-[15px] font-medium">{s.name}</div>
                  <div className="text-xs text-muted">
                    {s.region ? `${s.region}, ` : ''}
                    {s.country}
                  </div>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </header>
  )
}
