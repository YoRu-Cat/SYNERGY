import {
  cloneElement,
  isValidElement,
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactElement,
  type ReactNode,
} from 'react'
import { createPortal } from 'react-dom'
import { cn } from '../../lib/utils'
import { Keys } from './Kbd'

type Side = 'top' | 'bottom' | 'left' | 'right'

const GAP = { top: 8, bottom: 8, left: 8, right: 12 }

/** Fixed-position coordinates next to the trigger, so the bubble is never clipped by a scrolling parent. */
function place(r: DOMRect, side: Side): CSSProperties {
  switch (side) {
    case 'top':
      return { left: r.left + r.width / 2, top: r.top - GAP.top, transform: 'translate(-50%, -100%)' }
    case 'bottom':
      return { left: r.left + r.width / 2, top: r.bottom + GAP.bottom, transform: 'translate(-50%, 0)' }
    case 'left':
      return { left: r.left - GAP.left, top: r.top + r.height / 2, transform: 'translate(-100%, -50%)' }
    case 'right':
      return { left: r.right + GAP.right, top: r.top + r.height / 2, transform: 'translate(0, -50%)' }
  }
}

interface TooltipProps {
  label: ReactNode
  shortcut?: string[]
  side?: Side
  /** Force it open (used on /kit). */
  open?: boolean
  children: ReactElement<{ 'aria-describedby'?: string }>
  className?: string
}

/**
 * Shows on hover and keyboard focus after a short delay. Esc hides it.
 * The bubble is portaled to <body> with fixed positioning, so scrolling containers (like the nav rail
 * on short screens) can't clip it. It copies the nearest data-theme so /kit's light/dark halves match.
 */
export function Tooltip({ label, shortcut, side = 'top', open, children, className }: TooltipProps) {
  const id = useId()
  const [shown, setShown] = useState(false)
  const [pos, setPos] = useState<{ style: CSSProperties; theme: string | null } | null>(null)
  const wrapRef = useRef<HTMLSpanElement>(null)
  const timer = useRef<number | undefined>(undefined)
  const visible = open ?? shown

  const show = () => {
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setShown(true), 350)
  }
  const hide = () => {
    window.clearTimeout(timer.current)
    setShown(false)
  }

  const measure = useCallback(() => {
    const el = wrapRef.current
    if (!el) return
    const r = el.getBoundingClientRect()
    setPos({ style: place(r, side), theme: el.closest('[data-theme]')?.getAttribute('data-theme') ?? null })
  }, [side])

  useLayoutEffect(() => {
    if (!visible) return
    measure()
    window.addEventListener('scroll', measure, true)
    window.addEventListener('resize', measure)
    return () => {
      window.removeEventListener('scroll', measure, true)
      window.removeEventListener('resize', measure)
    }
  }, [visible, measure])

  useEffect(() => {
    if (!shown) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && hide()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [shown])

  useEffect(() => () => window.clearTimeout(timer.current), [])

  const child = isValidElement(children)
    ? cloneElement(children, { 'aria-describedby': visible ? id : undefined })
    : children

  return (
    <span
      ref={wrapRef}
      className={cn('relative inline-flex', className)}
      onMouseEnter={show}
      onMouseLeave={hide}
      onFocus={show}
      onBlur={hide}
    >
      {child}
      {visible &&
        pos &&
        createPortal(
          <span
            role="tooltip"
            id={id}
            data-theme={pos.theme ?? undefined}
            style={pos.style}
            className="pointer-events-none fixed z-[250] flex items-center gap-2 whitespace-nowrap rounded-[10px] bg-ink px-2.5 py-1.5 text-caption font-medium text-bg shadow-overlay"
          >
            {label}
            {shortcut && <Keys keys={shortcut} className="[&_.kbd]:bg-transparent [&_.kbd]:text-bg/80 [&_.kbd]:shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--bg)_30%,transparent)]" />}
          </span>,
          document.body,
        )}
    </span>
  )
}
