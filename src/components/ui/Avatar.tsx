import { getPerson } from '../../data/players'
import { cn } from '../../lib/utils'

type Size = 24 | 32 | 40 | 48 | 56 | 96

const textSize: Record<Size, string> = {
  24: 'text-[10px]',
  32: 'text-[12px]',
  40: 'text-[14px]',
  48: 'text-[16px]',
  56: 'text-[18px]',
  96: 'text-[30px]',
}

interface AvatarProps {
  initials: string
  /** Full name, used as the accessible name. Omit when the name is printed next to it. */
  name?: string
  size?: Size
  online?: boolean
  /** Accent ring (e.g. "you", or the active chat). */
  ring?: boolean
  className?: string
}

export function Avatar({ initials, name, size = 40, online, ring, className }: AvatarProps) {
  const dot = size >= 48 ? 'size-3.5' : size >= 32 ? 'size-2.5' : 'size-2'
  return (
    <span
      className={cn('relative inline-flex shrink-0', className)}
      style={{ width: size, height: size }}
      role={name ? 'img' : undefined}
      aria-label={name ? `${name}${online ? ', online' : ''}` : undefined}
      aria-hidden={name ? undefined : true}
    >
      <span
        className={cn(
          'grid size-full place-items-center rounded-full bg-tile font-display font-semibold tracking-wide text-ink',
          'shadow-[inset_0_0_0_1px_var(--line)]',
          ring && 'outline-2 outline-offset-2 outline-accent',
          textSize[size],
        )}
      >
        {initials}
      </span>
      {online && (
        <span className={cn('absolute bottom-0 right-0 rounded-full bg-success ring-2 ring-surface', dot)} />
      )}
    </span>
  )
}

/** Overlapping avatars with a "+N" overflow. */
export function AvatarStack({ ids, max = 4, size = 32, label }: { ids: string[]; max?: number; size?: 24 | 32 | 40; label?: string }) {
  const shown = ids.slice(0, max)
  const extra = ids.length - shown.length
  const names = ids.map((id) => getPerson(id)?.name).filter(Boolean)
  return (
    <span className="inline-flex items-center" role="img" aria-label={label ?? names.join(', ')}>
      {shown.map((id, i) => {
        const p = getPerson(id)
        return (
          <span key={id} className={cn('rounded-full ring-2 ring-surface', i > 0 && '-ml-2')}>
            <Avatar initials={p?.initials ?? '?'} size={size} />
          </span>
        )
      })}
      {extra > 0 && (
        <span
          aria-hidden
          className="-ml-2 grid place-items-center rounded-full bg-ink text-[11px] font-semibold text-bg ring-2 ring-surface"
          style={{ width: size, height: size }}
        >
          +{extra}
        </span>
      )}
    </span>
  )
}
