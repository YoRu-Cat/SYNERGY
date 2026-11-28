import { Flag } from 'lucide-react'
import { useId, useState } from 'react'
import { useHaptics } from '../../lib/haptics'
import { cn } from '../../lib/utils'
import { Button } from '../ui/Button'
import { Modal } from '../ui/Modal'
import { useToast } from '../ui/Toast'

const REASONS = {
  player: ['Fake profile', 'Rude or abusive messages', 'No-show at sessions', 'Asked for money', 'Something else'],
  listing: ['Looks fake or misleading', 'Wrong or hidden price', 'Item already sold', 'Asked to pay outside Synergy', 'Something else'],
}

/** Report a player [06b] or a listing [12e]. A reason is required; details are optional. */
export function ReportDialog({ open, onClose, kind, name }: { open: boolean; onClose: () => void; kind: 'player' | 'listing'; name: string }) {
  const [reason, setReason] = useState<string | null>(null)
  const [details, setDetails] = useState('')
  const [tried, setTried] = useState(false)
  const toast = useToast()
  const buzz = useHaptics()
  const id = useId()

  const close = () => {
    setReason(null)
    setDetails('')
    setTried(false)
    onClose()
  }

  return (
    <Modal
      open={open}
      onClose={close}
      icon={Flag}
      iconTone="danger"
      title={kind === 'player' ? `Report ${name}?` : 'Report this listing?'}
      description={kind === 'player' ? "They won't know who reported them. Our team reviews every report within 24 hours." : "The seller won't see who reported it. We review listings within 24 hours."}
      footer={
        <>
          <Button variant="secondary" onClick={close}>
            Cancel
          </Button>
          <Button
            variant="danger-filled"
            icon={Flag}
            onClick={() => {
              if (!reason) {
                setTried(true)
                buzz('error')
                return
              }
              buzz('success')
              toast.show({ title: 'Report sent. Thank you.', description: 'We review every report within 24 hours.' })
              close()
            }}
          >
            Send report
          </Button>
        </>
      }
    >
      <fieldset>
        <legend className="mb-2 text-label font-medium text-ink">What's wrong?</legend>
        <div role="radiogroup" aria-describedby={tried && !reason ? `${id}-err` : undefined} className="space-y-1.5">
          {REASONS[kind].map((r) => (
            <label
              key={r}
              className={cn(
                'flex cursor-pointer items-center gap-3 rounded-[12px] px-3 py-2.5 transition-colors',
                reason === r ? 'bg-danger/8 shadow-[inset_0_0_0_1.5px_var(--danger)]' : 'shadow-[inset_0_0_0_1px_var(--line-strong)] hover:bg-ink/4',
              )}
            >
              <input type="radio" name={`${id}-reason`} value={r} checked={reason === r} onChange={() => setReason(r)} className="size-4 accent-[var(--danger)]" />
              <span className="font-medium text-ink">{r}</span>
            </label>
          ))}
        </div>
        {tried && !reason && (
          <p id={`${id}-err`} className="mt-2 text-caption font-medium text-danger">
            Pick a reason so we know what to check.
          </p>
        )}
      </fieldset>
      <label htmlFor={`${id}-d`} className="mt-4 block text-label font-medium text-ink">
        Anything else? <span className="font-normal text-ink-2">(optional)</span>
      </label>
      <textarea
        id={`${id}-d`}
        value={details}
        onChange={(e) => setDetails(e.target.value)}
        rows={3}
        className="mt-1.5 w-full resize-none rounded-btn bg-surface px-3.5 py-2.5 text-body text-ink shadow-[inset_0_0_0_1px_var(--line-strong)] outline-none placeholder:text-ink-3 focus:shadow-[inset_0_0_0_1.5px_var(--accent),0_0_0_4px_color-mix(in_srgb,var(--accent)_16%,transparent)]"
        placeholder="What happened, and when?"
      />
    </Modal>
  )
}
