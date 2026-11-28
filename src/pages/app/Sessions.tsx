import { CalendarPlus, CalendarX, Grid2x2, List } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { SessionCard, SessionRow } from '../../components/cards/SessionCard'
import { usePage } from '../../components/layout/AppLayout'
import { Button, ButtonLink } from '../../components/ui/Button'
import { DropdownChip } from '../../components/ui/DropdownChip'
import { CardGrid, EmptyState } from '../../components/ui/Page'
import { Segmented } from '../../components/ui/Segmented'
import { useApp } from '../../context/AppState'
import { sessionStatus } from '../../data/sessions'
import type { Session, Sport } from '../../data/types'
import { useSessionActions } from '../../lib/sessionActions'

type Tab = 'upcoming' | 'mine' | 'hosting'

export default function Sessions() {
  usePage('Sessions')
  const navigate = useNavigate()
  const { sessions, isJoined } = useApp()
  const { join } = useSessionActions()
  const [tab, setTab] = useState<Tab>('upcoming')
  const [view, setView] = useState<'grid' | 'list'>('grid')
  const [sport, setSport] = useState<Sport | null>(null)
  const [when, setWhen] = useState<'week' | 'weekend' | null>(null)
  const [open, setOpen] = useState<'open' | 'free' | null>(null)

  const shown = useMemo(() => {
    return sessions
      .filter((s) => (tab === 'mine' ? s.playerIds.includes('me') : tab === 'hosting' ? s.hostId === 'me' : true))
      .filter((s) => !sport || s.sport === sport)
      .filter((s) => {
        if (!when) return true
        const d = new Date(s.start)
        const day = d.getDay()
        return when === 'weekend' ? day === 0 || day === 6 : d.getTime() < new Date('2025-12-01T00:00:00').getTime()
      })
      .filter((s) => (open === 'open' ? sessionStatus(s) !== 'full' : open === 'free' ? s.costRs === 0 : true))
      .sort((a, b) => a.start.localeCompare(b.start))
  }, [sessions, tab, sport, when, open])

  const onCardAction = (s: Session) => {
    if (isJoined(s.id) || sessionStatus(s) === 'full') navigate(`/app/sessions/${s.id}`)
    else join(s)
  }

  return (
    <div className="mx-auto max-w-[1240px]">
      <div className="flex flex-wrap items-center gap-3">
        <Segmented
          label="Which sessions"
          value={tab}
          onChange={setTab}
          options={[
            { value: 'upcoming', label: 'Upcoming' },
            { value: 'mine', label: 'Mine' },
            { value: 'hosting', label: 'Hosting' },
          ]}
        />
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filters">
          <DropdownChip
            label="Sport"
            value={sport}
            onChange={setSport}
            anyLabel="Any sport"
            options={(['Football', 'Badminton', 'Cricket', 'Padel', 'Basketball', 'Gym'] as Sport[]).map((s) => ({ value: s, label: s }))}
          />
          <DropdownChip
            label="When"
            value={when}
            onChange={setWhen}
            anyLabel="Any day"
            options={[
              { value: 'week', label: 'This week' },
              { value: 'weekend', label: 'Weekends' },
            ]}
          />
          <DropdownChip
            label="Show"
            value={open}
            onChange={setOpen}
            anyLabel="Everything"
            options={[
              { value: 'open', label: 'Has open spots' },
              { value: 'free', label: 'Free only' },
            ]}
          />
        </div>
        <div className="ml-auto flex items-center gap-3">
          <Segmented
            label="Layout"
            iconOnly
            size="sm"
            value={view}
            onChange={setView}
            options={[
              { value: 'grid', label: 'Grid view', icon: Grid2x2 },
              { value: 'list', label: 'List view', icon: List },
            ]}
          />
          <ButtonLink to="/app/sessions/new" variant="primary" icon={CalendarPlus} aria-keyshortcuts="Control+N">
            Create session
          </ButtonLink>
        </div>
      </div>

      <p className="mt-4 text-label text-ink-2" aria-live="polite">
        {shown.length} {shown.length === 1 ? 'session' : 'sessions'}
      </p>

      <div className="mt-3">
        <h2 className="sr-only">Sessions list</h2>
        {shown.length === 0 ? (
          <EmptyState
            icon={CalendarX}
            title={tab === 'hosting' ? "You're not hosting anything yet" : 'No sessions match'}
            body={tab === 'hosting' ? 'Create a session and we show it to players nearby.' : 'Try another sport or day.'}
          >
            {tab === 'hosting' ? (
              <ButtonLink to="/app/sessions/new" variant="secondary" icon={CalendarPlus}>
                Create session
              </ButtonLink>
            ) : (
              <Button
                variant="secondary"
                onClick={() => {
                  setSport(null)
                  setWhen(null)
                  setOpen(null)
                  setTab('upcoming')
                }}
              >
                Clear filters
              </Button>
            )}
          </EmptyState>
        ) : view === 'grid' ? (
          <CardGrid min={290}>
            {shown.map((s) => (
              <SessionCard key={s.id} session={s} joined={isJoined(s.id)} onJoin={onCardAction} />
            ))}
          </CardGrid>
        ) : (
          <div className="glass-card rounded-panel p-2">
            {shown.map((s) => (
              <SessionRow key={s.id} session={s} joined={isJoined(s.id)} />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
