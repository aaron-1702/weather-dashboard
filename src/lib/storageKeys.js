// Single source of truth for the localStorage keys used across
// hooks and components. Importing from here keeps App.jsx, the
// preferences reset action, and the favourites hook from drifting
// out of sync.

export const LAST_QUERY_KEY = 'weather-dashboard-last-query'
export const LAST_UNIT_KEY = 'weather-dashboard-unit'
export const FAVORITES_KEY = 'weather-dashboard-favorites'
