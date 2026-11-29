import { ArrowLeft, Bell, Moon, Search, Sun } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useResolvedTheme, useTheme } from '../../context/ThemeContext'
import { me } from '../../data/players'
import { cn } from '../../lib/utils'
import { Avatar } from '../ui/Avatar'
import { IconButton } from '../ui/Button'
import { Icon } from '../ui/Icon'
import { Keys } from '../ui/Kbd'
import { Tooltip } from '../ui/Tooltip'

interface TopBarProps {
  title: string
  /** Show a Back button. Pass a path, or true to go back in history. */
  back?: string | true
  unread?: number
  onSearch?: () => void
  onBell?: () => void
  bellOpen?: boolean
  className?: string
}

/** 64px glass (level 1) top bar: title, optional Back, Ctrl K search, theme toggle, bell, avatar. */
export function TopBar({ title, back, unread = 3, onSearch, onBell, bellOpen, className }: TopBarProps) {
  const navigate = useNavigate()
  const { toggle } = useTheme()
  const theme = useResolvedTheme()
  const nextTheme = theme === 'dark' ? 'light' : 'dark'

  return (
    <header className={cn('glass-thin flex h-16 items-center gap-3 rounded-card pl-3 pr-3', className)}>
      {back && (
        <IconButton
          label="Back"
          icon={ArrowLeft}
          onClick={() => (back === true ? navigate(-1) : navigate(back))}
        />
      )}
      <h1 className={cn('min-w-0 truncate text-h1 text-ink', !back && 'pl-3')}>{title}</h1>

      <div className="ml-auto flex items-center gap-1.5">
        <button
          type="button"
          onClick={onSearch}
          aria-keyshortcuts="Control+K"
          data-coach="search"
          className="field-box mr-1.5 h-11 w-[min(340px,30vw)] cursor-text [:root:is([data-ts='150'],[data-ts='200'])_&]:w-11 [:root:is([data-ts='150'],[data-ts='200'])_&]:px-3 text-left text-ink-3 max-md:hidden"
        >
          <Icon as={Search} size={18} className="text-ink-2" />
          <span className="ts-hide flex-1 truncate text-body">Search players, sessions, gear</span>
          <span aria-hidden className="ts-hide">
            <Keys keys={['Ctrl', 'K']} />
          </span>
          <span className="sr-only">Search (Ctrl K)</span>
        </button>
        <IconButton label="Search" icon={Search} onClick={onSearch} className="md:hidden" shortcut={['Ctrl', 'K']} />
        <IconButton
          label={`Switch to ${nextTheme} theme`}
          icon={theme === 'dark' ? Sun : Moon}
          onClick={toggle}
        />
        <IconButton
          label={unread ? `Notifications, ${unread} new` : 'Notifications'}
          icon={Bell}
          onClick={onBell}
          data-bell
          aria-haspopup="dialog"
          aria-expanded={bellOpen ?? false}
        >
          {unread > 0 && (
            <span
              aria-hidden
              className="absolute right-1.5 top-1.5 grid min-w-4 place-items-center rounded-full bg-danger px-1 text-[10px] font-bold leading-4 text-on-accent ring-2 ring-surface"
            >
              {unread}
            </span>
          )}
        </IconButton>
        <Tooltip label="Your profile" side="bottom">
          <button
            type="button"
            onClick={() => navigate('/app/profile')}
            aria-label={`${me.initials}, your profile`}
            className="ml-1 rounded-full"
          >
            <Avatar initials={me.initials} size={40} />
          </button>
        </Tooltip>
      </div>
    </header>
  )
}
