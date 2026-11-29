import { AnimatePresence, motion } from 'framer-motion'
import { CalendarDays, Check, MessageCircle, X } from 'lucide-react'
import { useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { useApp } from '../../context/AppState'
import { getPerson } from '../../data/players'
import { useHaptics } from '../../lib/haptics'
import { cn } from '../../lib/utils'
import { Avatar } from '../ui/Avatar'
import { Button } from '../ui/Button'
import { Pill } from '../ui/Chip'
import { Icon } from '../ui/Icon'
import { useToast } from '../ui/Toast'

/** Bell dropdown [16]: invites with Accept / Decline, replies, session alerts. */
export function NotificationsMenu({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { notifications, respondInvite, markAllRead, online } = useApp()
  const navigate = useNavigate()
  const toast = useToast()
  const buzz = useHaptics()
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const prev = document.activeElement as HTMLElement | null
    requestAnimationFrame(() => ref.current?.querySelector<HTMLElement>('button')?.focus())
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    const onDown = (e: MouseEvent) => {
      const t = e.target as HTMLElement
      if (!ref.current?.contains(t) && !t.closest('[data-bell]')) onClose()
    }
    document.addEventListener('keydown', onKey)
    document.addEventListener('mousedown', onDown)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('mousedown', onDown)
      prev?.focus?.()
    }
  }, [open, onClose])

  const unread = notifications.filter((n) => n.unread).length

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          ref={ref}
          role="dialog"
          aria-label="Notifications"
          initial={{ opacity: 0, y: -6, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -6, scale: 0.98 }}
          transition={{ duration: 0.16 }}
          className="glass-overlay fixed right-3 top-[84px] z-[60] w-[min(420px,calc(100vw-24px))] origin-top-right rounded-panel p-2"
        >
          <div className="flex items-center justify-between px-3 pb-2 pt-2">
            <h2 className="text-h2 text-ink">Notifications</h2>
            <button type="button" onClick={markAllRead} disabled={!unread} className="btn btn-ghost btn-sm disabled:bg-transparent">
              Mark all read
            </button>
          </div>
          <ul className="max-h-[60vh] overflow-y-auto">
            {notifications.map((n) => {
              const from = n.fromId ? getPerson(n.fromId) : undefined
              return (
                <li key={n.id} className={cn('relative flex gap-3 rounded-[16px] p-3', n.unread && 'bg-accent/6')}>
                  {from ? (
                    <Avatar initials={from.initials} size={40} />
                  ) : (
                    <span className="grid size-10 shrink-0 place-items-center rounded-full bg-ink/6 text-ink-2">
                      <Icon as={n.kind === 'reply' ? MessageCircle : CalendarDays} size={18} />
                    </span>
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="text-body font-medium text-ink">
                      {n.unread && <span className="sr-only">New: </span>}
                      {n.title}
                    </p>
                    <p className="text-label text-ink-2">{n.detail}</p>
                    <p className="mt-0.5 text-caption text-ink-3">{n.time}</p>
                    {n.kind === 'invite' && !n.response && (
                      <div className="mt-2.5 flex gap-2">
                        <Button
                          size="sm"
                          variant="secondary"
                          icon={Check}
                          disabled={!online}
                          onClick={() => {
                            respondInvite(n.id, 'accepted')
                            buzz('success')
                            toast.show({ title: "Invite accepted. You're in.", description: n.detail })
                          }}
                        >
                          Accept
                        </Button>
                        <Button size="sm" variant="ghost" icon={X} onClick={() => respondInvite(n.id, 'declined')}>
                          Decline
                        </Button>
                      </div>
                    )}
                    {n.response && (
                      <div className="mt-2">
                        <Pill tone={n.response === 'accepted' ? 'success' : 'neutral'} icon={n.response === 'accepted' ? Check : X}>
                          {n.response === 'accepted' ? 'Accepted' : 'Declined'}
                        </Pill>
                      </div>
                    )}
                    {n.to && (
                      <button
                        type="button"
                        onClick={() => {
                          onClose()
                          navigate(n.to!)
                        }}
                        className="mt-1.5 text-label font-semibold text-ink underline underline-offset-4 hover:text-accent-text"
                      >
                        Open
                      </button>
                    )}
                  </div>
                  {n.unread && <span aria-hidden className="mt-1.5 size-2 shrink-0 rounded-full bg-accent" />}
                </li>
              )
            })}
          </ul>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
