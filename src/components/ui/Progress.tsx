import { cn } from '../../lib/utils'

interface ProgressBarProps {
  value: number
  max?: number
  /** Accessible name, e.g. "7 of 10 players joined". */
  label: string
  tone?: 'accent' | 'warning' | 'danger' | 'ink'
  size?: 'sm' | 'md'
  className?: string
}

const toneClass = {
  accent: 'bg-accent',
  warning: 'bg-warning',
  danger: 'bg-danger',
  ink: 'bg-ink',
}

export function ProgressBar({ value, max = 100, label, tone = 'accent', size = 'md', className }: ProgressBarProps) {
  const pct = Math.max(0, Math.min(100, (value / max) * 100))
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuenow={value}
      aria-valuemin={0}
      aria-valuemax={max}
      className={cn('w-full overflow-hidden rounded-full bg-ink/8', size === 'sm' ? 'h-1' : 'h-1.5', className)}
    >
      <div className={cn('h-full rounded-full transition-[width] duration-500 ease-out', toneClass[tone])} style={{ width: `${pct}%` }} />
    </div>
  )
}

export function Skeleton({ className }: { className?: string }) {
  return <div aria-hidden className={cn('skeleton', className)} />
}

/** Loading placeholder shaped like a player card. */
export function SkeletonCard({ className }: { className?: string }) {
  return (
    <div className={cn('glass-card rounded-card p-5', className)} aria-hidden>
      <div className="flex items-center gap-3">
        <Skeleton className="size-14 rounded-full" />
        <div className="flex-1 space-y-2">
          <Skeleton className="h-4 w-3/5" />
          <Skeleton className="h-3 w-2/5" />
        </div>
      </div>
      <div className="mt-5 flex gap-2">
        <Skeleton className="h-6 w-24 rounded-full" />
        <Skeleton className="h-6 w-20 rounded-full" />
      </div>
      <div className="mt-5 flex gap-2">
        <Skeleton className="h-9 flex-1 rounded-[10px]" />
        <Skeleton className="h-9 flex-1 rounded-[10px]" />
      </div>
    </div>
  )
}
