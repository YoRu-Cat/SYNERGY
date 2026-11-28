import { AnimatePresence, motion } from 'framer-motion'
import {
  Accessibility,
  CalendarDays,
  CalendarPlus,
  CircleHelp,
  Clock,
  Moon,
  Play,
  Search,
  Settings,
  ShoppingBag,
  Tag,
  Users,
  type LucideIcon,
} from 'lucide-react'
import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from 'react'
import { createPortal } from 'react-dom'
import { useNavigate } from 'react-router-dom'
import { useApp } from '../../context/AppState'
import { useTheme } from '../../context/ThemeContext'
import { players } from '../../data/players'
import { lockScroll, unlockScroll } from '../../lib/smoothScroll'
import { cn, formatDay, formatRs } from '../../lib/utils'
import { Avatar } from '../ui/Avatar'
import { Icon } from '../ui/Icon'
import { Keys } from '../ui/Kbd'

interface Item {
  id: string
  group: 'People' | 'Sessions' | 'Gear' | 'Actions' | 'Recent'
  label: string
  hint?: string
  icon?: LucideIcon
  initials?: string
  keywords: string
  shortcut?: string[]
  run: () => void
}

const SPORTS = ['football', 'cricket', 'badminton', 'padel', 'tennis', 'gym', 'basketball', 'running']
const AREAS = ['model town', 'johar town', 'gulberg', 'dha', 'garden town', 'faisal town', 'fast']

/** Reads a free-text query into chips, e.g. "badminton near me saturday" → Sport · Distance · When. */
function understand(q: string): string[] {
  const s = q.toLowerCase()
  const chips: string[] = []
  const sport = SPORTS.find((x) => s.includes(x))
  if (sport) chips.push(`Sport: ${sport[0].toUpperCase()}${sport.slice(1)}`)
  const area = AREAS.find((x) => s.includes(x))
  if (area) chips.push(`Area: ${area.replace(/\b\w/g, (c) => c.toUpperCase())}`)
  if (/near|nearby|close/.test(s)) chips.push('Distance: within 3 km')
  const day = ['today', 'tomorrow', 'tonight', 'weekend', 'friday', 'saturday', 'sunday', 'monday', 'tuesday', 'wednesday', 'thursday'].find((d) => s.includes(d))
  if (day) chips.push(`When: ${day[0].toUpperCase()}${day.slice(1)}`)
  if (/beginner|intermediate|advanced/.test(s)) chips.push(`Skill: ${s.match(/beginner|intermediate|advanced/)![0].replace(/^\w/, (c) => c.toUpperCase())}`)
  if (/cheap|under|budget/.test(s)) chips.push('Price: low to high')
  return chips
}

export function CommandPalette({ open, onClose }: { open: boolean; onClose: () => void }) {
  const navigate = useNavigate()
  const { sessions, listings } = useApp()
  const { toggle, resolved } = useTheme()
  const [q, setQ] = useState('')
  const [active, setActive] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)
  const listRef = useRef<HTMLDivElement>(null)
  const restore = useRef<HTMLElement | null>(null)
  const id = useId()

  const go = (to: string) => () => {
    onClose()
    navigate(to)
  }

  const all: Item[] = useMemo(() => {
    const actions: Item[] = [
      { id: 'a-new', group: 'Actions', label: 'Create session', icon: CalendarPlus, keywords: 'new create host game session', shortcut: ['Ctrl', 'N'], run: go('/app/sessions/new') },
      { id: 'a-sell', group: 'Actions', label: 'Sell gear', icon: Tag, keywords: 'sell listing gear post', run: go('/app/sell') },
      { id: 'a-players', group: 'Actions', label: 'Find players', icon: Users, keywords: 'find players people search', shortcut: ['Ctrl', '2'], run: go('/app/players') },
      { id: 'a-a11y', group: 'Actions', label: 'Accessibility settings', icon: Accessibility, keywords: 'accessibility text size narration colour blind contrast', shortcut: ['Ctrl', 'Alt', 'A'], run: go('/app/settings/accessibility') },
      { id: 'a-settings', group: 'Actions', label: 'Appearance settings', icon: Settings, keywords: 'settings appearance theme', shortcut: ['Ctrl', ','], run: go('/app/settings') },
      {
        id: 'a-theme',
        group: 'Actions',
        label: `Switch to ${resolved === 'dark' ? 'light' : 'dark'} theme`,
        icon: Moon,
        keywords: 'theme dark light mode',
        run: () => {
          toggle()
          onClose()
        },
      },
      { id: 'a-help', group: 'Actions', label: 'Help centre', icon: CircleHelp, keywords: 'help support how to', run: go('/app/help') },
      { id: 'a-intro', group: 'Actions', label: 'Replay intro', icon: Play, keywords: 'intro replay handshake dap loading animation', run: go('/?intro=1') },
    ]
    const people: Item[] = players.map((p) => ({
      id: `p-${p.id}`,
      group: 'People',
      label: p.name,
      hint: `${p.skill} · ${p.sports.join(', ')} · ${p.distanceKm.toFixed(1)} km`,
      initials: p.initials,
      keywords: `${p.name} ${p.area} ${p.skill} ${p.sports.join(' ')}`.toLowerCase(),
      run: go(`/app/players/${p.id}`),
    }))
    const sess: Item[] = sessions.map((s) => ({
      id: `s-${s.id}`,
      group: 'Sessions',
      label: s.title,
      hint: `${formatDay(s.start)} · ${s.area} · ${s.playerIds.length}/${s.capacity}`,
      icon: CalendarDays,
      keywords: `${s.title} ${s.sport} ${s.area} ${s.place} ${formatDay(s.start)}`.toLowerCase(),
      run: go(`/app/sessions/${s.id}`),
    }))
    const gear: Item[] = listings.map((l) => ({
      id: `l-${l.id}`,
      group: 'Gear',
      label: l.title,
      hint: `${formatRs(l.priceRs)} · ${l.condition}`,
      icon: ShoppingBag,
      keywords: `${l.title} ${l.sport} ${l.condition}`.toLowerCase(),
      run: go(`/app/market/${l.id}`),
    }))
    return [...people, ...sess, ...gear, ...actions]
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sessions, listings, resolved])

  const results: Item[] = useMemo(() => {
    const s = q.trim().toLowerCase()
    if (!s) {
      const recent = ['s-friday-football', 'p-hamza-naveed', 'l-yonex-astrox-88d']
        .map((rid) => all.find((x) => x.id === rid))
        .filter((x): x is Item => !!x)
        .map((x) => ({ ...x, group: 'Recent' as const, icon: x.icon ?? Clock }))
      return [...recent, ...all.filter((x) => x.group === 'Actions')]
    }
    const words = s.split(/\s+/).filter((w) => !['near', 'me', 'nearby', 'for', 'a', 'the', 'in', 'this', 'under'].includes(w))
    // Rank by how many words match (title hits count double), then keep each group together,
    // ordering groups by their best match so "badminton saturday" puts Sessions first.
    const scored = all
      .map((x) => ({
        x,
        score: words.reduce((n, w) => n + (x.label.toLowerCase().includes(w) ? 2 : x.keywords.includes(w) ? 1 : 0), 0),
      }))
      .filter((r) => words.length === 0 || r.score > 0)
    const best: Record<string, number> = {}
    scored.forEach((r) => (best[r.x.group] = Math.max(best[r.x.group] ?? 0, r.score)))
    return scored
      .sort((a, b) => best[b.x.group] - best[a.x.group] || (a.x.group === b.x.group ? b.score - a.score : a.x.group.localeCompare(b.x.group)))
      .map((r) => r.x)
      .slice(0, 14)
  }, [q, all])

  const chips = understand(q)

  useEffect(() => {
    if (open) {
      restore.current = document.activeElement as HTMLElement | null
      setQ('')
      setActive(0)
      requestAnimationFrame(() => inputRef.current?.focus())
    } else {
      restore.current?.focus?.()
    }
  }, [open])

  useEffect(() => {
    if (!open) return
    lockScroll()
    return unlockScroll
  }, [open])

  useEffect(() => setActive(0), [q])

  useEffect(() => {
    listRef.current?.querySelector(`[data-idx="${active}"]`)?.scrollIntoView({ block: 'nearest' })
  }, [active])

  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setActive((a) => Math.min(results.length - 1, a + 1))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setActive((a) => Math.max(0, a - 1))
    } else if (e.key === 'Enter') {
      e.preventDefault()
      results[active]?.run()
    } else if (e.key === 'Escape') {
      e.preventDefault()
      onClose()
    } else if (e.key === 'Tab') {
      e.preventDefault()
    }
  }

  let lastGroup = ''

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[95] flex justify-center px-4 pt-[12vh]"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.15 }}
        >
          <div aria-hidden className="absolute inset-0 bg-[var(--scrim)] backdrop-blur-[3px]" onClick={onClose} />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Command palette"
            initial={{ opacity: 0, y: -8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ duration: 0.18 }}
            className="glass-overlay relative flex max-h-[70vh] w-full max-w-[640px] flex-col overflow-hidden rounded-modal"
          >
            <div className="flex items-center gap-3 border-b border-line px-5">
              <Icon as={Search} size={20} className="text-ink-2" />
              <input
                ref={inputRef}
                role="combobox"
                aria-expanded="true"
                aria-controls={`${id}-list`}
                aria-activedescendant={results[active] ? `${id}-${active}` : undefined}
                aria-autocomplete="list"
                aria-label="Search people, sessions, gear and actions"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                onKeyDown={onKey}
                placeholder="Try “badminton near me saturday”"
                className="h-16 flex-1 bg-transparent text-h2 text-ink outline-none placeholder:text-ink-3"
              />
              <Keys keys={['Esc']} />
            </div>
            {chips.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5 border-b border-line px-5 py-2.5" aria-live="polite">
                <span className="text-caption font-medium text-ink-2">Understood as</span>
                {chips.map((c) => (
                  <span key={c} className="pill" data-tone="accent">
                    {c}
                  </span>
                ))}
              </div>
            )}
            <div ref={listRef} id={`${id}-list`} role="listbox" aria-label="Results" className="flex-1 overflow-y-auto p-2">
              {results.length === 0 && <p className="px-4 py-10 text-center text-ink-2">No matches. Try a sport, a name or an area.</p>}
              {results.map((r, i) => {
                const header = r.group !== lastGroup
                lastGroup = r.group
                return (
                  <div key={`${r.group}-${r.id}`}>
                    {header && (
                      <p role="presentation" className="px-3 pb-1 pt-3 text-caption font-semibold uppercase tracking-[0.08em] text-ink-3">
                        {r.group}
                      </p>
                    )}
                    <div
                      id={`${id}-${i}`}
                      data-idx={i}
                      role="option"
                      aria-selected={i === active}
                      onMouseMove={() => setActive(i)}
                      onClick={() => r.run()}
                      className={cn(
                        'flex cursor-pointer items-center gap-3 rounded-[12px] px-3 py-2.5',
                        i === active ? 'bg-accent/10' : 'hover:bg-ink/5',
                      )}
                    >
                      {r.initials ? (
                        <Avatar initials={r.initials} size={32} />
                      ) : (
                        <span className="grid size-8 place-items-center rounded-[10px] bg-ink/6 text-ink-2">
                          {r.icon && <Icon as={r.icon} size={17} />}
                        </span>
                      )}
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-medium text-ink">{r.label}</p>
                        {r.hint && <p className="truncate text-caption text-ink-2">{r.hint}</p>}
                      </div>
                      {r.shortcut && <Keys keys={r.shortcut} />}
                    </div>
                  </div>
                )
              })}
            </div>
            <div className="flex items-center gap-4 border-t border-line px-5 py-2.5 text-caption text-ink-2">
              <span className="flex items-center gap-1.5"><Keys keys={['↑', '↓']} /> move</span>
              <span className="flex items-center gap-1.5"><Keys keys={['Enter']} /> open</span>
              <span className="flex items-center gap-1.5"><Keys keys={['Esc']} /> close</span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  )
}
