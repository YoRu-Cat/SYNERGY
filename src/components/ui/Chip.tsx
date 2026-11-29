import {
  Ban,
  BadgeCheck,
  Check,
  CircleDot,
  Clock,
  Flag,
  PauseCircle,
  PencilLine,
  Tag,
  TriangleAlert,
  X,
  type LucideIcon,
} from 'lucide-react'
import type { ButtonHTMLAttributes, ReactNode } from 'react'
import type { Skill, Status } from '../../data/types'
import { cn } from '../../lib/utils'
import { Icon } from './Icon'

/* ---------------- Chips ---------------- */

interface ChipProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  selected?: boolean
  icon?: LucideIcon
}

/** A toggleable filter chip. Selected = ink fill (accent is reserved for primary actions). */
export function Chip({ selected, icon, className, children, type = 'button', ...rest }: ChipProps) {
  return (
    <button type={type} aria-pressed={selected ?? false} data-selected={selected || undefined} className={cn('chip', className)} {...rest}>
      {selected ? <Icon as={Check} size={15} /> : icon ? <Icon as={icon} size={15} /> : null}
      {children}
    </button>
  )
}

/** A chip with an × to remove it (e.g. an active filter). */
export function RemovableChip({ children, onRemove, label }: { children: ReactNode; onRemove: () => void; label: string }) {
  return (
    <span className="chip pr-1.5" data-selected="true">
      {children}
      <button
        type="button"
        onClick={onRemove}
        aria-label={`Remove ${label}`}
        className="grid size-6 place-items-center rounded-full hover:bg-bg/20"
      >
        <Icon as={X} size={14} />
      </button>
    </span>
  )
}

/** A static, non-interactive tag (e.g. a player's sports). */
export function SportTag({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span className={cn('inline-flex items-center rounded-full bg-ink/6 px-2.5 py-0.5 text-caption font-medium text-ink-2', className)}>
      {children}
    </span>
  )
}

/* ---------------- Status pills ---------------- */

type Tone = 'accent' | 'warning' | 'danger' | 'success' | 'neutral' | 'solid'

const statusMap: Record<Status, { label: string; icon: LucideIcon; tone: Tone }> = {
  open: { label: 'Open', icon: CircleDot, tone: 'accent' },
  'almost-full': { label: 'Almost full', icon: TriangleAlert, tone: 'warning' },
  full: { label: 'Full', icon: Ban, tone: 'neutral' },
  pending: { label: 'Pending', icon: Clock, tone: 'warning' },
  sold: { label: 'Sold', icon: Tag, tone: 'neutral' },
  suspended: { label: 'Suspended', icon: PauseCircle, tone: 'neutral' },
  approved: { label: 'Approved', icon: BadgeCheck, tone: 'success' },
  reported: { label: 'Reported', icon: Flag, tone: 'neutral' },
  draft: { label: 'Draft', icon: PencilLine, tone: 'neutral' },
  online: { label: 'Online', icon: CircleDot, tone: 'success' },
  joined: { label: "You're in", icon: Check, tone: 'success' },
}

export function StatusPill({ status, label, className }: { status: Status; label?: string; className?: string }) {
  const s = statusMap[status]
  return (
    <span className={cn('pill', className)} data-tone={s.tone}>
      <Icon as={s.icon} size={13} strokeWidth={2.25} />
      {label ?? s.label}
    </span>
  )
}

const skillLevel: Record<Skill, number> = { Beginner: 1, Intermediate: 2, Advanced: 3 }

/** Three rising bars; filled up to the level, the rest faint. */
function SkillBars({ level }: { level: number }) {
  return (
    <svg width="13" height="12" viewBox="0 0 13 12" aria-hidden className="shrink-0">
      {[0, 1, 2].map((i) => (
        <rect
          key={i}
          x={i * 4.5}
          y={8 - i * 4}
          width="3.5"
          height={4 + i * 4}
          rx="1"
          fill="currentColor"
          opacity={i < level ? 1 : 0.28}
        />
      ))}
    </svg>
  )
}

export function SkillPill({ skill, className }: { skill: Skill; className?: string }) {
  return (
    <span className={cn('pill', className)} data-tone="neutral">
      <SkillBars level={skillLevel[skill]} />
      {skill}
    </span>
  )
}

/** Generic pill for counts or labels. */
export function Pill({ tone = 'neutral', icon, children, className }: { tone?: Tone; icon?: LucideIcon; children: ReactNode; className?: string }) {
  return (
    <span className={cn('pill', className)} data-tone={tone}>
      {icon && <Icon as={icon} size={13} strokeWidth={2.25} />}
      {children}
    </span>
  )
}
