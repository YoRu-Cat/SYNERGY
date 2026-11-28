import {
  cloneElement,
  isValidElement,
  useEffect,
  useId,
  useRef,
  useState,
  type ReactElement,
  type ReactNode,
} from 'react'
import { cn } from '../../lib/utils'
import { Keys } from './Kbd'

type Side = 'top' | 'bottom' | 'left' | 'right'

const sideClass: Record<Side, string> = {
  top: 'bottom-full left-1/2 -translate-x-1/2 mb-2',
  bottom: 'top-full left-1/2 -translate-x-1/2 mt-2',
  left: 'right-full top-1/2 -translate-y-1/2 mr-2',
  right: 'left-full top-1/2 -translate-y-1/2 ml-3',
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

/** Shows on hover and keyboard focus after a short delay. Esc hides it. */
export function Tooltip({ label, shortcut, side = 'top', open, children, className }: TooltipProps) {
  const id = useId()
  const [shown, setShown] = useState(false)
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
      className={cn('relative inline-flex', className)}
      onMouseEnter={show}
      onMouseLeave={hide}
      onFocus={show}
      onBlur={hide}
    >
      {child}
      {visible && (
        <span
          role="tooltip"
          id={id}
          className={cn(
            'pointer-events-none absolute z-50 flex items-center gap-2 whitespace-nowrap rounded-[10px] bg-ink px-2.5 py-1.5 text-caption font-medium text-bg shadow-overlay',
            sideClass[side],
          )}
        >
          {label}
          {shortcut && <Keys keys={shortcut} className="[&_.kbd]:bg-transparent [&_.kbd]:text-bg/80 [&_.kbd]:shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--bg)_30%,transparent)]" />}
        </span>
      )}
    </span>
  )
}
