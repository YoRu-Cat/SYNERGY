import { CalendarPlus, Send } from 'lucide-react'
import { useState } from 'react'
import { useApp } from '../../context/AppState'
import type { Player } from '../../data/types'
import { useHaptics } from '../../lib/haptics'
import { cn, formatWhen } from '../../lib/utils'
import { Button, ButtonLink } from '../ui/Button'
import { Modal } from '../ui/Modal'
import { useToast } from '../ui/Toast'

/** Pick one of your upcoming sessions and invite a player to it. */
export function InviteDialog({ player, onClose }: { player: Player | null; onClose: () => void }) {
  const { sessions, online } = useApp()
  const toast = useToast()
  const buzz = useHaptics()
  const [pick, setPick] = useState<string | null>(null)
  const mine = sessions.filter((s) => s.playerIds.includes('me') && s.playerIds.length < s.capacity && !s.playerIds.includes(player?.id ?? ''))

  return (
    <Modal
      open={!!player}
      onClose={() => {
        setPick(null)
        onClose()
      }}
      icon={CalendarPlus}
      title={`Invite ${player?.name.split(' ')[0] ?? ''} to a session`}
      description="They'll get a notification with Accept and Decline."
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button
            variant="primary"
            icon={Send}
            disabled={!pick || !online}
            onClick={() => {
              const s = sessions.find((x) => x.id === pick)
              buzz('success')
              toast.show({ title: `Invite sent to ${player?.name}`, description: s ? `${s.title} · ${formatWhen(s.start)}` : undefined })
              setPick(null)
              onClose()
            }}
          >
            Send invite
          </Button>
        </>
      }
    >
      {mine.length === 0 ? (
        <div className="rounded-[16px] bg-ink/4 p-4 text-ink-2">
          You have no sessions with open spots.{' '}
          <ButtonLink to="/app/sessions/new" size="sm" className="ml-1">
            Create one
          </ButtonLink>
        </div>
      ) : (
        <div role="radiogroup" aria-label="Your sessions" className="space-y-2">
          {mine.map((s) => (
            <button
              key={s.id}
              type="button"
              role="radio"
              aria-checked={pick === s.id}
              onClick={() => setPick(s.id)}
              className={cn(
                'flex w-full items-center justify-between gap-3 rounded-[14px] px-4 py-3 text-left transition-colors',
                pick === s.id ? 'bg-accent/10 shadow-[inset_0_0_0_1.5px_var(--accent)]' : 'shadow-[inset_0_0_0_1px_var(--line-strong)] hover:bg-ink/4',
              )}
            >
              <span>
                <span className="block font-semibold text-ink">{s.title}</span>
                <span className="block text-label text-ink-2">
                  {formatWhen(s.start, s.end)} · {s.capacity - s.playerIds.length} spots left
                </span>
              </span>
              <span
                aria-hidden
                className={cn('grid size-5 shrink-0 place-items-center rounded-full border-2', pick === s.id ? 'border-accent' : 'border-line-strong')}
              >
                {pick === s.id && <span className="size-2.5 rounded-full bg-accent" />}
              </span>
            </button>
          ))}
        </div>
      )}
    </Modal>
  )
}
