import { useEffect, useRef, useState } from 'react'
import { searchCities } from '../lib/weatherApi.js'
import { useDebounce } from '../hooks/useDebounce.js'

const MIN_CHARS = 2
const DEBOUNCE_MS = 300
const MAX_SUGGESTIONS = 6

export default function SearchBar({ onSelect, onLocateMe }) {
  const [query, setQuery] = useState('')
  const debounced = useDebounce(query, DEBOUNCE_MS)
  const [suggestions, setSuggestions] = useState([])
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const containerRef = useRef(null)

  // Fetch suggestions whenever the debounced query changes.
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

  // Close dropdown on outside click.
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
    <div ref={containerRef} className="relative w-full max-w-xl mx-auto">
      <form
        onSubmit={handleSubmit}
        className="flex items-center gap-3 bg-white/15 backdrop-blur-md border border-white/25 rounded-2xl shadow-xl px-4 py-3 transition focus-within:border-white/40 focus-within:bg-white/20"
      >
        <span className="text-white/80 text-xl select-none" aria-hidden>
          🔍
        </span>
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => suggestions.length > 0 && setOpen(true)}
          placeholder="Stadt suchen — z.B. Berlin, München, Wien"
          className="bg-transparent flex-1 text-white placeholder-white/60 outline-none text-base"
          aria-label="Stadt suchen"
          autoComplete="off"
          spellCheck={false}
        />
        <button
          type="button"
          onClick={onLocateMe}
          className="text-white/80 hover:text-white active:scale-90 transition px-2 text-xl"
          title="Mein Standort"
          aria-label="Meinen Standort verwenden"
        >
          <span aria-hidden>📍</span>
        </button>
      </form>

      {showDropdown && (
        <div className="absolute top-full left-0 right-0 mt-2 bg-white/95 backdrop-blur-md rounded-2xl shadow-2xl overflow-hidden z-20 ring-1 ring-black/5">
          {loading && suggestions.length === 0 && (
            <div className="px-4 py-3 text-slate-500 text-sm">Suche…</div>
          )}
          {suggestions.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => handleSelect(s)}
              className="w-full text-left px-4 py-3 hover:bg-slate-100 active:bg-slate-200 transition border-b border-slate-100 last:border-b-0 focus:bg-slate-100 focus:outline-none"
            >
              <div className="font-medium text-slate-900">{s.name}</div>
              <div className="text-xs text-slate-500">
                {s.region ? `${s.region}, ` : ''}
                {s.country}
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
