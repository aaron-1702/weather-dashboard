# 🌤 Weather Dashboard

A modern weather dashboard for cities worldwide — built with **Vite + React 19 + Tailwind CSS v4**, deployed on **Vercel**, using **WeatherAPI.com** as the data source.

## Features

- 🔍 **City search** with live auto-suggest (debounced)
- 🌤 **Current conditions** + **3-day forecast**
- 📍 **Geolocation** ("Mein Standort" button)
- ⭐ **Favorites**, persisted in `localStorage`
- 🎨 **Dynamic gradient** background that shifts with the current weather

---

## Local Development

### 1. Install dependencies

```bash
cd weather-dashboard
npm install
```

### 2. Get a free API key

Sign up at [weatherapi.com](https://www.weatherapi.com/) — the free tier includes **1 million requests/month**.

### 3. Create `.env` file

```bash
cp .env.example .env
```

Then edit `weather-dashboard/.env`:

```
WEATHER_API_KEY=your_key_here
```

(`WEATHER_API_KEY` is intentionally **not** prefixed with `VITE_` so it never ends up in the browser bundle.)

### 4. Start dev server

```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173).

A Vite dev middleware proxies `/api/weather` to WeatherAPI directly using your key — **no Vercel CLI required** for local dev. The dev middleware and the Vercel serverless function share one helper (`api/_lib/weatherProxy.js`), so they behave identically.

---

## Deploy to Vercel

1. Push this repo to GitHub.
2. Go to [vercel.com/new](https://vercel.com/new) and import the repo.
   - **Root Directory:** set to `weather-dashboard` if Vite lives in a sub-directory (otherwise leave blank).
3. In **Project Settings → Environment Variables**, add:
   - **Name:** `WEATHER_API_KEY`
   - **Value:** your WeatherAPI key
4. Click **Deploy**.

Vercel will:

- Auto-detect Vite, build the static frontend into `dist/`.
- Auto-detect `api/`, ship your `weather.js` function as a serverless endpoint at `/api/weather`.

The frontend calls `/api/weather?type=…` which runs on Vercel with `process.env.WEATHER_API_KEY`. The key **never** ships to the browser bundle.

---

## Project Structure

```
weather-dashboard/
├── api/                              ← Vercel serverless functions (production)
│   ├── _lib/weatherProxy.js          ← shared request logic (imported from BOTH
│   │                                    the serverless function AND the dev
│   │                                    middleware in vite.config.js)
│   └── weather.js                    ← /api/weather
├── src/
│   ├── components/                   ← SearchBar, CurrentWeatherCard,
│   │                                    ForecastList, FavoritesList, Loader
│   ├── hooks/                        ← useDebounce, useFavorites,
│   │                                    useGeolocation
│   ├── lib/
│   │   ├── weatherApi.js             ← frontend HTTP client (/api/weather)
│   │   └── weatherCodes.js           ← condition code → emoji + theme mapping
│   ├── App.jsx                       ← composition root
│   ├── main.jsx
│   └── index.css                     ← Tailwind v4 entry
├── vite.config.js                    ← Tailwind plugin + dev /api middleware
├── vercel.json                       ← (auto) routes for build & functions
└── package.json
```

---

## How the API works

`/api/weather?type=…&q=…&days=…` proxies to `https://api.weatherapi.com/v1/`:

| `type`     | Endpoint        | Use                      |
| ---------- | --------------- | ------------------------ |
| `search`   | `search.json`   | Auto-suggest for cities  |
| `current`  | `current.json`  | Just current conditions  |
| `forecast` | `forecast.json` | Current + 3-day forecast |

The frontend only ever calls `http(s)://<host>/api/weather` — the WeatherAPI key lives exclusively on the server.

---

## Why this architecture?

- **Vite + Vercel** — Vite's HMR is the best dev experience; Vercel auto-detects and ships it in seconds.
- **Serverless function for the API key** — embedding the key in the client would leak it via the public JS bundle. Routing through `/api/weather` keeps it secret.
- **One shared helper for dev + prod** — `api/_lib/weatherProxy.js` is imported by both the Vercel function and the Vite dev middleware, so behavior stays identical and there's no duplicated API logic.
- **Tailwind v4** — uses the new `@import "tailwindcss"` directive and `@tailwindcss/vite` plugin (no config file required).
