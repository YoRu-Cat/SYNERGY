import { CalendarPlus, MapPin, Minus, Plus, TriangleAlert, Trash2 } from 'lucide-react'
import { useId, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { SessionCard } from '../../components/cards/SessionCard'
import { usePage } from '../../components/layout/AppLayout'
import { Button } from '../../components/ui/Button'
import { Chip } from '../../components/ui/Chip'
import { Icon } from '../../components/ui/Icon'
import { TextField } from '../../components/ui/Input'
import { Modal } from '../../components/ui/Modal'
import { Panel } from '../../components/ui/Page'
import { Segmented } from '../../components/ui/Segmented'
import { useToast } from '../../components/ui/Toast'
import { useApp } from '../../context/AppState'
import { DEMO_NOW } from '../../data/players'
import type { Session, Skill, Sport } from '../../data/types'
import { useHaptics } from '../../lib/haptics'
import { formatTime } from '../../lib/utils'

const SPORTS: Sport[] = ['Football', 'Badminton', 'Cricket', 'Padel', 'Basketball', 'Gym']
const PLACES = [
  { place: 'Model Town ground, Block C', area: 'Model Town' },
  { place: 'Model Town Club, court 2', area: 'Model Town' },
  { place: 'Johar Town courts', area: 'Johar Town' },
  { place: 'FAST campus nets, Faisal Town', area: 'Faisal Town' },
  { place: 'Padel Arena, DHA Phase 5', area: 'DHA Phase 5' },
  { place: 'Padel Hub, Gulberg III', area: 'Gulberg III' },
  { place: 'Garden Town community court', area: 'Garden Town' },
  { place: 'Race Course Park track', area: 'Jail Road' },
  { place: 'Punjab Stadium futsal courts', area: 'Ferozepur Road' },
]

const pad = (n: number) => String(n).padStart(2, '0')
const isoDate = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`

export default function CreateSession() {
  usePage('Create session', '/app/sessions')
  const navigate = useNavigate()
  const { sessions, createSession, online } = useApp()
  const toast = useToast()
  const buzz = useHaptics()
  const listId = useId()

  const minDate = isoDate(DEMO_NOW)
  const [sport, setSport] = useState<Sport>('Football')
  const [title, setTitle] = useState('')
  const [date, setDate] = useState('2025-11-29')
  const [time, setTime] = useState('18:00')
  const [hours, setHours] = useState('1.5')
  const [place, setPlace] = useState('')
  const [showSuggest, setShowSuggest] = useState(false)
  const [limit, setLimit] = useState(10)
  const [cost, setCost] = useState('')
  const [skill, setSkill] = useState<Skill | 'Any'>('Any')
  const [tried, setTried] = useState(false)
  const [confirmCancel, setConfirmCancel] = useState(false)

  const dirty = !!(title || place || cost) || sport !== 'Football' || limit !== 10
  const start = `${date}T${time}:00`
  const endDate = new Date(new Date(start).getTime() + Number(hours) * 3600_000)
  const end = `${isoDate(endDate)}T${pad(endDate.getHours())}:${pad(endDate.getMinutes())}:00`
  const area = PLACES.find((p) => p.place === place)?.area ?? (place.split(',').pop()?.trim() || 'Lahore')

  const errors = {
    title: !title.trim() ? 'Give it a short name, like “Saturday futsal”.' : undefined,
    date: date < minDate ? 'That date has passed. Pick today or later.' : undefined,
    place: !place.trim() ? 'Where are you playing? Pick a suggestion or type a place.' : undefined,
    cost: cost && (!/^\d+$/.test(cost) || Number(cost) > 20000) ? 'Enter a whole number in rupees, up to Rs 20,000.' : undefined,
  }
  const valid = !Object.values(errors).some(Boolean)

  const clash = useMemo(() => {
    const s0 = new Date(start).getTime()
    const s1 = endDate.getTime()
    return sessions.find((s) => {
      if (!s.playerIds.includes('me')) return false
      const a = new Date(s.start).getTime()
      const b = s.end ? new Date(s.end).getTime() : a + 3600_000
      return s0 < b && a < s1
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sessions, start, hours])

  const preview: Session = {
    id: 'preview',
    title: title || `${sport} session`,
    sport,
    start,
    end,
    place: place || 'Pick a place',
    area,
    hostId: 'me',
    costRs: Number(cost) || 0,
    capacity: limit,
    playerIds: ['me'],
    skill: skill === 'Any' ? undefined : skill,
  }

  const submit = () => {
    setTried(true)
    if (!valid) {
      buzz('error')
      document.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus()
      return
    }
    const s = createSession({ title: title.trim(), sport, start, end, place, area, costRs: Number(cost) || 0, capacity: limit, skill: skill === 'Any' ? undefined : skill })
    buzz('success')
    toast.show({ title: `${s.title} is live`, description: 'Players nearby can see it and join now.' })
    navigate(`/app/sessions/${s.id}`)
  }

  const suggestions = PLACES.filter((p) => p.place.toLowerCase().includes(place.toLowerCase()) && p.place !== place)

  return (
    <div className="ts-stack mx-auto grid max-w-[1100px] grid-cols-[minmax(0,1fr)_340px] gap-5 max-lg:grid-cols-1">
      <form
        noValidate
        onSubmit={(e) => {
          e.preventDefault()
          submit()
        }}
        className="space-y-5"
      >
        <Panel aria-labelledby="what-h" className="p-6">
          <h2 id="what-h" className="text-h2 text-ink">
            What are you playing?
          </h2>
          <div className="mt-4 flex flex-wrap gap-2" role="radiogroup" aria-label="Sport">
            {SPORTS.map((s) => (
              <Chip key={s} role="radio" aria-checked={sport === s} aria-pressed={undefined} selected={sport === s} onClick={() => setSport(s)}>
                {s}
              </Chip>
            ))}
          </div>
          <TextField
            containerClassName="mt-5"
            label="Session name"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder={`e.g. Saturday ${sport.toLowerCase()}`}
            error={tried ? errors.title : undefined}
            maxLength={40}
          />
          <div className="mt-5">
            <p className="mb-1.5 text-label font-medium text-ink" id="skill-l">
              Skill level
            </p>
            <Segmented
              label="Skill level"
              value={skill}
              onChange={setSkill}
              options={[
                { value: 'Any', label: 'Anyone' },
                { value: 'Beginner', label: 'Beginner' },
                { value: 'Intermediate', label: 'Intermediate' },
                { value: 'Advanced', label: 'Advanced' },
              ]}
            />
          </div>
        </Panel>

        <Panel aria-labelledby="when-h" className="p-6">
          <h2 id="when-h" className="text-h2 text-ink">
            When and where
          </h2>
          <div className="mt-4 grid grid-cols-3 gap-4 max-sm:grid-cols-1">
            <TextField label="Date" type="date" min={minDate} value={date} onChange={(e) => setDate(e.target.value)} error={errors.date} />
            <TextField label="Start time" type="time" value={time} step={900} onChange={(e) => setTime(e.target.value)} />
            <div className="flex flex-col gap-1.5">
              <label htmlFor="dur" className="text-label font-medium text-ink">
                Length
              </label>
              <div className="field-box">
                <select id="dur" value={hours} onChange={(e) => setHours(e.target.value)}>
                  <option value="1">1 hour</option>
                  <option value="1.5">1.5 hours</option>
                  <option value="2">2 hours</option>
                  <option value="3">3 hours</option>
                </select>
              </div>
            </div>
          </div>

          {clash && (
            <div role="alert" className="mt-4 flex items-start gap-3 rounded-[14px] bg-warning/12 px-4 py-3 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--warning)_35%,transparent)]">
              <Icon as={TriangleAlert} size={18} className="mt-0.5 text-warning" />
              <p className="text-body text-ink">
                <span className="font-semibold">This clashes with {clash.title}</span> ({formatTime(clash.start, clash.end)}), which you've already joined. You can still create it.
              </p>
            </div>
          )}

          <div className="relative mt-5">
            <TextField
              label="Place"
              icon={MapPin}
              value={place}
              onChange={(e) => {
                setPlace(e.target.value)
                setShowSuggest(true)
              }}
              onFocus={() => setShowSuggest(true)}
              onBlur={() => window.setTimeout(() => setShowSuggest(false), 150)}
              placeholder="Search grounds, courts and gyms in Lahore"
              error={tried ? errors.place : undefined}
              role="combobox"
              aria-expanded={showSuggest && suggestions.length > 0}
              aria-controls={listId}
              aria-autocomplete="list"
              autoComplete="off"
            />
            {showSuggest && suggestions.length > 0 && (
              <ul id={listId} role="listbox" aria-label="Suggested places" className="glass-overlay absolute inset-x-0 top-[76px] z-30 max-h-64 overflow-y-auto rounded-[16px] p-1.5">
                {suggestions.map((p) => (
                  <li
                    key={p.place}
                    role="option"
                    aria-selected={false}
                    onMouseDown={(e) => {
                      e.preventDefault()
                      setPlace(p.place)
                      setShowSuggest(false)
                    }}
                    className="flex cursor-pointer items-center gap-2.5 rounded-[10px] px-3 py-2 hover:bg-ink/6"
                  >
                    <Icon as={MapPin} size={16} className="text-ink-2" />
                    <span className="font-medium text-ink">{p.place}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </Panel>

        <Panel aria-labelledby="who-h" className="p-6">
          <h2 id="who-h" className="text-h2 text-ink">
            Players and cost
          </h2>
          <div className="mt-4 grid grid-cols-2 gap-5 max-sm:grid-cols-1">
            <div>
              <p id="limit-l" className="mb-1.5 text-label font-medium text-ink">
                Player limit
              </p>
              <div className="flex items-center gap-2" role="group" aria-labelledby="limit-l">
                <Button variant="secondary" className="btn-icon" aria-label="One fewer player" disabled={limit <= 2} onClick={() => setLimit((l) => Math.max(2, l - 1))}>
                  <Icon as={Minus} size={18} />
                </Button>
                <output aria-live="polite" className="w-16 text-center font-display text-h1 text-ink">
                  {limit}
                </output>
                <Button variant="secondary" className="btn-icon" aria-label="One more player" disabled={limit >= 30} onClick={() => setLimit((l) => Math.min(30, l + 1))}>
                  <Icon as={Plus} size={18} />
                </Button>
              </div>
              <p className="mt-1.5 text-caption text-ink-2">At least 2, including you.</p>
            </div>
            <TextField
              label="Cost per player (Rs)"
              inputMode="numeric"
              value={cost}
              onChange={(e) => setCost(e.target.value.replace(/[^\d]/g, ''))}
              placeholder="0 for free"
              helper="Leave empty if it's free."
              error={errors.cost}
            />
          </div>
        </Panel>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <Button variant="ghost" onClick={() => (dirty ? setConfirmCancel(true) : navigate('/app/sessions'))}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" size="lg" icon={CalendarPlus} disabled={!online}>
            {online ? 'Create session' : 'Paused while offline'}
          </Button>
        </div>
      </form>

      <aside aria-label="Live preview" className="max-lg:order-first">
        <div className="lg:sticky lg:top-[100px]">
          <p className="mb-2 text-caption font-semibold uppercase tracking-[0.08em] text-ink-2">Live preview</p>
          <div inert className="pointer-events-none">
            <SessionCard session={preview} />
          </div>
          <p className="mt-3 text-caption text-ink-2">This is how players nearby will see it.</p>
        </div>
      </aside>

      <Modal
        open={confirmCancel}
        onClose={() => setConfirmCancel(false)}
        icon={Trash2}
        iconTone="danger"
        title="Discard this session?"
        description="You'll lose what you've filled in. Nothing has been shared yet."
        footer={
          <>
            <Button variant="secondary" onClick={() => setConfirmCancel(false)}>
              Keep editing
            </Button>
            <Button variant="danger-filled" onClick={() => navigate('/app/sessions')}>
              Discard
            </Button>
          </>
        }
      />
    </div>
  )
}
