import { AnimatePresence, motion } from 'framer-motion'
import { X, type LucideIcon } from 'lucide-react'
import { useEffect, useId, useRef, type ReactNode, type RefObject } from 'react'
import { createPortal } from 'react-dom'
import { lockScroll, unlockScroll } from '../../lib/smoothScroll'
import { cn } from '../../lib/utils'
import { Icon } from './Icon'

const FOCUSABLE =
  'a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])'

interface PanelProps {
  title: string
  description?: ReactNode
  icon?: LucideIcon
  iconTone?: 'accent' | 'danger' | 'warning'
  children?: ReactNode
  /** Footer: put the safe action first (left) and the risky one last (right). */
  footer?: ReactNode
  onClose?: () => void
  size?: 'sm' | 'md' | 'lg'
  titleId?: string
  descId?: string
  className?: string
}

const sizeClass = { sm: 'max-w-[420px]', md: 'max-w-[520px]', lg: 'max-w-[680px]' }
const toneClass = {
  accent: 'bg-accent/12 text-accent',
  danger: 'bg-danger/12 text-danger',
  warning: 'bg-warning/15 text-warning',
}

/** The dialog surface without portal/scrim. Used by Modal and by /kit for a static preview. */
export function DialogPanel({ title, description, icon, iconTone = 'accent', children, footer, onClose, size = 'md', titleId, descId, className }: PanelProps) {
  return (
    <div className={cn('glass-overlay w-full rounded-modal p-7', sizeClass[size], className)}>
      <div className="flex items-start gap-4">
        {icon && (
          <span className={cn('grid size-11 shrink-0 place-items-center rounded-full', toneClass[iconTone])}>
            <Icon as={icon} size={22} />
          </span>
        )}
        <div className="min-w-0 flex-1 pt-1">
          <h2 id={titleId} className="text-h1 text-ink">
            {title}
          </h2>
          {description && (
            <div id={descId} className="mt-1.5 text-ink-2">
              {description}
            </div>
          )}
        </div>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="-mr-2 -mt-2 grid size-10 shrink-0 place-items-center rounded-btn text-ink-2 hover:bg-ink/6 hover:text-ink"
          >
            <Icon as={X} size={20} />
          </button>
        )}
      </div>
      {children && <div className="mt-6">{children}</div>}
      {footer && <div className="mt-7 flex flex-wrap items-center justify-between gap-3">{footer}</div>}
    </div>
  )
}

interface ModalProps extends Omit<PanelProps, 'titleId' | 'descId' | 'onClose'> {
  open: boolean
  onClose: () => void
  /** Element to focus first. Defaults to the first focusable element in the dialog. */
  initialFocus?: RefObject<HTMLElement | null>
  role?: 'dialog' | 'alertdialog'
}

/** Modal dialog: overlay glass, blurred scrim, Esc closes, focus trapped and restored. */
export function Modal({ open, onClose, initialFocus, role = 'dialog', ...panel }: ModalProps) {
  const id = useId()
  const boxRef = useRef<HTMLDivElement>(null)
  const restoreRef = useRef<HTMLElement | null>(null)
  const closeRef = useRef(onClose)
  useEffect(() => {
    closeRef.current = onClose
  }, [onClose])

  useEffect(() => {
    if (!open) return
    restoreRef.current = document.activeElement as HTMLElement | null
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    lockScroll()

    const raf = requestAnimationFrame(() => {
      const target = initialFocus?.current ?? boxRef.current?.querySelector<HTMLElement>(FOCUSABLE) ?? boxRef.current
      target?.focus()
    })

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation()
        closeRef.current()
        return
      }
      if (e.key !== 'Tab' || !boxRef.current) return
      const els = Array.from(boxRef.current.querySelectorAll<HTMLElement>(FOCUSABLE)).filter((el) => el.offsetParent !== null)
      if (els.length === 0) {
        e.preventDefault()
        return
      }
      const first = els[0]
      const last = els[els.length - 1]
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault()
        last.focus()
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault()
        first.focus()
      }
    }
    document.addEventListener('keydown', onKey, true)

    return () => {
      cancelAnimationFrame(raf)
      document.removeEventListener('keydown', onKey, true)
      document.body.style.overflow = prevOverflow
      unlockScroll()
      restoreRef.current?.focus?.()
    }
  }, [open, initialFocus])

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          key="modal"
          className="fixed inset-0 z-[90] grid place-items-center overflow-y-auto p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
        >
          <div aria-hidden className="absolute inset-0 bg-[var(--scrim)] backdrop-blur-[3px]" onClick={onClose} />
          <motion.div
            ref={boxRef}
            role={role}
            aria-modal="true"
            aria-labelledby={`${id}-t`}
            aria-describedby={panel.description ? `${id}-d` : undefined}
            tabIndex={-1}
            className="relative flex w-full justify-center outline-none"
            initial={{ opacity: 0, y: 12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.98 }}
            transition={{ duration: 0.22, ease: [0.2, 0.8, 0.2, 1] }}
          >
            <DialogPanel {...panel} onClose={onClose} titleId={`${id}-t`} descId={`${id}-d`} />
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  )
}
