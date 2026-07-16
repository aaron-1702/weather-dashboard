// Centralised SVG illustrations used across the redesigned dashboard.
// Keeping them inline (instead of fetching external assets) means the
// bundle stays self-contained and they pick up `currentColor`.

export function SunCloudHero({ className = '' }) {
  // Big sun + cloud pair that sits inside the main weather card. The
  // sun is anchored at (170, 75) so its halo (r=55) stays fully inside
  // the 240×180 viewBox and the eight rays are defined as a single
  // triangle rotated around the sun centre.
  const sunCx = 170
  const sunCy = 75
  const rayAngles = [0, 45, 90, 135, 180, 225, 270, 315]

  return (
    <svg viewBox="0 0 240 180" className={className} aria-hidden fill="none">
      <defs>
        <linearGradient id="sunGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#fcd34d" />
          <stop offset="100%" stopColor="#f59e0b" />
        </linearGradient>
        <linearGradient id="cloudGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#f8fafc" />
          <stop offset="100%" stopColor="#cbd5e1" />
        </linearGradient>
        <radialGradient id="sunHalo" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0%" stopColor="#fde68a" stopOpacity="0.6" />
          <stop offset="100%" stopColor="#fde68a" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Soft halo behind the sun — leaves at least 20px margin to the
          viewBox top and bottom so nothing gets clipped. */}
      <circle cx={sunCx} cy={sunCy} r="55" fill="url(#sunHalo)" />

      {/* Eight triangular rays rotated around the sun centre. The
          polygon is drawn at origin and translated into place so each
          ray stays perfectly aligned regardless of angle. */}
      <g fill="url(#sunGrad)">
        {rayAngles.map((deg) => (
          <polygon
            key={deg}
            points="-5,-32 5,-32 0,-52"
            transform={`translate(${sunCx} ${sunCy}) rotate(${deg})`}
          />
        ))}
      </g>

      {/* Sun disc */}
      <circle cx={sunCx} cy={sunCy} r="26" fill="url(#sunGrad)" />

      {/* Cloud body — pushed to the lower-left so it doesn't overlap
          the bottom rays of the sun on the right-side axis. */}
      <g fill="url(#cloudGrad)">
        <ellipse cx="85" cy="142" rx="58" ry="18" />
        <circle cx="58" cy="132" r="18" />
        <circle cx="88" cy="124" r="22" />
        <circle cx="120" cy="130" r="20" />
        <ellipse cx="98" cy="152" rx="44" ry="11" fill="#dbe4ec" opacity="0.85" />
      </g>

      {/* Subtle sparkles in the night sky */}
      <g fill="#bce372" opacity="0.55">
        <circle cx="40" cy="40" r="1.6" />
        <circle cx="60" cy="22" r="1.2" />
        <circle cx="22" cy="64" r="1.4" />
      </g>
    </svg>
  )
}

export function UvGauge({ value = 5, max = 10, className = '' }) {
  // Semicircle gauge drawn with stroke-dasharray. Conic gradients would
  // also work but SVG keeps it pixel-stable across DPRs.
  const pct = Math.max(0, Math.min(1, value / max))
  const radius = 56
  const stroke = 10
  const cx = 70
  const cy = 70
  const circumference = Math.PI * radius
  const filled = circumference * pct

  return (
    <svg viewBox="0 0 140 90" className={className} aria-hidden>
      <path
        d={`M ${cx - radius} ${cy} A ${radius} ${radius} 0 0 1 ${
          cx + radius
        } ${cy}`}
        stroke="#1f4a35"
        strokeWidth={stroke}
        strokeLinecap="round"
        fill="none"
      />
      <path
        d={`M ${cx - radius} ${cy} A ${radius} ${radius} 0 0 1 ${
          cx + radius
        } ${cy}`}
        stroke="#bce372"
        strokeWidth={stroke}
        strokeLinecap="round"
        fill="none"
        strokeDasharray={`${filled} ${circumference}`}
      />
      <circle cx={cx} cy={cy} r={stroke / 2 + 2} fill="#11301f" stroke="#bce372" strokeWidth="2" />
    </svg>
  )
}

export function RainBars({ values = [12, 18, 26, 10], className = '' }) {
  // Four vertical bars labelled Mon, Tue, Wed, Thu in the design.
  const max = Math.max(...values, 1)
  return (
    <svg viewBox="0 0 160 90" className={className} aria-hidden>
      {values.map((v, i) => {
        const x = 22 + i * 32
        const h = (v / max) * 60
        return (
          <g key={i}>
            <rect
              x={x}
              y={80 - h}
              width="14"
              height={h}
              rx="3"
              fill={i === 2 ? '#bce372' : '#2f6b46'}
            />
            <text
              x={x + 7}
              y="88"
              textAnchor="middle"
              fontSize="8"
              fill="#9aa799"
              fontFamily="inherit"
            >
              {['Mon', 'Tue', 'Wed', 'Thu'][i]}
            </text>
          </g>
        )
      })}
    </svg>
  )
}

export function WindBars({ className = '' }) {
  // A row of vertical bars rising in the middle, evoking a wind timeline.
  const heights = [10, 16, 22, 30, 38, 46, 38, 30, 22, 16, 10]
  return (
    <svg viewBox="0 0 200 70" className={className} aria-hidden>
      {heights.map((h, i) => {
        const x = 8 + i * 17
        const isPeak = i === 5
        return (
          <rect
            key={i}
            x={x}
            y={62 - h}
            width="8"
            height={h}
            rx="2"
            fill={isPeak ? '#bce372' : '#2f6b46'}
          />
        )
      })}
    </svg>
  )
}

export function HumidityCloud({ value = 45, className = '' }) {
  // Cloud icon with three raindrops and a humidity percentage.
  return (
    <svg viewBox="0 0 140 110" className={className} aria-hidden>
      <defs>
        <linearGradient id="humCloud" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#e2e8f0" />
          <stop offset="100%" stopColor="#94a3b8" />
        </linearGradient>
      </defs>
      <g fill="url(#humCloud)">
        <circle cx="50" cy="50" r="22" />
        <circle cx="76" cy="42" r="28" />
        <circle cx="104" cy="52" r="20" />
        <ellipse cx="70" cy="68" rx="44" ry="14" />
      </g>
      <g fill="#7dd3fc">
        <path d="M50 80 q-4 6 0 10 q4 -4 0 -10 z" />
        <path d="M70 82 q-4 6 0 10 q4 -4 0 -10 z" />
        <path d="M90 80 q-4 6 0 10 q4 -4 0 -10 z" />
      </g>
      <text
        x="70"
        y="58"
        textAnchor="middle"
        fontSize="22"
        fontWeight="600"
        fill="#11301f"
        fontFamily="inherit"
      >
        {value}%
      </text>
    </svg>
  )
}

export function SunnyMini({ className = '' }) {
  return (
    <svg viewBox="0 0 64 56" className={className} aria-hidden>
      <circle cx="48" cy="20" r="10" fill="#fcd34d" />
      <g fill="#f8fafc">
        <ellipse cx="26" cy="38" rx="20" ry="9" />
        <circle cx="18" cy="32" r="8" />
        <circle cx="28" cy="28" r="10" />
        <circle cx="40" cy="32" r="8" />
      </g>
    </svg>
  )
}

export function RainyMini({ className = '' }) {
  return (
    <svg viewBox="0 0 64 56" className={className} aria-hidden>
      <g fill="#cbd5e1">
        <ellipse cx="32" cy="28" rx="22" ry="9" />
        <circle cx="20" cy="22" r="9" />
        <circle cx="32" cy="18" r="11" />
        <circle cx="46" cy="22" r="9" />
      </g>
      <g stroke="#7dd3fc" strokeWidth="2" strokeLinecap="round">
        <line x1="20" y1="38" x2="16" y2="48" />
        <line x1="32" y1="38" x2="28" y2="48" />
        <line x1="44" y1="38" x2="40" y2="48" />
      </g>
    </svg>
  )
}

export function StormMini({ className = '' }) {
  return (
    <svg viewBox="0 0 64 56" className={className} aria-hidden>
      <g fill="#cbd5e1">
        <ellipse cx="32" cy="24" rx="22" ry="9" />
        <circle cx="20" cy="18" r="9" />
        <circle cx="32" cy="14" r="11" />
        <circle cx="46" cy="18" r="9" />
      </g>
      <polygon points="30,30 22,44 30,44 26,52 40,38 32,38 36,30" fill="#fbbf24" />
    </svg>
  )
}

export function CloudMini({ className = '' }) {
  return (
    <svg viewBox="0 0 64 56" className={className} aria-hidden>
      <g fill="#cbd5e1">
        <ellipse cx="32" cy="32" rx="22" ry="9" />
        <circle cx="20" cy="26" r="9" />
        <circle cx="32" cy="22" r="11" />
        <circle cx="46" cy="26" r="9" />
      </g>
    </svg>
  )
}

export function WaveIcon({ className = '' }) {
  return (
    <svg viewBox="0 0 36 18" className={className} aria-hidden>
      <path
        d="M2 12 Q 8 4 14 12 T 26 12 T 36 12"
        stroke="#5ec27f"
        strokeWidth="2.4"
        fill="none"
        strokeLinecap="round"
      />
      <path
        d="M2 16 Q 8 8 14 16 T 26 16 T 36 16"
        stroke="#5ec27f"
        strokeWidth="2.4"
        fill="none"
        strokeLinecap="round"
        opacity="0.55"
      />
    </svg>
  )
}

/* ─── Sidebar nav glyphs ─────────────────────────────────────────────── */
const stroke = {
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.8,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
}

export function IconApps({ className = 'h-5 w-5' }) {
  return (
    <svg viewBox="0 0 24 24" className={className} {...stroke}>
      <rect x="3" y="3" width="7" height="7" rx="1.5" />
      <rect x="14" y="3" width="7" height="7" rx="1.5" />
      <rect x="3" y="14" width="7" height="7" rx="1.5" />
      <rect x="14" y="14" width="7" height="7" rx="1.5" />
    </svg>
  )
}

export function IconPin({ className = 'h-5 w-5' }) {
  return (
    <svg viewBox="0 0 24 24" className={className} {...stroke}>
      <path d="M12 22s7-7.58 7-13a7 7 0 1 0-14 0c0 5.42 7 13 7 13z" />
      <circle cx="12" cy="9" r="2.5" />
    </svg>
  )
}

export function IconCloud({ className = 'h-5 w-5' }) {
  return (
    <svg viewBox="0 0 24 24" className={className} {...stroke}>
      <path d="M7 18a4 4 0 0 1 0-8 5.5 5.5 0 0 1 10.86 1A4.5 4.5 0 0 1 17 19H7z" />
    </svg>
  )
}

export function IconBolt({ className = 'h-5 w-5' }) {
  return (
    <svg viewBox="0 0 24 24" className={className} {...stroke}>
      <path d="M13 2 4 14h6l-2 8 10-12h-6l1-8z" />
    </svg>
  )
}

export function IconGear({ className = 'h-5 w-5' }) {
  return (
    <svg viewBox="0 0 24 24" className={className} {...stroke}>
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.7 1.7 0 0 0 .34 1.87l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.7 1.7 0 0 0-1.87-.34 1.7 1.7 0 0 0-1 1.55V21a2 2 0 0 1-4 0v-.09a1.7 1.7 0 0 0-1-1.55 1.7 1.7 0 0 0-1.87.34l-.06.06A2 2 0 1 1 4.27 16.93l.06-.06a1.7 1.7 0 0 0 .34-1.87 1.7 1.7 0 0 0-1.55-1H3a2 2 0 0 1 0-4h.09a1.7 1.7 0 0 0 1.55-1 1.7 1.7 0 0 0-.34-1.87l-.06-.06A2 2 0 1 1 7.07 4.27l.06.06a1.7 1.7 0 0 0 1.87.34H9a1.7 1.7 0 0 0 1-1.55V3a2 2 0 0 1 4 0v.09a1.7 1.7 0 0 0 1 1.55 1.7 1.7 0 0 0 1.87-.34l.06-.06A2 2 0 1 1 19.73 7.07l-.06.06a1.7 1.7 0 0 0-.34 1.87V9a1.7 1.7 0 0 0 1.55 1H21a2 2 0 0 1 0 4h-.09a1.7 1.7 0 0 0-1.55 1z" />
    </svg>
  )
}

export function IconLogout({ className = 'h-5 w-5' }) {
  return (
    <svg viewBox="0 0 24 24" className={className} {...stroke}>
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
      <path d="M16 17l5-5-5-5" />
      <path d="M21 12H9" />
    </svg>
  )
}

export function IconSearch({ className = 'h-5 w-5' }) {
  return (
    <svg viewBox="0 0 24 24" className={className} {...stroke}>
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.5-3.5" />
    </svg>
  )
}

export function IconChevronDown({ className = 'h-4 w-4' }) {
  return (
    <svg viewBox="0 0 24 24" className={className} {...stroke}>
      <path d="m6 9 6 6 6-6" />
    </svg>
  )
}

export function IconArrowRight({ className = 'h-4 w-4' }) {
  return (
    <svg viewBox="0 0 24 24" className={className} {...stroke}>
      <path d="M5 12h14" />
      <path d="M13 5l7 7-7 7" />
    </svg>
  )
}

export function IconStar({ filled = false, className = 'h-4 w-4' }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      fill={filled ? '#fde68a' : 'none'}
      stroke={filled ? '#fde68a' : 'currentColor'}
      strokeWidth="1.8"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d="m12 2 3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
    </svg>
  )
}

// Module-scoped wrapper that picks the right weather glyph for a given
// WeatherAPI condition code. Defined at module scope so React's
// `react-hooks/static-components` rule sees a stable component
// reference instead of one created inside the parent render.
export function WeatherIcon({ code, className }) {
  if (code == null) return <CloudMini className={className} />
  if ([1087, 1273, 1276, 1279, 1282].includes(code)) {
    return <StormMini className={className} />
  }
  if (
    [
      1063, 1150, 1153, 1180, 1183, 1186, 1189, 1192, 1195,
      1240, 1243, 1246,
    ].includes(code)
  ) {
    return <RainyMini className={className} />
  }
  if ([1000].includes(code)) return <SunnyMini className={className} />
  return <CloudMini className={className} />
}
