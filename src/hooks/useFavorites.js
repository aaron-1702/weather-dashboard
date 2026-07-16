import { useCallback, useEffect, useState } from 'react'
import { FAVORITES_KEY } from '../lib/storageKeys.js'

// Shape of a favorite:
//   {
//     id, name, region, country,
//     snapshot?: {
//       temp_c, condition: { text, code, icon },
//       updatedAt: ISO string,
//     },
//   }

function readInitial() {
  if (typeof window === 'undefined') return []
  try {
    const raw = window.localStorage.getItem(FAVORITES_KEY)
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
      window.localStorage.setItem(FAVORITES_KEY, JSON.stringify(favorites))
    } catch {
      // ignore quota errors
    }
  }, [favorites])

  const add = useCallback((location, snapshot = null) => {
    setFavorites((prev) => {
      const existing = prev.find((f) => f.id === location.id)
      if (existing) {
        return prev.map((f) =>
          f.id === location.id ? { ...f, snapshot: snapshot ?? f.snapshot } : f
        )
      }
      return [...prev, snapshot ? { ...location, snapshot } : location]
    })
  }, [])

  const remove = useCallback((id) => {
    setFavorites((prev) => prev.filter((f) => f.id !== id))
  }, [])

  const toggle = useCallback((location, snapshot = null) => {
    setFavorites((prev) => {
      const existing = prev.find((f) => f.id === location.id)
      if (existing) return prev.filter((f) => f.id !== location.id)
      return [...prev, snapshot ? { ...location, snapshot } : location]
    })
  }, [])

  const isFavorite = useCallback(
    (id) => favorites.some((f) => f.id === id),
    [favorites]
  )

  return { favorites, add, remove, toggle, isFavorite }
}
