import { CalendarDays, CalendarPlus, MapPin, MessageCircle, Users } from 'lucide-react'
import { Link } from 'react-router-dom'
import { ArtTile } from '../../components/cards/ArtTile'
import { ListingRow } from '../../components/cards/ListingCard'
import { SessionRow } from '../../components/cards/SessionCard'
import { usePage } from '../../components/layout/AppLayout'
import { Avatar, AvatarStack } from '../../components/ui/Avatar'
import { ButtonLink } from '../../components/ui/Button'
import { SkillPill, StatusPill } from '../../components/ui/Chip'
import { Icon } from '../../components/ui/Icon'
import { BlockHeader, Panel } from '../../components/ui/Page'
import { ProgressBar } from '../../components/ui/Progress'
import { useApp } from '../../context/AppState'
import { getPerson, players } from '../../data/players'
import { sessionStatus, spotsLeft, sportArt } from '../../data/sessions'
import { formatKm, formatRs, formatWhen } from '../../lib/utils'

function greeting() {
  const h = new Date().getHours()
  return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening'
}

export default function AppHome() {
  usePage('Home')
  const { user, sessions, listings, conversations, isJoined } = useApp()
  const mine = sessions.filter((s) => s.playerIds.includes('me')).sort((a, b) => a.start.localeCompare(b.start))
  const next = mine[0]
  const upcoming = mine.slice(1, 4)
  const unreadConvos = conversations.filter((c) => c.unread > 0)
  const unread = unreadConvos.reduce((n, c) => n + c.unread, 0)
  const nearby = [...players].sort((a, b) => a.distanceKm - b.distanceKm).slice(0, 4)
  const gear = listings.filter((l) => l.status !== 'sold' && l.status !== 'pending').slice(0, 4)
  const host = next ? getPerson(next.hostId) : undefined
  const firstName = user?.name.split(' ')[0] ?? 'there'

  return (
    <div className="mx-auto max-w-[1240px]">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-display text-ink">
            {greeting()}, {firstName}
          </h2>
          <p className="mt-1 text-ink-2">
            You have {mine.length} {mine.length === 1 ? 'game' : 'games'} coming up and {unread} unread {unread === 1 ? 'message' : 'messages'}.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <ButtonLink to="/app/players" variant="secondary" icon={Users}>
            Find players
          </ButtonLink>
          <ButtonLink to="/app/sessions/new" variant="primary" icon={CalendarPlus} data-coach="create" aria-keyshortcuts="Control+N">
            Create session
          </ButtonLink>
        </div>
      </div>

      <div className="ts-stack mt-7 grid grid-cols-3 gap-5 max-xl:grid-cols-1">
        <div className="col-span-2 space-y-5 max-xl:col-span-1">
          {next ? (
            <section aria-labelledby="next-up" className="glass-card relative overflow-hidden rounded-panel">
              <div className="ts-stack grid grid-cols-[1fr_minmax(200px,300px)] max-md:grid-cols-1">
                <div className="p-6">
                  <div className="flex items-center gap-2">
                    <span className="text-caption font-semibold uppercase tracking-[0.1em] text-ink-2">Next up</span>
                    <StatusPill status="joined" />
                  </div>
                  <h3 id="next-up" className="mt-2 text-hero text-ink">
                    {next.title}
                  </h3>
                  <dl className="ts-stack mt-4 grid grid-cols-2 gap-x-6 gap-y-3 text-body max-sm:grid-cols-1">
                    <div className="flex items-center gap-2 text-ink-2">
                      <Icon as={CalendarDays} size={17} />
                      <dt className="sr-only">When</dt>
                      <dd className="font-medium text-ink">{formatWhen(next.start, next.end)}</dd>
                    </div>
                    <div className="flex items-center gap-2 text-ink-2">
                      <Icon as={MapPin} size={17} />
                      <dt className="sr-only">Where</dt>
                      <dd className="font-medium text-ink">{next.place}</dd>
                    </div>
                    <div className="flex items-center gap-2 text-ink-2">
                      {host && <Avatar initials={host.initials} size={24} />}
                      <dt className="sr-only">Host</dt>
                      <dd>Hosted by {host?.name}</dd>
                    </div>
                    <div className="flex items-center gap-2 text-ink-2">
                      <dt className="sr-only">Cost</dt>
                      <dd>{next.costRs ? `${formatRs(next.costRs)} each` : 'Free'}</dd>
                    </div>
                  </dl>
                  <div className="mt-5 max-w-[420px]">
                    <div className="mb-1.5 flex items-center justify-between text-label">
                      <span className="font-medium text-ink">
                        {next.playerIds.length}/{next.capacity} joined · {spotsLeft(next)} spots left
                      </span>
                      <AvatarStack ids={next.playerIds} max={4} size={24} />
                    </div>
                    <ProgressBar value={next.playerIds.length} max={next.capacity} label={`${next.playerIds.length} of ${next.capacity} joined`} />
                  </div>
                  <div className="mt-6 flex flex-wrap gap-3">
                    <ButtonLink to={`/app/sessions/${next.id}`} variant="secondary">
                      View session
                    </ButtonLink>
                    <ButtonLink to="/app/messages/c-hamza" variant="ghost" icon={MessageCircle}>
                      Group chat
                    </ButtonLink>
                  </div>
                </div>
                <ArtTile art={sportArt[next.sport]} className="m-2 min-h-[220px] rounded-[20px] max-md:hidden" propClassName="max-w-[90%]" />
              </div>
            </section>
          ) : (
            <Panel>
              <p className="text-ink-2">No games yet. Create one or join a session nearby.</p>
            </Panel>
          )}

          <div className="ts-stack grid grid-cols-2 gap-5 max-lg:grid-cols-1">
            <Panel className="p-3" aria-labelledby="h-sessions">
              <div className="px-2 pt-2">
                <BlockHeader id="h-sessions" title="Your next sessions" to="/app/sessions" />
              </div>
              {upcoming.length ? (
                upcoming.map((s) => <SessionRow key={s.id} session={s} joined={isJoined(s.id)} />)
              ) : (
                <p className="px-2 pb-3 text-ink-2">Nothing else this week.</p>
              )}
            </Panel>
            <Panel className="p-3" aria-labelledby="h-gear">
              <div className="px-2 pt-2">
                <BlockHeader id="h-gear" title="New gear nearby" to="/app/market" />
              </div>
              {gear.map((l) => (
                <ListingRow key={l.id} listing={l} />
              ))}
            </Panel>
          </div>
        </div>

        <div className="space-y-5">
          <Panel className="p-3" aria-labelledby="h-players">
            <div className="px-2 pt-2">
              <BlockHeader id="h-players" title="Players near you" to="/app/players" />
            </div>
            <ul>
              {nearby.map((p) => (
                <li key={p.id}>
                  <Link to={`/app/players/${p.id}`} className="flex items-center gap-3 rounded-[16px] p-2 hover:bg-ink/4">
                    <Avatar initials={p.initials} size={40} online={p.online} />
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-semibold text-ink">{p.name}</p>
                      <p className="truncate text-label text-ink-2">
                        {formatKm(p.distanceKm)} · {p.sports.join(', ')}
                      </p>
                    </div>
                    <SkillPill skill={p.skill} />
                  </Link>
                </li>
              ))}
            </ul>
          </Panel>

          <Panel className="p-3" aria-labelledby="h-msgs">
            <div className="px-2 pt-2">
              <BlockHeader id="h-msgs" title="Unread messages" to="/app/messages" toLabel="Open inbox" />
            </div>
            {unreadConvos.length === 0 && <p className="px-2 pb-3 text-ink-2">You're all caught up.</p>}
            {unreadConvos.slice(0, 4).map((c) => {
              const who = getPerson(c.withId)
              const last = c.messages[c.messages.length - 1]
              return (
                <Link key={c.id} to={`/app/messages/${c.id}`} className="flex items-start gap-3 rounded-[16px] p-2 hover:bg-ink/4">
                  <Avatar initials={who?.initials ?? '?'} size={40} online={who?.online} />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="truncate font-semibold text-ink">{who?.name}</p>
                      <span className="shrink-0 text-caption text-ink-2">{last?.time}</span>
                    </div>
                    {c.about && <p className="truncate text-caption text-ink-2">About: {c.about.label}</p>}
                    <p className="truncate text-label text-ink">{last?.voice ? 'Voice note' : last?.text}</p>
                  </div>
                  <span className="mt-1 grid min-w-5 place-items-center rounded-full bg-accent px-1.5 text-[11px] font-bold leading-5 text-on-accent">
                    {c.unread}
                    <span className="sr-only"> unread</span>
                  </span>
                </Link>
              )
            })}
          </Panel>

          <Panel aria-label="Almost full near you">
            {sessions
              .filter((s) => sessionStatus(s) === 'almost-full' && !s.playerIds.includes('me'))
              .slice(0, 1)
              .map((s) => (
                <div key={s.id}>
                  <StatusPill status="almost-full" />
                  <p className="mt-2 font-semibold text-ink">{s.title} has {spotsLeft(s)} spots left</p>
                  <p className="text-label text-ink-2">{formatWhen(s.start, s.end)}</p>
                  <ButtonLink to={`/app/sessions/${s.id}`} size="sm" className="mt-3">
                    Take a look
                  </ButtonLink>
                </div>
              ))}
            {sessions.filter((s) => sessionStatus(s) === 'almost-full' && !s.playerIds.includes('me')).length === 0 && (
              <p className="text-ink-2">No sessions are filling up near you right now.</p>
            )}
          </Panel>
        </div>
      </div>
    </div>
  )
}
