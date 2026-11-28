import { CalendarDays, Clock, Flag, MapPin, MessageCircle, Trophy, UserPlus, UserX } from 'lucide-react'
import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { SessionRow } from '../../components/cards/SessionCard'
import { usePage } from '../../components/layout/AppLayout'
import { InviteDialog } from '../../components/overlays/InviteDialog'
import { ReportDialog } from '../../components/overlays/ReportDialog'
import { Avatar } from '../../components/ui/Avatar'
import { Button, ButtonLink } from '../../components/ui/Button'
import { SkillPill, SportTag, StatusPill } from '../../components/ui/Chip'
import { EmptyState, Fact, Panel } from '../../components/ui/Page'
import { useApp } from '../../context/AppState'
import { getPlayer } from '../../data/players'
import { formatKm } from '../../lib/utils'

const STATS: Record<string, { games: number; since: string; reliability: string }> = {
  'hamza-naveed': { games: 34, since: 'Sep 2025', reliability: 'Shows up 97% of the time' },
  'sara-butt': { games: 21, since: 'Aug 2025', reliability: 'Shows up 100% of the time' },
  'usman-farooq': { games: 58, since: 'Jul 2025', reliability: 'Shows up 95% of the time' },
  'zoya-khan': { games: 6, since: 'Oct 2025', reliability: 'New player' },
  'bilal-ahmed': { games: 72, since: 'Jun 2025', reliability: 'Shows up 99% of the time' },
  'ayesha-tariq': { games: 18, since: 'Sep 2025', reliability: 'Shows up 94% of the time' },
}

export default function PlayerProfile() {
  const { id = '' } = useParams()
  const p = getPlayer(id)
  usePage(p?.name ?? 'Player not found', '/app/players')
  const navigate = useNavigate()
  const { sessions, startConversation, isJoined, online } = useApp()
  const [invite, setInvite] = useState(false)
  const [report, setReport] = useState(false)

  if (!p) {
    return (
      <EmptyState icon={UserX} title="We couldn't find that player" body="They may have deleted their account.">
        <ButtonLink to="/app/players" variant="secondary">
          Back to Find players
        </ButtonLink>
      </EmptyState>
    )
  }

  const stats = STATS[p.id]
  const theirs = sessions.filter((s) => s.playerIds.includes(p.id))
  const together = theirs.filter((s) => s.playerIds.includes('me')).length

  return (
    <div className="ts-stack mx-auto grid max-w-[1100px] grid-cols-[minmax(0,1fr)_340px] gap-5 max-lg:grid-cols-1">
      <div className="space-y-5">
        <Panel className="p-7">
          <div className="flex flex-wrap items-start gap-5">
            <Avatar initials={p.initials} size={96} online={p.online} />
            <div className="min-w-0 flex-1">
              <h2 className="text-display text-ink">{p.name}</h2>
              <p className="mt-1 flex items-center gap-1.5 text-ink-2">
                <MapPin className="size-4" aria-hidden /> {formatKm(p.distanceKm)} away · {p.area}, Lahore
              </p>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {p.online && <StatusPill status="online" />}
                <SkillPill skill={p.skill} />
                {p.sports.map((s) => (
                  <SportTag key={s}>{s}</SportTag>
                ))}
              </div>
            </div>
          </div>
          {p.bio && <p className="mt-5 max-w-[60ch] text-body text-ink">{p.bio}</p>}
          <div className="mt-6 flex flex-wrap gap-3">
            <Button
              variant="primary"
              icon={MessageCircle}
              disabled={!online}
              onClick={() => navigate(`/app/messages/${startConversation(p.id)}`)}
            >
              Message
            </Button>
            <Button variant="secondary" icon={UserPlus} onClick={() => setInvite(true)}>
              Invite to session
            </Button>
            <Button variant="ghost" icon={Flag} className="ml-auto text-danger" onClick={() => setReport(true)}>
              Report player
            </Button>
          </div>
        </Panel>

        <Panel className="p-3" aria-labelledby="their-sessions">
          <h3 id="their-sessions" className="px-2 pb-2 pt-2 text-h2 text-ink">
            Upcoming sessions with {p.name.split(' ')[0]}
          </h3>
          {theirs.length === 0 ? (
            <p className="px-2 pb-3 text-ink-2">No public sessions this week.</p>
          ) : (
            theirs.map((s) => <SessionRow key={s.id} session={s} joined={isJoined(s.id)} />)
          )}
        </Panel>
      </div>

      <Panel aria-label="About this player" className="h-fit">
        <dl className="space-y-4">
          <Fact icon={Trophy} label="Games played">
            {stats?.games ?? 0} games
          </Fact>
          <Fact icon={Clock} label="Reliability">
            {stats?.reliability ?? 'New player'}
          </Fact>
          <Fact icon={CalendarDays} label="On Synergy since">
            {stats?.since ?? '2025'}
          </Fact>
          <Fact icon={UserPlus} label="Played with you">
            {together ? `${together} upcoming ${together === 1 ? 'game' : 'games'}` : 'Not yet'}
          </Fact>
        </dl>
      </Panel>

      <InviteDialog player={invite ? p : null} onClose={() => setInvite(false)} />
      <ReportDialog open={report} onClose={() => setReport(false)} kind="player" name={p.name} />
    </div>
  )
}
