import {
  CalendarDays,
  CircleHelp,
  House,
  MessageCircle,
  Settings,
  ShieldCheck,
  ShoppingBag,
  Users,
  type LucideIcon,
} from 'lucide-react'
import { Link, useLocation } from 'react-router-dom'
import { cn } from '../../lib/utils'
import { Icon } from '../ui/Icon'
import { Tooltip } from '../ui/Tooltip'
import { LogoMark } from './Wordmark'

export type RailKey = 'home' | 'players' | 'sessions' | 'market' | 'messages' | 'moderate' | 'settings' | 'help'

interface RailItem {
  key: RailKey
  label: string
  to: string
  icon: LucideIcon
  shortcut?: string[]
  badge?: number
}

const MAIN: RailItem[] = [
  { key: 'home', label: 'Home', to: '/app', icon: House, shortcut: ['Ctrl', '1'] },
  { key: 'players', label: 'Players', to: '/app/players', icon: Users, shortcut: ['Ctrl', '2'] },
  { key: 'sessions', label: 'Sessions', to: '/app/sessions', icon: CalendarDays, shortcut: ['Ctrl', '3'] },
  { key: 'market', label: 'Market', to: '/app/market', icon: ShoppingBag, shortcut: ['Ctrl', '4'] },
  { key: 'messages', label: 'Messages', to: '/app/messages', icon: MessageCircle, shortcut: ['Ctrl', '5'] },
]
const ADMIN: RailItem = { key: 'moderate', label: 'Moderate', to: '/app/admin', icon: ShieldCheck }
const BOTTOM: RailItem[] = [
  { key: 'settings', label: 'Settings', to: '/app/settings', icon: Settings, shortcut: ['Ctrl', ','] },
  { key: 'help', label: 'Help', to: '/app/help', icon: CircleHelp, shortcut: ['?'] },
]

/** Which rail item a path belongs to. /app/profile highlights nothing. */
export function railKeyFor(path: string): RailKey | null {
  if (path === '/app' || path === '/app/') return 'home'
  if (path.startsWith('/app/players')) return 'players'
  if (path.startsWith('/app/sessions')) return 'sessions'
  if (path.startsWith('/app/market') || path.startsWith('/app/sell')) return 'market'
  if (path.startsWith('/app/messages')) return 'messages'
  if (path.startsWith('/app/admin')) return 'moderate'
  if (path.startsWith('/app/settings')) return 'settings'
  if (path.startsWith('/app/help')) return 'help'
  return null
}

function RailLink({ item, active }: { item: RailItem; active: boolean }) {
  return (
    <Tooltip label={item.label} shortcut={item.shortcut} side="right" className="w-full max-md:w-auto max-md:flex-1">
      <Link
        to={item.to}
        aria-current={active ? 'page' : undefined}
        data-coach={item.key}
        className={cn(
          'rail-item group relative flex w-full flex-col items-center gap-1 rounded-[14px] px-1 py-2.5 transition-colors',
          'max-lg:py-3 max-md:py-2',
          active ? 'bg-accent/10 text-ink' : 'text-ink-2 hover:bg-ink/5 hover:text-ink',
        )}
      >
        {active && (
          <span
            aria-hidden
            className="rail-marker absolute -left-3 top-1/2 h-7 w-[3px] -translate-y-1/2 rounded-r-full bg-accent max-lg:-left-2 max-md:hidden"
          />
        )}
        <span className="relative">
          <Icon as={item.icon} size={22} className={active ? 'text-accent' : undefined} />
          {item.badge ? (
            <span
              aria-hidden
              className="absolute -right-2 -top-1.5 grid min-w-4 place-items-center rounded-full bg-accent px-1 text-[10px] font-bold leading-4 text-on-accent ring-2 ring-surface"
            >
              {item.badge}
            </span>
          ) : null}
        </span>
        <span className={cn('rail-label text-caption font-medium max-lg:sr-only max-md:not-sr-only max-md:text-[11px]', active && 'font-semibold')}>
          {item.label}
          {item.badge ? <span className="sr-only">, {item.badge} unread</span> : null}
        </span>
      </Link>
    </Tooltip>
  )
}

interface NavRailProps {
  admin?: boolean
  /** Unread message count for the Messages badge. */
  unread?: number
  /** Force the active item (used by /kit). Defaults to the current route. */
  active?: RailKey | null
  className?: string
}

/**
 * Left rail (104px). ≤1024px: icons only. ≤768px: bottom tab bar (main items only).
 * On short screens (or large text) it compacts by height, then scrolls; see .rail in components.css.
 * Positioning is done by the parent (AppShell), so /kit can render it inline.
 */
export function NavRail({ admin, unread = 2, active, className }: NavRailProps) {
  const { pathname } = useLocation()
  const current = active === undefined ? railKeyFor(pathname) : active
  const withBadge = MAIN.map((i) => (i.key === 'messages' && unread ? { ...i, badge: unread } : i))
  const main = admin ? [...withBadge, ADMIN] : withBadge

  return (
    <nav
      aria-label="Main"
      className={cn(
        'rail glass-card flex w-[var(--rail-w)] flex-col items-center rounded-panel px-3 py-4',
        'max-lg:w-[76px] max-lg:px-2',
        'max-md:w-auto max-md:flex-row max-md:rounded-[22px] max-md:px-2 max-md:py-1.5',
        className,
      )}
    >
      <Link to="/app" className="rail-logo mb-6 shrink-0 rounded-[14px] max-md:hidden">
        <span className="sr-only">Synergy home</span>
        <LogoMark />
      </Link>
      <ul className="rail-list flex w-full shrink-0 flex-col gap-1.5 max-md:flex-row max-md:gap-0.5">
        {main.map((item) => (
          <li key={item.key} className="flex max-md:flex-1">
            <RailLink item={item} active={current === item.key} />
          </li>
        ))}
      </ul>
      <ul className="rail-list mt-auto flex w-full shrink-0 flex-col gap-1.5 max-md:hidden">
        {BOTTOM.map((item) => (
          <li key={item.key} className="flex">
            <RailLink item={item} active={current === item.key} />
          </li>
        ))}
      </ul>
    </nav>
  )
}
