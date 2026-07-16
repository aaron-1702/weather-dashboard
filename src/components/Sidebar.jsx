import { SIDEBAR_DATA_ATTR } from '../lib/sidebar.js'
import {
  IconApps,
  IconPin,
  IconCloud,
  IconBolt,
  IconGear,
  IconLogout,
} from './icons.jsx'

// Vertical icon sidebar shown along the left edge of the dashboard.
// Each button forwards a click through `onAction(key)` so the parent
// can scroll, open a popover, or run any side-effect. The highlight
// is driven by the `active` prop coming from the parent so it never
// gets out of sync with the actual application state (e.g. an open
// popover that was just dismissed by clicking outside).
const ITEMS = [
  { key: 'apps', Icon: IconApps, label: 'Dashboard' },
  { key: 'locations', Icon: IconPin, label: 'Standorte' },
  { key: 'weather', Icon: IconCloud, label: 'Wetter' },
  { key: 'alerts', Icon: IconBolt, label: 'Warnungen' },
  { key: 'settings', Icon: IconGear, label: 'Einstellungen' },
]

export default function Sidebar({ favoriteCount = 0, onAction, active }) {
  function handleClick(key) {
    onAction?.(key)
  }

  return (
    // `relative z-50` lifts the sidebar — and the absolutely-positioned
    // hover tooltip that overflows into the dashboard column — above
    // the later-in-DOM dashboard cards (z-auto), the sticky TopHeader
    // (z-30), and the search dropdown (z-40). The SidebarPopover is
    // *also* z-50 but is rendered later in the DOM, so on equal z it
    // still wins over the tooltip — popping out on top of the sidebar
    // as intended.
    <aside
      {...{ [SIDEBAR_DATA_ATTR]: '' }}
      className="relative z-50 hidden md:flex flex-col items-center bg-sidebar w-[68px] py-6 gap-2 border-r border-line/60"
    >
      <div className="mb-3 grid h-9 w-9 place-items-center rounded-xl bg-pill-strong text-cream shadow-inner shadow-black/20">
        <IconCloud className="h-5 w-5" />
      </div>

      <nav className="mt-2 flex flex-col items-stretch gap-1">
        {ITEMS.map(({ key, Icon, label }) => {
          const isActive = active === key
          return (
            <button
              key={key}
              type="button"
              title={label}
              aria-label={label}
              aria-current={isActive ? 'page' : undefined}
              onClick={() => handleClick(key)}
              className={[
                'group relative flex h-11 w-11 items-center justify-center rounded-xl text-muted transition',
                'hover:bg-pill hover:text-cream active:scale-95 focus-glow',
                isActive
                  ? 'bg-pill text-cream ring-1 ring-lime/40 shadow-[0_0_18px_-6px_rgba(188,227,114,0.45)]'
                  : '',
              ].join(' ')}
            >
              <Icon className="h-[22px] w-[22px]" />
              {isActive && (
                <span
                  aria-hidden
                  className="absolute -left-1 top-1/2 h-5 w-[3px] -translate-y-1/2 rounded-r bg-lime"
                />
              )}
              {/* No `pointer-events-none` here: keeping the tooltip
                  interactive means the cursor stays on it while moving
                  past the button — so `group-hover` keeps the tooltip
                  visible — and clicks on the tooltip bubble up to the
                  owning button and fire onClick. */}
              <span className="absolute left-full top-1/2 ml-3 -translate-y-1/2 whitespace-nowrap rounded-md bg-panel-2 px-2 py-1 text-xs text-cream opacity-0 shadow-lg ring-1 ring-line transition group-hover:opacity-100">
                {label}
              </span>
            </button>
          )
        })}
      </nav>

      <div className="mt-auto flex flex-col items-center gap-3">
        {favoriteCount > 0 && (
          <span
            className="rounded-full bg-pill px-2 py-0.5 text-[10px] font-medium text-cream-dim"
            title={`${favoriteCount} Favoriten`}
          >
            {favoriteCount}
          </span>
        )}
        {/* Logout is an *action*, not a section, so it does not toggle
            the `active` highlight. It is forwarded to the parent which
            handles the actual reset behaviour. */}
        <button
          type="button"
          title="Abmelden"
          aria-label="Abmelden"
          onClick={() => onAction?.('logout')}
          className="flex h-11 w-11 items-center justify-center rounded-xl text-muted transition hover:bg-pill hover:text-cream active:scale-95 focus-glow"
        >
          <IconLogout className="h-[22px] w-[22px]" />
        </button>
      </div>
    </aside>
  )
}
