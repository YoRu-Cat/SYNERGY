import { MapPin } from 'lucide-react'
import { Link } from 'react-router-dom'
import { getPerson } from '../../data/players'
import type { Condition, Listing } from '../../data/types'
import { cn, formatKm, formatRs } from '../../lib/utils'
import { Avatar } from '../ui/Avatar'
import { Pill, StatusPill } from '../ui/Chip'
import { Icon } from '../ui/Icon'
import { ArtTile } from './ArtTile'

const conditionTone: Record<Condition, 'success' | 'accent' | 'neutral'> = {
  New: 'success',
  'Like new': 'success',
  Good: 'neutral',
  Fair: 'neutral',
}

/** Full listing card (market grid). The whole card is one link. */
export function ListingCard({ listing: l, className }: { listing: Listing; className?: string }) {
  const seller = getPerson(l.sellerId)
  const sold = l.status === 'sold'
  return (
    <article className={cn('glass-card lift relative flex flex-col overflow-hidden rounded-card p-2', className)}>
      <ArtTile art={l.art} alt={`Photo: ${l.title}`} className={cn('aspect-[4/3] rounded-[16px]', sold && 'opacity-60')}>
        {(sold || l.status === 'pending') && (
          <div className="absolute left-3 top-3">
            <StatusPill status={sold ? 'sold' : 'pending'} label={sold ? undefined : 'Pending review'} />
          </div>
        )}
      </ArtTile>
      <div className="flex flex-1 flex-col px-3 pb-3 pt-3.5">
        <div className="flex items-start justify-between gap-3">
          <h3 className="text-body font-semibold text-ink">
            <Link
              to={`/app/market/${l.id}`}
              className="after:absolute after:inset-0 after:rounded-card after:content-[''] focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-offset-2 focus-visible:after:outline-[var(--focus)]"
            >
              {l.title}
            </Link>
          </h3>
        </div>
        <p className="mt-1 font-display text-h2 font-semibold text-ink">{formatRs(l.priceRs)}</p>
        <div className="mt-2 flex flex-wrap items-center gap-1.5">
          <Pill tone={conditionTone[l.condition]}>{l.condition}</Pill>
          <span className="flex items-center gap-1 text-caption text-ink-2">
            <Icon as={MapPin} size={13} />
            {formatKm(l.distanceKm)}
          </span>
        </div>
        <div className="mt-3 flex items-center gap-2 border-t border-line pt-3 text-caption text-ink-2">
          {seller && <Avatar initials={seller.initials} size={24} />}
          <span className="truncate">{seller?.name}</span>
          <span className="ml-auto shrink-0">{l.postedAgo}</span>
        </div>
      </div>
    </article>
  )
}

/** Compact listing row (Home "New gear nearby", previews). */
export function ListingRow({ listing: l, className }: { listing: Listing; className?: string }) {
  return (
    <Link
      to={`/app/market/${l.id}`}
      className={cn('group flex items-center gap-3.5 rounded-[16px] p-2 pr-3 transition-colors hover:bg-ink/4', className)}
    >
      <ArtTile art={l.art} className="size-14 shrink-0 rounded-[12px]" propClassName="p-1.5 max-w-full" />
      <div className="min-w-0 flex-1">
        <p className="truncate font-semibold text-ink">{l.title}</p>
        <p className="text-label text-ink-2">
          {l.condition} · {formatKm(l.distanceKm)}
        </p>
      </div>
      <p className="shrink-0 font-display text-h2 font-semibold text-ink">{formatRs(l.priceRs)}</p>
    </Link>
  )
}
