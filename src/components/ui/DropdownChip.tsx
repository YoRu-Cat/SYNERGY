import { AnimatePresence, motion } from 'framer-motion'
import { Check, ChevronDown } from 'lucide-react'
import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react'
import { cn } from '../../lib/utils'
import { Icon } from './Icon'

export interface DropdownOption<T extends string> {
  value: T
  label: string
}

interface DropdownChipProps<T extends string> {
  label: string
  options: DropdownOption<T>[]
  value: T | null
  onChange: (v: T | null) => void
  /** Text for the "no filter" option. Omit to make a choice required. */
  anyLabel?: string
  className?: string
}

/** A filter chip that opens a listbox. "Sport: Football ▾". */
export function DropdownChip<T extends string>({ label, options, value, onChange, anyLabel, className }: DropdownChipProps<T>) {
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(0)
  const wrapRef = useRef<HTMLDivElement>(null)
  const btnRef = useRef<HTMLButtonElement>(null)
  const listRef = useRef<HTMLUListElement>(null)
  const listId = useId()

  const all: Array<{ value: T | null; label: string }> = anyLabel ? [{ value: null, label: anyLabel }, ...options] : options
  const current = options.find((o) => o.value === value)

  useEffect(() => {
    if (!open) return
    const onDown = (e: MouseEvent) => {
      if (!wrapRef.current?.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', onDown)
    return () => document.removeEventListener('mousedown', onDown)
  }, [open])

  useEffect(() => {
    if (open) listRef.current?.focus()
  }, [open])

  const openList = () => {
    setActive(Math.max(0, all.findIndex((o) => o.value === value)))
    setOpen(true)
  }
  const choose = (i: number) => {
    onChange(all[i].value)
    setOpen(false)
    btnRef.current?.focus()
  }

  const onListKey = (e: KeyboardEvent) => {
    if (e.key === 'ArrowDown') setActive((a) => (a + 1) % all.length)
    else if (e.key === 'ArrowUp') setActive((a) => (a - 1 + all.length) % all.length)
    else if (e.key === 'Home') setActive(0)
    else if (e.key === 'End') setActive(all.length - 1)
    else if (e.key === 'Enter' || e.key === ' ') choose(active)
    else if (e.key === 'Escape' || e.key === 'Tab') {
      setOpen(false)
      if (e.key === 'Escape') btnRef.current?.focus()
      return
    } else return
    e.preventDefault()
  }

  return (
    <div ref={wrapRef} className={cn('relative inline-flex', className)}>
      <button
        ref={btnRef}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? listId : undefined}
        onClick={() => (open ? setOpen(false) : openList())}
        onKeyDown={(e) => {
          if (e.key === 'ArrowDown' && !open) {
            e.preventDefault()
            openList()
          }
        }}
        className="chip"
        data-selected={current ? 'true' : undefined}
      >
        <span className={current ? 'opacity-70' : undefined}>{label}</span>
        {current && <span>{current.label}</span>}
        <Icon as={ChevronDown} size={16} className={cn('transition-transform', open && 'rotate-180')} />
      </button>
      <AnimatePresence>
        {open && (
          <motion.ul
            ref={listRef}
            id={listId}
            role="listbox"
            aria-label={label}
            tabIndex={-1}
            aria-activedescendant={`${listId}-${active}`}
            onKeyDown={onListKey}
            initial={{ opacity: 0, y: -4, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.98 }}
            transition={{ duration: 0.14 }}
            className="glass-overlay absolute left-0 top-full z-40 mt-2 min-w-52 rounded-[16px] p-1.5 outline-none"
          >
            {all.map((o, i) => {
              const selected = o.value === value
              return (
                <li
                  key={o.value ?? '__any'}
                  id={`${listId}-${i}`}
                  role="option"
                  aria-selected={selected}
                  onMouseEnter={() => setActive(i)}
                  onClick={() => choose(i)}
                  className={cn(
                    'flex cursor-pointer items-center justify-between gap-3 rounded-[10px] px-3 py-2 text-label font-medium',
                    i === active ? 'bg-ink/7 text-ink' : 'text-ink-2',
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
  )
}
