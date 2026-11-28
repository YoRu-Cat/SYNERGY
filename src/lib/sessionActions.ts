import { useCallback } from 'react'
import { useToast } from '../components/ui/Toast'
import { useApp } from '../context/AppState'
import type { Session } from '../data/types'
import { useHaptics } from './haptics'
import { formatTime } from './utils'

/** Join / leave with an Undo toast (5 s) and haptics. Both directions can be undone. */
export function useSessionActions() {
  const { join, leave, online } = useApp()
  const toast = useToast()
  const buzz = useHaptics()

  const doJoin = useCallback(
    (s: Session) => {
      if (!online) {
        buzz('error')
        toast.show({ title: "Joining is paused while you're offline.", tone: 'danger' })
        return
      }
      join(s.id)
      buzz('success')
      toast.show({
        title: `You're in! ${s.title}, ${formatTime(s.start)}`,
        description: 'We saved your spot and told the host.',
        onUndo: () => {
          leave(s.id)
          toast.show({ title: `Undone. You're no longer in ${s.title}.`, tone: 'info' })
        },
      })
    },
    [join, leave, online, toast, buzz],
  )

  const doLeave = useCallback(
    (s: Session) => {
      leave(s.id)
      buzz('tap')
      toast.show({
        title: `You left ${s.title}.`,
        description: 'Your spot goes to the waiting list in 5 seconds.',
        tone: 'info',
        onUndo: () => {
          join(s.id)
          toast.show({ title: `Undone. You're still in ${s.title}.` })
        },
      })
    },
    [join, leave, toast, buzz],
  )

  return { join: doJoin, leave: doLeave }
}
