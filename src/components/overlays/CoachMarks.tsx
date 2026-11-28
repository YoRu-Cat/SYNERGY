import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { useApp } from '../../context/AppState'
import { Button } from '../ui/Button'

const STEPS = [
  { target: 'players', title: 'Find players near you', body: 'Filter by sport, skill and distance, then say hi.' },
  { target: 'create', title: 'Start a game in 4 taps', body: 'Create a session and we show it to players nearby.' },
  { target: 'search', title: 'Search anything', body: 'People, sessions, gear and settings. Press Ctrl K from anywhere.' },
] as const

/** First-run tour on Home [04b]. Shows once after onboarding. */
export function CoachMarks() {
  const { coachPending, finishCoach } = useApp()
  const { pathname } = useLocation()
  const [step, setStep] = useState(0)
  const [rect, setRect] = useState<DOMRect | null>(null)
  const cardRef = useRef<HTMLDivElement>(null)
  const show = coachPending && (pathname === '/app' || pathname === '/app/')

  useLayoutEffect(() => {
    if (!show) return
    const measure = () => {
      const els = Array.from(document.querySelectorAll<HTMLElement>(`[data-coach="${STEPS[step].target}"]`))
      const el = els.find((e) => e.offsetParent !== null)
      setRect(el ? el.getBoundingClientRect() : null)
    }
    const t = window.setTimeout(measure, 320)
    window.addEventListener('resize', measure)
    return () => {
      window.clearTimeout(t)
      window.removeEventListener('resize', measure)
    }
  }, [show, step])

  useEffect(() => {
    if (!show) return
    requestAnimationFrame(() => cardRef.current?.querySelector<HTMLElement>('button:last-child')?.focus())
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && finishCoach()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [show, step, finishCoach])

  if (!show) return null
  const s = STEPS[step]
  const pad = 8
  const beside = rect ? rect.left < 200 : false // rail items: to the right; everything else: below
  const cardLeft = rect ? (beside ? rect.right + 20 : Math.min(window.innerWidth - 356, Math.max(16, rect.right - 340))) : 0
  const cardTop = rect ? (beside ? Math.min(window.innerHeight - 220, Math.max(16, rect.top - 8)) : rect.bottom + 18) : 0

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[120]" role="dialog" aria-modal="true" aria-labelledby="coach-title" aria-describedby="coach-body">
        {rect && (
          <motion.div
            aria-hidden
            className="pointer-events-none absolute rounded-[16px] ring-2 ring-accent"
            initial={false}
            animate={{ left: rect.left - pad, top: rect.top - pad, width: rect.width + pad * 2, height: rect.height + pad * 2 }}
            transition={{ type: 'spring', stiffness: 260, damping: 30 }}
            style={{ boxShadow: '0 0 0 9999px var(--scrim)' }}
          />
        )}
        <motion.div
          ref={cardRef}
          key={step}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-overlay absolute w-[340px] rounded-panel p-5"
          style={rect ? { left: cardLeft, top: cardTop } : { left: '50%', top: '40%', transform: 'translateX(-50%)' }}
        >
          <p className="text-caption font-semibold uppercase tracking-[0.08em] text-ink-2">
            Tip {step + 1} of {STEPS.length}
          </p>
          <h2 id="coach-title" className="mt-1 text-h2 text-ink">
            {s.title}
          </h2>
          <p id="coach-body" className="mt-1 text-ink-2">
            {s.body}
          </p>
          <div className="mt-4 flex items-center justify-between">
            <Button variant="ghost" size="sm" onClick={finishCoach}>
              Skip tour
            </Button>
            <Button
              variant="primary"
              size="sm"
              onClick={() => (step < STEPS.length - 1 ? setStep(step + 1) : finishCoach())}
            >
              {step < STEPS.length - 1 ? 'Next' : 'Got it'}
            </Button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  )
}
