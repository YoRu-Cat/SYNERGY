import { Search, SearchX, X } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { PlayerCard } from '../../components/cards/PlayerCard'
import { usePage } from '../../components/layout/AppLayout'
import { InviteDialog } from '../../components/overlays/InviteDialog'
import { Button } from '../../components/ui/Button'
import { RemovableChip } from '../../components/ui/Chip'
import { DropdownChip } from '../../components/ui/DropdownChip'
import { Icon } from '../../components/ui/Icon'
import { CardGrid, EmptyState } from '../../components/ui/Page'
import { SkeletonCard } from '../../components/ui/Progress'
import { useApp } from '../../context/AppState'
import { players } from '../../data/players'
import type { Player, Skill, Sport } from '../../data/types'

const AVAILABILITY: Record<string, string[]> = {
  'hamza-naveed': ['weekday-evenings', 'weekend-evenings'],
  'sara-butt': ['weekday-evenings', 'weekend-mornings'],
  'usman-farooq': ['weekend-mornings', 'weekend-evenings'],
  'zoya-khan': ['weekday-mornings', 'weekend-mornings'],
  'bilal-ahmed': ['weekday-evenings', 'weekend-evenings'],
  'ayesha-tariq': ['weekday-evenings'],
}

const SPORT_OPTIONS: Sport[] = ['Football', 'Cricket', 'Badminton', 'Padel', 'Gym', 'Basketball']
const DIST = [
  { value: '1', label: 'Within 1 km' },
  { value: '2', label: 'Within 2 km' },
  { value: '3', label: 'Within 3 km' },
  { value: '5', label: 'Within 5 km' },
]
const AVAIL = [
  { value: 'weekday-mornings', label: 'Weekday mornings' },
  { value: 'weekday-evenings', label: 'Weekday evenings' },
  { value: 'weekend-mornings', label: 'Weekend mornings' },
  { value: 'weekend-evenings', label: 'Weekend evenings' },
]

export default function Players() {
  usePage('Find players')
  const navigate = useNavigate()
  const { startConversation } = useApp()
  const [params, setParams] = useSearchParams()
  const [q, setQ] = useState(params.get('q') ?? '')
  const [sport, setSport] = useState<Sport | null>((params.get('sport') as Sport) ?? null)
  const [skill, setSkill] = useState<Skill | null>(null)
  const [dist, setDist] = useState<string | null>(params.get('km'))
  const [avail, setAvail] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [invite, setInvite] = useState<Player | null>(null)

  // Brief skeleton state on first load and whenever filters change [05b].
  useEffect(() => {
    setLoading(true)
    const t = window.setTimeout(() => setLoading(false), 450)
    return () => window.clearTimeout(t)
  }, [sport, skill, dist, avail])

  useEffect(() => {
    const p = new URLSearchParams()
    if (q) p.set('q', q)
    if (sport) p.set('sport', sport)
    if (dist) p.set('km', dist)
    setParams(p, { replace: true })
  }, [q, sport, dist, setParams])

  const results = useMemo(() => {
    const s = q.trim().toLowerCase()
    return players
      .filter((p) => !s || `${p.name} ${p.area} ${p.sports.join(' ')}`.toLowerCase().includes(s))
      .filter((p) => !sport || p.sports.includes(sport))
      .filter((p) => !skill || p.skill === skill)
      .filter((p) => !dist || p.distanceKm <= Number(dist))
      .filter((p) => !avail || AVAILABILITY[p.id]?.includes(avail))
      .sort((a, b) => a.distanceKm - b.distanceKm)
  }, [q, sport, skill, dist, avail])

  const active = [
    sport && { label: sport, clear: () => setSport(null) },
    skill && { label: skill, clear: () => setSkill(null) },
    dist && { label: `Within ${dist} km`, clear: () => setDist(null) },
    avail && { label: AVAIL.find((a) => a.value === avail)!.label, clear: () => setAvail(null) },
  ].filter(Boolean) as Array<{ label: string; clear: () => void }>

  const clearAll = () => {
    setQ('')
    setSport(null)
    setSkill(null)
    setDist(null)
    setAvail(null)
  }

  const message = (p: Player) => {
    const id = startConversation(p.id)
    navigate(`/app/messages/${id}`)
  }

  return (
    <div className="mx-auto max-w-[1240px]">
      <div className="flex flex-wrap items-center gap-3">
        <div className="field-box glass-thin min-w-[260px] flex-1 basis-[320px]">
          <Icon as={Search} size={18} className="text-ink-2" />
          <label htmlFor="player-search" className="sr-only">
            Search players by name, area or sport
          </label>
          <input
            id="player-search"
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search by name, area or sport"
          />
          {q && (
            <button type="button" aria-label="Clear search" onClick={() => setQ('')} className="grid size-8 place-items-center rounded-full text-ink-2 hover:bg-ink/6">
              <Icon as={X} size={16} />
            </button>
          )}
        </div>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filters">
          <DropdownChip label="Sport" value={sport} onChange={setSport} anyLabel="Any sport" options={SPORT_OPTIONS.map((s) => ({ value: s, label: s }))} />
          <DropdownChip
            label="Skill"
            value={skill}
            onChange={setSkill}
            anyLabel="Any skill"
            options={(['Beginner', 'Intermediate', 'Advanced'] as Skill[]).map((s) => ({ value: s, label: s }))}
          />
          <DropdownChip label="Distance" value={dist} onChange={setDist} anyLabel="Any distance" options={DIST} />
          <DropdownChip label="Availability" value={avail} onChange={setAvail} anyLabel="Any time" options={AVAIL} />
        </div>
      </div>

      <div className="mt-4 flex min-h-9 flex-wrap items-center gap-2">
        <p className="mr-1 text-label text-ink-2" aria-live="polite">
          {loading ? 'Finding players…' : `${results.length} ${results.length === 1 ? 'player' : 'players'} near Model Town`}
        </p>
        {active.map((a) => (
          <RemovableChip key={a.label} label={a.label} onRemove={a.clear}>
            {a.label}
          </RemovableChip>
        ))}
        {active.length > 1 && (
          <Button size="sm" variant="ghost" onClick={clearAll}>
            Clear all
          </Button>
        )}
      </div>

      <div className="mt-4">
        <h2 className="sr-only">Players</h2>
        {loading ? (
          <CardGrid busy>
            {Array.from({ length: 6 }, (_, i) => (
              <SkeletonCard key={i} />
            ))}
          </CardGrid>
        ) : results.length === 0 ? (
          <EmptyState
            icon={SearchX}
            title="No players match yet"
            body={dist && Number(dist) < 5 ? `Nobody within ${dist} km fits these filters. Most players are 2–4 km away.` : 'Try fewer filters or another sport.'}
          >
            {(!dist || Number(dist) < 5) && (
              <Button variant="secondary" onClick={() => setDist('5')}>
                Widen to 5 km
              </Button>
            )}
            <Button variant="ghost" onClick={clearAll}>
              Clear all
            </Button>
          </EmptyState>
        ) : (
          <CardGrid>
            {results.map((p) => (
              <PlayerCard key={p.id} player={p} onMessage={message} onInvite={setInvite} />
            ))}
          </CardGrid>
        )}
      </div>

      <InviteDialog player={invite} onClose={() => setInvite(null)} />
    </div>
  )
}
