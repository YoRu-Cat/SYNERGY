import { motion } from 'framer-motion'
import type { LucideIcon } from 'lucide-react'
import { useId, useRef, type KeyboardEvent } from 'react'
import { cn } from '../../lib/utils'
import { Icon } from './Icon'

export interface SegmentOption<T extends string> {
  value: T
  label: string
  icon?: LucideIcon
}

interface SegmentedProps<T extends string> {
  options: SegmentOption<T>[]
  value: T
  onChange: (v: T) => void
  label: string
  size?: 'sm' | 'md'
  className?: string
  /** Hide text labels and show icons only (labels stay as accessible names). */
  iconOnly?: boolean
}

/** Radio group styled as a segmented control. Arrow keys move the selection. */
export function Segmented<T extends string>({ options, value, onChange, label, size = 'md', className, iconOnly }: SegmentedProps<T>) {
  const layoutId = useId()
  const refs = useRef<Array<HTMLButtonElement | null>>([])

  const onKeyDown = (e: KeyboardEvent, i: number) => {
    let next = -1
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') next = (i + 1) % options.length
    if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') next = (i - 1 + options.length) % options.length
    if (e.key === 'Home') next = 0
    if (e.key === 'End') next = options.length - 1
    if (next >= 0) {
      e.preventDefault()
      onChange(options[next].value)
      refs.current[next]?.focus()
    }
  }

  return (
    <div
      role="radiogroup"
      aria-label={label}
      className={cn('inline-flex rounded-btn bg-ink/6 p-1', className)}
    >
      {options.map((o, i) => {
        const active = o.value === value
        return (
          <button
            key={o.value}
            ref={(el) => {
              refs.current[i] = el
            }}
            type="button"
            role="radio"
            aria-checked={active}
            aria-label={iconOnly ? o.label : undefined}
            tabIndex={active ? 0 : -1}
            onClick={() => onChange(o.value)}
            onKeyDown={(e) => onKeyDown(e, i)}
            className={cn(
              'relative flex flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-[9px] font-medium transition-colors',
              size === 'sm' ? 'min-h-8 px-3 text-caption' : 'min-h-9 px-4 text-label',
              active ? 'text-ink' : 'text-ink-2 hover:text-ink',
            )}
          >
            {active && (
              <motion.span
                layoutId={layoutId}
                className="absolute inset-0 rounded-[9px] bg-surface shadow-[0_1px_3px_rgba(14,17,22,0.12),inset_0_0_0_1px_var(--line)]"
                transition={{ type: 'spring', stiffness: 500, damping: 38 }}
              />
            )}
            <span className="relative flex items-center gap-1.5">
              {o.icon && <Icon as={o.icon} size={16} />}
              {!iconOnly && o.label}
            </span>
          </button>
        )
      })}
    </div>
  )
}
