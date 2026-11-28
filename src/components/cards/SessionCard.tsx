import { CalendarDays, ChevronRight, MapPin, Wallet } from 'lucide-react'
import { Link } from 'react-router-dom'
import { getPerson } from '../../data/players'
import { sessionStatus, spotsLeft, sportArt } from '../../data/sessions'
import type { Session } from '../../data/types'
import { cn, formatRs, formatWhen } from '../../lib/utils'
import { Avatar, AvatarStack } from '../ui/Avatar'
import { Button } from '../ui/Button'
import { StatusPill } from '../ui/Chip'
import { Icon } from '../ui/Icon'
import { ProgressBar } from '../ui/Progress'
import { ArtTile } from './ArtTile'

interface SessionCardProps {
  session: Session
  /** The signed-in user has joined. */
  joined?: boolean
  onJoin?: (s: Session) => void
  className?: string
}

function countLine(s: Session) {
  const left = spotsLeft(s)
  const joined = s.playerIds.length
  if (left === 0) return `${joined}/${s.capacity} joined · Full`
  return `${joined}/${s.capacity} joined · ${left} ${left === 1 ? 'spot' : 'spots'} left`
}

function barTone(s: Session) {
  const st = sessionStatus(s)
  return st === 'full' ? 'danger' : st === 'almost-full' ? 'warning' : 'accent'
}

/** Full session card (grids). */
export function SessionCard({ session: s, joined, onJoin, className }: SessionCardProps) {
  const host = getPerson(s.hostId)
  const status = sessionStatus(s)
  return (
    <article className={cn('glass-card lift flex flex-col overflow-hidden rounded-card p-2', className)}>
      <ArtTile art={sportArt[s.sport]} className="h-36 rounded-[16px]">
        <div className="absolute left-3 top-3 flex gap-1.5">
          {joined ? <StatusPill status="joined" /> : <StatusPill status={status} />}
        </div>
        <span className="absolute right-3 top-3 rounded-full bg-surface/85 px-2.5 py-0.5 text-caption font-semibold text-ink shadow-[inset_0_0_0_1px_var(--line)]">
          {s.sport}
        </span>
      </ArtTile>
      <div className="flex flex-1 flex-col px-3 pb-3 pt-4">
        <h3 className="text-h2 text-ink">
          <Link to={`/app/sessions/${s.id}`} className="rounded-[6px] hover:underline hover:underline-offset-4">
            {s.title}
          </Link>
        </h3>
        <ul className="mt-2 space-y-1.5 text-label text-ink-2">
          <li className="flex items-center gap-2">
            <Icon as={CalendarDays} size={15} />
            {formatWhen(s.start, s.end)}
          </li>
          <li className="flex items-center gap-2">
            <Icon as={MapPin} size={15} />
            <span className="truncate">{s.place}</span>
          </li>
          <li className="flex items-center gap-2">
            {host && <Avatar initials={host.initials} size={24} className="-ml-0.5 -mr-0.5" />}
            Hosted by {host?.name ?? 'a player'}
          </li>
          <li className="flex items-center gap-2">
            <Icon as={Wallet} size={15} />
            {s.costRs ? `${formatRs(s.costRs)} each` : 'Free'}
          </li>
        </ul>

        <div className="mt-4">
          <div className="mb-1.5 flex items-center justify-between gap-2 text-caption">
            <span className="font-medium text-ink">{countLine(s)}</span>
            <AvatarStack ids={s.playerIds} max={3} size={24} />
          </div>
          <ProgressBar value={s.playerIds.length} max={s.capacity} tone={barTone(s)} label={`${s.playerIds.length} of ${s.capacity} players joined`} />
        </div>

        <div className="mt-4 flex gap-2">
          {joined ? (
            <Button size="sm" variant="secondary" className="flex-1" onClick={() => onJoin?.(s)} aria-label={`View details: ${s.title}`}>
              View details
            </Button>
          ) : status === 'full' ? (
            <Button size="sm" variant="secondary" className="flex-1" onClick={() => onJoin?.(s)}>
              Join waiting list
            </Button>
          ) : (
            <Button size="sm" variant="secondary" className="flex-1" onClick={() => onJoin?.(s)} aria-label={`Join ${s.title}`}>
              Join
            </Button>
          )}
        </div>
      </div>
    </article>
  )
}

/** Compact session row (Home lists, previews). */
export function SessionRow({ session: s, joined, className }: { session: Session; joined?: boolean; className?: string }) {
  const status = sessionStatus(s)
  return (
    <Link
      to={`/app/sessions/${s.id}`}
      className={cn(
        'group flex items-center gap-3.5 rounded-[16px] p-2 pr-3 transition-colors hover:bg-ink/4',
        className,
      )}
    >
      <ArtTile art={sportArt[s.sport]} className="size-14 shrink-0 rounded-[12px]" propClassName="p-1.5 max-w-full" />
      <div className="min-w-0 flex-1">
        <p className="truncate font-semibold text-ink">{s.title}</p>
        <p className="truncate text-label text-ink-2">
          {formatWhen(s.start, s.end)} · {s.area}
        </p>
        <div className="mt-1.5 flex items-center gap-2">
          <ProgressBar
            size="sm"
            value={s.playerIds.length}
            max={s.capacity}
            tone={barTone(s)}
            label={`${s.playerIds.length} of ${s.capacity} joined`}
            className="max-w-28"
          />
          <span className="text-caption text-ink-2">
            {s.playerIds.length}/{s.capacity}
          </span>
        </div>
      </div>
      {joined ? <StatusPill status="joined" /> : <StatusPill status={status} />}
      <Icon as={ChevronRight} size={18} className="text-ink-3 transition-transform group-hover:translate-x-0.5" />
    </Link>
  )
}
