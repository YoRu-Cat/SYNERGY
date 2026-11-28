import type { LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { cn } from '../../lib/utils'
import { Icon } from './Icon'

/** A block heading with an optional "See all" link or actions on the right. */
export function BlockHeader({ title, to, toLabel = 'See all', actions, id }: { title: string; to?: string; toLabel?: string; actions?: ReactNode; id?: string }) {
  return (
    <div className="mb-3 flex items-center justify-between gap-3">
      <h2 id={id} className="text-h2 text-ink">
        {title}
      </h2>
      {actions}
      {to && (
        <Link to={to} className="rounded-[8px] text-label font-semibold text-ink-2 underline-offset-4 hover:text-ink hover:underline">
          {toLabel}
          <span className="sr-only"> {title.toLowerCase()}</span>
        </Link>
      )}
    </div>
  )
}

export function Panel({
  children,
  className,
  ...aria
}: {
  children: ReactNode
  className?: string
  'aria-labelledby'?: string
  'aria-label'?: string
}) {
  return (
    <section className={cn('glass-card rounded-panel p-5', className)} {...aria}>
      {children}
    </section>
  )
}

export function EmptyState({ icon, title, body, children, className }: { icon: LucideIcon; title: string; body?: ReactNode; children?: ReactNode; className?: string }) {
  return (
    <div className={cn('glass-card flex flex-col items-center rounded-panel px-6 py-14 text-center', className)}>
      <span className="grid size-14 place-items-center rounded-full bg-ink/6 text-ink-2">
        <Icon as={icon} size={26} />
      </span>
      <h2 className="mt-4 text-h1 text-ink">{title}</h2>
      {body && <p className="mt-1.5 max-w-[420px] text-ink-2">{body}</p>}
      {children && <div className="mt-6 flex flex-wrap justify-center gap-3">{children}</div>}
    </div>
  )
}

/** Responsive card grid that stacks to fewer columns as text size grows. */
export function CardGrid({ children, min = 280, className, busy }: { children: ReactNode; min?: number; className?: string; busy?: boolean }) {
  return (
    <div
      aria-busy={busy || undefined}
      className={cn('grid gap-5', className)}
      style={{ gridTemplateColumns: `repeat(auto-fill, minmax(min(100%, calc(${min}px * var(--ts))), 1fr))` }}
    >
      {children}
    </div>
  )
}

/** Labelled fact row (icon, label, value), used on detail pages. */
export function Fact({ icon, label, children }: { icon: LucideIcon; label: string; children: ReactNode }) {
  return (
    <div className="relative min-h-10 pl-[52px]">
      <dt className="text-caption font-medium text-ink-2">
        <span aria-hidden className="absolute left-0 top-0 grid size-10 place-items-center rounded-[12px] bg-ink/5 text-ink-2">
          <Icon as={icon} size={19} />
        </span>
        {label}
      </dt>
      <dd className="font-semibold text-ink">{children}</dd>
    </div>
  )
}
