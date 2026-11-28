import { MapPin, MessageCircle, UserPlus } from 'lucide-react'
import { Link } from 'react-router-dom'
import type { Player } from '../../data/types'
import { cn, formatKm } from '../../lib/utils'
import { Avatar } from '../ui/Avatar'
import { Button } from '../ui/Button'
import { SkillPill, SportTag, StatusPill } from '../ui/Chip'
import { Icon } from '../ui/Icon'

interface PlayerCardProps {
  player: Player
  onMessage?: (p: Player) => void
  onInvite?: (p: Player) => void
  className?: string
}

export function PlayerCard({ player, onMessage, onInvite, className }: PlayerCardProps) {
  return (
    <article className={cn('glass-card lift flex flex-col rounded-card p-5', className)}>
      <div className="flex items-start gap-3.5">
        <Avatar initials={player.initials} size={56} online={player.online} />
        <div className="min-w-0 flex-1">
          <h3 className="text-h2 text-ink">
            <Link to={`/app/players/${player.id}`} className="rounded-[6px] hover:underline hover:underline-offset-4">
              {player.name}
            </Link>
          </h3>
          <p className="mt-0.5 flex items-start gap-1 text-label text-ink-2">
            <Icon as={MapPin} size={14} className="mt-0.5 shrink-0" />
            <span>
              {formatKm(player.distanceKm)} · {player.area}
            </span>
          </p>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-1.5">
        {player.online && <StatusPill status="online" />}
        <SkillPill skill={player.skill} />
        {player.sports.map((s) => (
          <SportTag key={s}>{s}</SportTag>
        ))}
      </div>

      <div className="mt-5 flex gap-2 pt-0.5">
        <Button
          size="sm"
          icon={MessageCircle}
          className="flex-1"
          onClick={() => onMessage?.(player)}
          aria-label={`Message ${player.name}`}
        >
          Message
        </Button>
        <Button
          size="sm"
          variant="ghost"
          icon={UserPlus}
          className="flex-1"
          onClick={() => onInvite?.(player)}
          aria-label={`Invite ${player.name} to a session`}
        >
          Invite
        </Button>
      </div>
    </article>
  )
}
