import { useCallback, useEffect, useState } from 'react'

const KEY = 'weather-dashboard-favorites'

function readInitial() {
  if (typeof window === 'undefined') return []
  try {
    const raw = window.localStorage.getItem(KEY)
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

export function useFavorites() {
  const [favorites, setFavorites] = useState(readInitial)

  useEffect(() => {
    if (typeof window === 'undefined') return
    try {
      window.localStorage.setItem(KEY, JSON.stringify(favorites))
    } catch {
      // ignore quota errors
    }
  }, [favorites])

  const add = useCallback((location) => {
    setFavorites((prev) => {
      if (prev.some((f) => f.id === location.id)) return prev
      return [...prev, location]
    })
  }, [])

  const remove = useCallback((id) => {
    setFavorites((prev) => prev.filter((f) => f.id !== id))
  }, [])

  const toggle = useCallback((location) => {
    setFavorites((prev) =>
      prev.some((f) => f.id === location.id)
        ? prev.filter((f) => f.id !== location.id)
        : [...prev, location]
    )
  }, [])

  const isFavorite = useCallback(
    (id) => favorites.some((f) => f.id === id),
    [favorites]
  )

  return { favorites, add, remove, toggle, isFavorite }
}
