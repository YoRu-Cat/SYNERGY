import { AnimatePresence, motion } from 'framer-motion'
import { Check, ChevronDown, type LucideIcon } from 'lucide-react'
import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react'
import { cn } from '../../lib/utils'
import { Icon } from './Icon'

export interface SelectOption<T extends string> {
  value: T
  label: string
}

interface SelectProps<T extends string> {
  label: string
  value: T
  options: SelectOption<T>[]
  onChange: (v: T) => void
  helper?: string
  icon?: LucideIcon
  id?: string
  className?: string
}

/**
 * A field-styled select: looks like our inputs and opens a styled listbox, replacing the native
 * <select> (whose OS styling clashes with the design). Keyboard: Enter/Space/↓ opens, ↑↓ Home End
 * move, Enter picks, Esc closes, typing a letter jumps to the first match.
 */
export function Select<T extends string>({ label, value, options, onChange, helper, icon, id, className }: SelectProps<T>) {
  const auto = useId()
  const baseId = id ?? auto
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(0)
  const wrapRef = useRef<HTMLDivElement>(null)
  const btnRef = useRef<HTMLButtonElement>(null)
  const listRef = useRef<HTMLUListElement>(null)
  const current = options.find((o) => o.value === value)

  useEffect(() => {
    if (!open) return
    const onDown = (e: MouseEvent) => {
      if (!wrapRef.current?.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', onDown)
    requestAnimationFrame(() => listRef.current?.focus())
    return () => document.removeEventListener('mousedown', onDown)
  }, [open])

  useEffect(() => {
    if (open) listRef.current?.querySelector(`[data-idx="${active}"]`)?.scrollIntoView({ block: 'nearest' })
  }, [active, open])

  const openList = () => {
    setActive(Math.max(0, options.findIndex((o) => o.value === value)))
    setOpen(true)
  }
  const choose = (i: number) => {
    onChange(options[i].value)
    setOpen(false)
    btnRef.current?.focus()
  }
  const jump = (key: string) => {
    if (key.length !== 1) return false
    const i = options.findIndex((o) => o.label.toLowerCase().startsWith(key.toLowerCase()))
    if (i >= 0) setActive(i)
    return i >= 0
  }

  const onListKey = (e: KeyboardEvent) => {
    if (e.key === 'ArrowDown') setActive((a) => Math.min(options.length - 1, a + 1))
    else if (e.key === 'ArrowUp') setActive((a) => Math.max(0, a - 1))
    else if (e.key === 'Home') setActive(0)
    else if (e.key === 'End') setActive(options.length - 1)
    else if (e.key === 'Enter' || e.key === ' ') choose(active)
    else if (e.key === 'Escape') {
      setOpen(false)
      btnRef.current?.focus()
    } else if (e.key === 'Tab') {
      setOpen(false)
      return
    } else if (!jump(e.key)) return
    e.preventDefault()
  }

  return (
    <div ref={wrapRef} className={cn('relative flex flex-col gap-1.5', className)}>
      <span id={`${baseId}-label`} className="text-label font-medium text-ink">
        {label}
      </span>
      <div className="relative">
        <button
          ref={btnRef}
          id={baseId}
          type="button"
          aria-haspopup="listbox"
          aria-expanded={open}
          aria-controls={open ? `${baseId}-list` : undefined}
          aria-labelledby={`${baseId}-label ${baseId}`}
          aria-describedby={helper ? `${baseId}-help` : undefined}
          onClick={() => (open ? setOpen(false) : openList())}
          onKeyDown={(e) => {
            if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
              e.preventDefault()
              openList()
            }
          }}
          className="field-box field-trigger w-full cursor-pointer text-left"
          data-state={open ? 'focus' : undefined}
        >
          {icon && <Icon as={icon} size={18} className="text-ink-2" />}
          <span className="min-w-0 flex-1 truncate py-2.5 text-body text-ink">{current?.label ?? 'Choose…'}</span>
          <Icon as={ChevronDown} size={18} className={cn('text-ink-2 transition-transform duration-200', open && 'rotate-180')} />
        </button>
        <AnimatePresence>
          {open && (
            <motion.ul
              ref={listRef}
              id={`${baseId}-list`}
              role="listbox"
              tabIndex={-1}
              aria-labelledby={`${baseId}-label`}
              aria-activedescendant={`${baseId}-opt-${active}`}
              onKeyDown={onListKey}
              initial={{ opacity: 0, y: -4, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -4, scale: 0.98 }}
              transition={{ duration: 0.14 }}
              className="glass-overlay absolute inset-x-0 top-[calc(100%+6px)] z-40 max-h-64 overflow-y-auto rounded-[16px] p-1.5 outline-none"
            >
              {options.map((o, i) => {
                const selected = o.value === value
                return (
                  <li
                    key={o.value}
                    id={`${baseId}-opt-${i}`}
                    data-idx={i}
                    role="option"
                    aria-selected={selected}
                    onMouseEnter={() => setActive(i)}
                    onClick={() => choose(i)}
                    className={cn(
                      'flex cursor-pointer items-center justify-between gap-3 rounded-[10px] px-3 py-2.5 text-body',
                      i === active ? 'bg-ink/7 text-ink' : 'text-ink-2',
                      selected && 'font-semibold text-ink',
                    )}
                  >
                    {o.label}
                    {selected && <Icon as={Check} size={16} className="text-accent" />}
                  </li>
                )
              })}
            </motion.ul>
          )}
        </AnimatePresence>
      </div>
      {helper && (
        <p id={`${baseId}-help`} className="text-caption text-ink-2">
          {helper}
        </p>
      )}
    </div>
  )
}
