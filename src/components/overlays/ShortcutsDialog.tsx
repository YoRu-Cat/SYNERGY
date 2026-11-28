import { Keyboard } from 'lucide-react'
import { Keys } from '../ui/Kbd'
import { Modal } from '../ui/Modal'

export const SHORTCUTS: Array<{ keys: string[]; label: string }> = [
  { keys: ['Ctrl', 'K'], label: 'Search people, sessions, gear and actions' },
  { keys: ['Ctrl', 'N'], label: 'New session, or new listing in Market (Alt N in Chrome)' },
  { keys: ['Ctrl', '1'], label: 'Home (Alt 1–5 also work)' },
  { keys: ['Ctrl', '2'], label: 'Find players' },
  { keys: ['Ctrl', '3'], label: 'Sessions' },
  { keys: ['Ctrl', '4'], label: 'Market' },
  { keys: ['Ctrl', '5'], label: 'Messages' },
  { keys: ['Ctrl', ','], label: 'Settings' },
  { keys: ['Ctrl', 'Alt', 'A'], label: 'Accessibility settings' },
  { keys: ['?'], label: 'This cheat sheet (also Ctrl /)' },
  { keys: ['Esc'], label: 'Close dialogs and menus' },
  { keys: ['Ctrl'], label: 'Stop narration' },
]

export function ShortcutList() {
  return (
    <dl className="grid grid-cols-1 gap-x-6 sm:grid-cols-2">
      {SHORTCUTS.map((s) => (
        <div key={s.label} className="flex items-center justify-between gap-4 border-b border-line py-2.5">
          <dt className="text-label text-ink-2">{s.label}</dt>
          <dd>
            <Keys keys={s.keys} />
          </dd>
        </div>
      ))}
    </dl>
  )
}

export function ShortcutsDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <Modal open={open} onClose={onClose} size="lg" icon={Keyboard} title="Keyboard shortcuts" description="Everything in Synergy works from the keyboard.">
      <ShortcutList />
    </Modal>
  )
}
