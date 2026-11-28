import { useCallback } from 'react'
import { usePrefs } from '../context/PrefsContext'

export const canVibrate = typeof navigator !== 'undefined' && 'vibrate' in navigator

const PATTERNS = {
  success: [20, 40, 20],
  error: [200],
  tap: [10],
  impact: [35, 45, 90],
} as const

/** navigator.vibrate with our patterns, scaled by the Haptic strength setting (0–100, 60 = 1×). */
export function useHaptics() {
  const { prefs } = usePrefs()
  return useCallback(
    (kind: keyof typeof PATTERNS) => {
      if (!canVibrate || !prefs.haptics) return
      const scale = Math.max(0.2, prefs.hapticStrength / 60)
      const pattern = PATTERNS[kind].map((ms, i) => (i % 2 === 0 ? Math.round(ms * scale) : ms))
      try {
        navigator.vibrate(pattern)
      } catch {
        /* ignore */
      }
    },
    [prefs.haptics, prefs.hapticStrength],
  )
}
