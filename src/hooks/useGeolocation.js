import { useCallback, useState } from 'react'

const ERROR_MESSAGES = {
  1: 'Standortzugriff verweigert. Bitte erlaube ihn in den Browser-Einstellungen.',
  2: 'Standort konnte nicht ermittelt werden.',
  3: 'Standortabfrage hat zu lange gedauert.',
}

export function useGeolocation() {
  const [coords, setCoords] = useState(null)
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(false)

  const request = useCallback(() => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setError('Geolocation wird vom Browser nicht unterstützt.')
      return
    }
    setError(null)
    setLoading(true)
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setCoords({ lat: pos.coords.latitude, lon: pos.coords.longitude })
        setLoading(false)
      },
      (err) => {
        setError(ERROR_MESSAGES[err.code] || 'Unbekannter Geolocation-Fehler.')
        setLoading(false)
      },
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 60_000 }
    )
  }, [])

  return { coords, error, loading, request }
}
