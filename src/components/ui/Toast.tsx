import { AnimatePresence, motion } from 'framer-motion'
import { CircleAlert, CircleCheck, Info, X, type LucideIcon } from 'lucide-react'
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { cn } from '../../lib/utils'
import { Icon } from './Icon'

export type ToastTone = 'success' | 'info' | 'danger'

export interface ToastOptions {
  title: string
  description?: string
  tone?: ToastTone
  /** Shows an Undo button. Called when pressed. */
  onUndo?: () => void
  action?: { label: string; onClick: () => void }
  /** ms, default 5000 */
  duration?: number
}

interface ToastItem extends ToastOptions {
  id: number
}

const toneIcon: Record<ToastTone, { icon: LucideIcon; cls: string }> = {
  success: { icon: CircleCheck, cls: 'text-success' },
  info: { icon: Info, cls: 'text-accent' },
  danger: { icon: CircleAlert, cls: 'text-danger' },
}

/** The visual toast. Exported so /kit can show it statically. */
export function ToastView({
  title,
  description,
  tone = 'success',
  onUndo,
  action,
  onClose,
  duration,
  paused,
}: ToastOptions & { onClose?: () => void; paused?: boolean }) {
  const t = toneIcon[tone]
  return (
    <div className="glass-overlay pointer-events-auto relative flex w-[min(440px,calc(100vw-32px))] items-start gap-3 overflow-hidden rounded-[18px] py-3.5 pl-4 pr-2.5">
      <Icon as={t.icon} size={20} className={cn('mt-0.5 shrink-0', t.cls)} />
      <div className="min-w-0 flex-1">
        <p className="font-semibold text-ink">{title}</p>
        {description && <p className="text-label text-ink-2">{description}</p>}
      </div>
      <div className="flex shrink-0 items-center gap-1">
        {onUndo && (
          <button type="button" onClick={onUndo} className="btn btn-ghost btn-sm underline-offset-2 hover:underline">
            Undo
          </button>
        )}
        {action && (
          <button type="button" onClick={action.onClick} className="btn btn-ghost btn-sm">
            {action.label}
          </button>
        )}
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Dismiss notification"
            className="grid size-9 place-items-center rounded-[10px] text-ink-2 hover:bg-ink/6 hover:text-ink"
          >
            <Icon as={X} size={18} />
          </button>
        )}
      </div>
      {duration && (
        <span
          aria-hidden
          className="absolute bottom-0 left-0 h-0.5 bg-ink/25"
          style={{
            animation: `toast-timer ${duration}ms linear forwards`,
            animationPlayState: paused ? 'paused' : 'running',
          }}
        />
      )}
    </div>
  )
}

interface ToastValue {
  show: (t: ToastOptions) => number
  dismiss: (id: number) => void
}

const ToastCtx = createContext<ToastValue | null>(null)

function ManagedToast({ item, onDone }: { item: ToastItem; onDone: (id: number) => void }) {
  const duration = item.duration ?? 5000
  const [paused, setPaused] = useState(false)
  const remaining = useRef(duration)
  const started = useRef(Date.now())

  useEffect(() => {
    if (paused) return
    started.current = Date.now()
    const t = window.setTimeout(() => onDone(item.id), remaining.current)
    return () => {
      window.clearTimeout(t)
      remaining.current -= Date.now() - started.current
    }
  }, [paused, item.id, onDone])

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 16, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 8, scale: 0.98 }}
      transition={{ duration: 0.2 }}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <ToastView
        {...item}
        duration={duration}
        paused={paused}
        onUndo={
          item.onUndo
            ? () => {
                item.onUndo?.()
                onDone(item.id)
              }
            : undefined
        }
        action={
          item.action
            ? {
                label: item.action.label,
                onClick: () => {
                  item.action?.onClick()
                  onDone(item.id)
                },
              }
            : undefined
        }
        onClose={() => onDone(item.id)}
      />
    </motion.div>
  )
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([])
  const nextId = useRef(1)

  const dismiss = useCallback((id: number) => setItems((xs) => xs.filter((x) => x.id !== id)), [])
  const show = useCallback((t: ToastOptions) => {
    const id = nextId.current++
    setItems((xs) => [...xs.slice(-2), { ...t, id }])
    return id
  }, [])

  const value = useMemo(() => ({ show, dismiss }), [show, dismiss])

  return (
    <ToastCtx.Provider value={value}>
      {children}
      <div
        aria-live="polite"
        aria-label="Notifications"
        role="region"
        className="pointer-events-none fixed inset-x-0 bottom-6 z-[100] flex flex-col items-center gap-2 px-4 max-md:bottom-24"
      >
        <AnimatePresence initial={false}>
          {items.map((item) => (
            <ManagedToast key={item.id} item={item} onDone={dismiss} />
          ))}
        </AnimatePresence>
      </div>
    </ToastCtx.Provider>
  )
}

export function useToast(): ToastValue {
  const v = useContext(ToastCtx)
  if (!v) throw new Error('useToast must be used inside ToastProvider')
  return v
}
