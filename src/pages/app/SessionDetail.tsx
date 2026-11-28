import { Ban, CalendarDays, CalendarX, Check, Clock, ListPlus, LogOut, MapPin, MessageCircle, Navigation, Share2, Users, Wallet } from 'lucide-react'
import { useNavigate, useParams } from 'react-router-dom'
import { ArtTile } from '../../components/cards/ArtTile'
import { usePage } from '../../components/layout/AppLayout'
import { Art } from '../../components/layout/Art'
import { Avatar } from '../../components/ui/Avatar'
import { Button, ButtonLink } from '../../components/ui/Button'
import { SkillPill, StatusPill } from '../../components/ui/Chip'
import { Icon } from '../../components/ui/Icon'
import { EmptyState, Fact, Panel } from '../../components/ui/Page'
import { ProgressBar } from '../../components/ui/Progress'
import { useToast } from '../../components/ui/Toast'
import { Tooltip } from '../../components/ui/Tooltip'
import { useApp } from '../../context/AppState'
import { getPerson } from '../../data/players'
import { sessionStatus, spotsLeft, sportArt } from '../../data/sessions'
import { useHaptics } from '../../lib/haptics'
import { useSessionActions } from '../../lib/sessionActions'
import { cn, formatRs, formatWhen } from '../../lib/utils'

function ordinal(n: number) {
  return n === 1 ? '1st' : n === 2 ? '2nd' : n === 3 ? '3rd' : `${n}th`
}

export default function SessionDetail() {
  const { id = '' } = useParams()
  const { sessions, isJoined, waitlist, joinWaitlist, leaveWaitlist, startConversation, online } = useApp()
  const s = sessions.find((x) => x.id === id)
  usePage(s?.title ?? 'Session not found', '/app/sessions')
  const navigate = useNavigate()
  const { join, leave } = useSessionActions()
  const toast = useToast()
  const buzz = useHaptics()

  if (!s) {
    return (
      <EmptyState icon={CalendarX} title="This session isn't available" body="It may have been cancelled by the host.">
        <ButtonLink to="/app/sessions" variant="secondary">
          See other sessions
        </ButtonLink>
      </EmptyState>
    )
  }

  const host = getPerson(s.hostId)
  const status = sessionStatus(s)
  const joined = isJoined(s.id)
  const left = spotsLeft(s)
  const queued = waitlist[s.id]
  const tone = status === 'full' ? 'danger' : status === 'almost-full' ? 'warning' : 'accent'

  return (
    <div className="ts-stack mx-auto grid max-w-[1100px] grid-cols-[minmax(0,1fr)_360px] gap-5 max-lg:grid-cols-1">
      <div className="space-y-5">
        <Panel className="overflow-hidden p-2">
          <ArtTile art={sportArt[s.sport]} className="h-56 rounded-[20px]" propClassName="max-w-[60%]">
            <div className="absolute left-4 top-4 flex gap-2">
              {joined ? <StatusPill status="joined" /> : <StatusPill status={status} />}
              {s.skill && <SkillPill skill={s.skill} />}
            </div>
          </ArtTile>
          <div className="px-5 pb-5 pt-5">
            <p className="text-label font-semibold uppercase tracking-[0.08em] text-ink-2">{s.sport}</p>
            <h2 className="mt-1 text-display text-ink">{s.title}</h2>

            {/* Facts in real order: when, where, who, cost. */}
            <dl className="ts-stack mt-6 grid grid-cols-2 gap-5 max-sm:grid-cols-1">
              <Fact icon={CalendarDays} label="When">
                {formatWhen(s.start, s.end)}
              </Fact>
              <Fact icon={MapPin} label="Where">
                {s.place}
              </Fact>
              <Fact icon={Users} label="Host">
                <button type="button" onClick={() => navigate(`/app/players/${s.hostId}`)} className="underline-offset-4 hover:underline">
                  {s.hostId === 'me' ? 'You' : host?.name}
                </button>
              </Fact>
              <Fact icon={Wallet} label="Cost">
                {s.costRs ? `${formatRs(s.costRs)} each, paid at the ground` : 'Free'}
              </Fact>
            </dl>
          </div>
        </Panel>

        <Panel aria-labelledby="players-h">
          <div className="flex items-center justify-between">
            <h3 id="players-h" className="text-h2 text-ink">
              Players
            </h3>
            <span className="text-label font-medium text-ink" aria-live="polite">
              {s.playerIds.length}/{s.capacity} joined · {left === 0 ? 'Full' : `${left} ${left === 1 ? 'spot' : 'spots'} left`}
            </span>
          </div>
          <ProgressBar className="mt-3" value={s.playerIds.length} max={s.capacity} tone={tone} label={`${s.playerIds.length} of ${s.capacity} players joined`} />
          <ul className="mt-5 flex flex-wrap gap-4">
            {s.playerIds.map((pid) => {
              const p = getPerson(pid)
              return (
                <li key={pid} className="flex w-16 flex-col items-center gap-1.5 text-center">
                  <Avatar initials={p?.initials ?? '?'} size={48} ring={pid === 'me'} online={p?.online} />
                  <span className="w-full truncate text-caption text-ink-2">{pid === 'me' ? 'You' : p?.name.split(' ')[0]}</span>
                </li>
              )
            })}
            {Array.from({ length: Math.min(left, 6) }, (_, i) => (
              <li key={`open-${i}`} className="flex w-16 flex-col items-center gap-1.5 text-center">
                <span className="grid size-12 place-items-center rounded-full border-2 border-dashed border-line-strong text-ink-3" aria-hidden>
                  +
                </span>
                <span className="text-caption text-ink-3">Open</span>
              </li>
            ))}
            {left > 6 && <li className="self-center text-caption text-ink-2">+{left - 6} more open</li>}
          </ul>
        </Panel>
      </div>

      <div className="space-y-5">
        <Panel aria-label="Your spot" className="lg:sticky lg:top-[100px]">
          {joined ? (
            <>
              <div className="flex items-center gap-3">
                <span className="grid size-11 place-items-center rounded-full bg-success/15 text-success">
                  <Icon as={Check} size={22} />
                </span>
                <div>
                  <p className="text-h2 text-ink">You're in</p>
                  <p className="text-label text-ink-2">We'll remind you 2 hours before.</p>
                </div>
              </div>
              <div className="mt-5 flex flex-col gap-2.5">
                <Button
                  variant="primary"
                  icon={MessageCircle}
                  disabled={!online}
                  onClick={() => navigate(`/app/messages/${startConversation(s.hostId, { label: s.title, to: `/app/sessions/${s.id}` })}`)}
                >
                  Message the host
                </Button>
                <Button variant="secondary" icon={LogOut} onClick={() => leave(s)}>
                  Leave session
                </Button>
              </div>
            </>
          ) : status === 'full' ? (
            <>
              <p className="text-h2 text-ink">This session is full</p>
              <p className="mt-1 text-label text-ink-2">Join the waiting list and we'll tell you the moment a spot opens.</p>
              <div className="mt-5 flex flex-col gap-2.5">
                <Tooltip label={`All ${s.capacity} spots are taken`} side="top" className="w-full">
                  <Button variant="primary" icon={Ban} aria-disabled="true" className="w-full" onClick={() => buzz('error')}>
                    Full
                  </Button>
                </Tooltip>
                {queued ? (
                  <>
                    <div className="flex items-center gap-2.5 rounded-[14px] bg-accent/8 px-4 py-3" role="status">
                      <Icon as={Clock} size={18} className="text-accent" />
                      <p className="font-semibold text-ink">You are {ordinal(queued)} on the waiting list</p>
                    </div>
                    <Button
                      variant="ghost"
                      onClick={() => {
                        leaveWaitlist(s.id)
                        toast.show({ title: 'You left the waiting list.', tone: 'info' })
                      }}
                    >
                      Leave waiting list
                    </Button>
                  </>
                ) : (
                  <Button
                    variant="secondary"
                    icon={ListPlus}
                    disabled={!online}
                    onClick={() => {
                      const pos = joinWaitlist(s.id)
                      buzz('success')
                      toast.show({
                        title: `You're ${ordinal(pos)} on the waiting list.`,
                        description: "We'll message you if a spot opens.",
                        onUndo: () => leaveWaitlist(s.id),
                      })
                    }}
                  >
                    Join waiting list
                  </Button>
                )}
              </div>
            </>
          ) : (
            <>
              <p className="text-h2 text-ink">{left === 1 ? 'Last spot!' : `${left} spots left`}</p>
              <p className="mt-1 text-label text-ink-2">Join now and the host will see you on the list straight away.</p>
              <div className="mt-5 flex flex-col gap-2.5">
                <Button variant="primary" icon={Check} disabled={!online} onClick={() => join(s)} className={cn(!online && 'w-full')}>
                  {online ? 'Join session' : 'Joining paused (offline)'}
                </Button>
                <Button
                  variant="secondary"
                  icon={MessageCircle}
                  disabled={!online}
                  onClick={() => navigate(`/app/messages/${startConversation(s.hostId, { label: s.title, to: `/app/sessions/${s.id}` })}`)}
                >
                  Ask the host
                </Button>
              </div>
            </>
          )}
        </Panel>

        <Panel aria-labelledby="getting-there">
          <h3 id="getting-there" className="text-h2 text-ink">
            Getting there
          </h3>
          <div className="relative mt-3 h-36 overflow-hidden rounded-[16px] bg-tile">
            <Art name="topo-card" className="absolute inset-0 size-full object-cover" />
            <span className="absolute left-1/2 top-1/2 grid size-10 -translate-x-1/2 -translate-y-full place-items-center rounded-full bg-ink text-bg shadow-overlay">
              <Icon as={MapPin} size={18} />
            </span>
          </div>
          <p className="mt-3 text-label text-ink-2">{s.place}, Lahore</p>
          <div className="mt-3 flex gap-2">
            <a
              className="btn btn-secondary btn-sm flex-1"
              href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${s.place}, Lahore`)}`}
              target="_blank"
              rel="noreferrer"
            >
              <Icon as={Navigation} size={16} /> Directions
            </a>
            <Button
              size="sm"
              variant="ghost"
              icon={Share2}
              className="flex-1"
              onClick={() => {
                void navigator.clipboard?.writeText(window.location.href)
                toast.show({ title: 'Link copied. Share it with your group.', tone: 'info' })
              }}
            >
              Share
            </Button>
          </div>
        </Panel>
      </div>
    </div>
  )
}
