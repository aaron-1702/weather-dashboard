// Maps WeatherAPI.com numeric condition codes -> German label + emoji.
// Codes come from https://www.weatherapi.com/docs/weather_conditions.json
// Theme category names map to gradients in CATEGORY_THEMES below.

export const WEATHER_CODE_MAP = {
  1000: { icon: '☀️', category: 'sunny', de: 'Klar' },
  1003: { icon: '⛅', category: 'partly-cloudy', de: 'Teilweise bewölkt' },
  1006: { icon: '☁️', category: 'cloudy', de: 'Bewölkt' },
  1009: { icon: '☁️', category: 'cloudy', de: 'Bedeckt' },

  1030: { icon: '🌫️', category: 'fog', de: 'Dunstig' },
  1135: { icon: '🌫️', category: 'fog', de: 'Nebel' },
  1147: { icon: '🌫️', category: 'fog', de: 'Gefrierender Nebel' },

  1063: { icon: '🌦️', category: 'rain', de: 'Vereinzelt Regen möglich' },
  1150: { icon: '🌦️', category: 'rain', de: 'Leichter Nieselregen' },
  1153: { icon: '🌦️', category: 'rain', de: 'Nieselregen' },
  1180: { icon: '🌦️', category: 'rain', de: 'Leichter Regen' },
  1183: { icon: '🌧️', category: 'rain', de: 'Leichter Regen' },
  1186: { icon: '🌧️', category: 'rain', de: 'Zeitweise mäßiger Regen' },
  1189: { icon: '🌧️', category: 'rain', de: 'Mäßiger Regen' },
  1192: { icon: '🌧️', category: 'rain', de: 'Zeitweise starker Regen' },
  1195: { icon: '🌧️', category: 'rain', de: 'Starker Regen' },
  1240: { icon: '🌦️', category: 'rain', de: 'Leichter Regenschauer' },
  1243: { icon: '🌧️', category: 'rain', de: 'Starker Regenschauer' },
  1246: { icon: '🌧️', category: 'rain', de: 'Heftiger Regenschauer' },

  1066: { icon: '🌨️', category: 'snow', de: 'Vereinzelt Schnee möglich' },
  1114: { icon: '🌨️', category: 'snow', de: 'Schneetreiben' },
  1117: { icon: '❄️', category: 'snow', de: 'Schneesturm' },
  1210: { icon: '🌨️', category: 'snow', de: 'Leichter Schneefall' },
  1213: { icon: '🌨️', category: 'snow', de: 'Leichter Schneefall' },
  1216: { icon: '🌨️', category: 'snow', de: 'Mäßiger Schneefall' },
  1219: { icon: '🌨️', category: 'snow', de: 'Mäßiger Schneefall' },
  1222: { icon: '❄️', category: 'snow', de: 'Starker Schneefall' },
  1225: { icon: '❄️', category: 'snow', de: 'Starker Schneefall' },
  1255: { icon: '🌨️', category: 'snow', de: 'Leichter Schneeschauer' },
  1258: { icon: '❄️', category: 'snow', de: 'Starker Schneeschauer' },
  1230: { icon: '🌨️', category: 'snow', de: 'Eiskörner' },

  1069: { icon: '🌨️', category: 'sleet', de: 'Vereinzelt Schneeregen möglich' },
  1072: { icon: '🌨️', category: 'sleet', de: 'Gefrierender Niesel möglich' },
  1158: { icon: '🌨️', category: 'sleet', de: 'Leichter gefrierender Niesel' },
  1168: { icon: '🌨️', category: 'sleet', de: 'Gefrierender Niesel' },
  1171: { icon: '🌨️', category: 'sleet', de: 'Starker gefrierender Niesel' },
  1198: { icon: '🌨️', category: 'sleet', de: 'Leichter gefrierender Regen' },
  1201: { icon: '🌨️', category: 'sleet', de: 'Starker gefrierender Regen' },
  1204: { icon: '🌨️', category: 'sleet', de: 'Leichter Schneeregen' },
  1207: { icon: '🌨️', category: 'sleet', de: 'Starker Schneeregen' },
  1249: { icon: '🌨️', category: 'sleet', de: 'Leichter Schneeregenschauer' },
  1252: { icon: '🌨️', category: 'sleet', de: 'Starker Schneeregenschauer' },
  1261: { icon: '🌨️', category: 'sleet', de: 'Leichter Eiskörnerschauer' },
  1264: { icon: '🌨️', category: 'sleet', de: 'Starker Eiskörnerschauer' },

  1087: { icon: '⛈️', category: 'thunder', de: 'Vereinzelt Gewitter' },
  1273: { icon: '⛈️', category: 'thunder', de: 'Leichter Regen mit Gewitter' },
  1276: { icon: '⛈️', category: 'thunder', de: 'Starker Regen mit Gewitter' },
  1279: { icon: '⛈️', category: 'thunder', de: 'Schnee mit Gewitter' },
  1282: { icon: '⛈️', category: 'thunder', de: 'Starker Schnee mit Gewitter' },
}

export const CATEGORY_THEMES = {
  'sunny': { from: '#38bdf8', to: '#f59e0b' }, // bright sky → warm sun
  'partly-cloudy': { from: '#60a5fa', to: '#cbd5e1' },
  'cloudy': { from: '#64748b', to: '#94a3b8' },
  'fog': { from: '#cbd5e1', to: '#e2e8f0' },
  'rain': { from: '#1e3a8a', to: '#475569' },
  'snow': { from: '#bae6fd', to: '#e0f2fe' },
  'sleet': { from: '#475569', to: '#64748b' },
  'thunder': { from: '#1e1b4b', to: '#312e81' },
}

export const DEFAULT_THEME = { from: '#1e3a8a', to: '#7c3aed' }

export const FALLBACK_META = {
  icon: '🌡️',
  category: 'cloudy',
  de: 'Unbekannt',
}

export function getWeatherMeta(code) {
  return WEATHER_CODE_MAP[code] || FALLBACK_META
}

export function getTheme(category) {
  return CATEGORY_THEMES[category] || DEFAULT_THEME
}
