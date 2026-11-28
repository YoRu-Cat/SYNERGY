import { AnimatePresence, motion } from 'framer-motion'
import { FastForward } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { Art } from '../../components/layout/Art'
import { Wordmark } from '../../components/layout/Wordmark'
import { Icon } from '../../components/ui/Icon'
import { Keys } from '../../components/ui/Kbd'
import { usePrefs } from '../../context/PrefsContext'
import { useResolvedTheme } from '../../context/ThemeContext'
import { cn } from '../../lib/utils'

const MIN_MS = 1800
const MAX_MS = 4000
const HOLD_MS = 900
const ART = ['football', 'cricket-ball', 'shuttlecock', 'racket', 'dumbbell', 'topo-hero', 'topo-screen', 'topo-card', 'wireframe-terrain']
export const HANDS = { left: '/hands/hand-left.webp', right: '/hands/hand-right.webp', dap: '/hands/dap.webp' }

const STATUS = [
  { at: 0, text: 'Warming up…' },
  { at: 0.3, text: 'Finding players near you…' },
  { at: 0.65, text: 'Loading sessions this week…' },
  { at: 1, text: "Ready. Let's play." },
]

function loadImage(src: string): Promise<void> {
  return new Promise((resolve) => {
    const img = new Image()
    img.onload = img.onerror = () => resolve()
    img.src = src
    if (img.decode) img.decode().then(() => resolve(), () => resolve())
  })
}

const lerp = (a: number, b: number, t: number) => a + (b - a) * t
const ease = (t: number) => t * t * (3 - 2 * t) // smoothstep: steady approach, no early overlap

/**
 * Loading screen with the dap [00a–00d]. Progress reflects real loading (fonts, art, hands and the
 * next route's code), clamped to at least 1.8 s and at most 4 s. At 100% the hands meet, crossfade
 * into the clasp and three rings pulse out.
 */
export function Intro({ onDone, onReveal, preload }: { onDone: () => void; onReveal?: () => void; preload: () => Promise<unknown> }) {
  const theme = useResolvedTheme()
  const { reducedMotion } = usePrefs()
  const [progress, setProgress] = useState(0)
  const [phase, setPhase] = useState<'loading' | 'dap' | 'exit'>('loading')
  const settled = useRef(0)
  const total = useRef(1)
  const doneRef = useRef(false)

  const finish = useCallback(() => {
    if (doneRef.current) return
    doneRef.current = true
    setPhase('exit')
    onReveal?.()
    window.setTimeout(onDone, reducedMotion ? 150 : 420)
  }, [onDone, onReveal, reducedMotion])

  // Real preloading: count settled promises.
  useEffect(() => {
    const tasks: Array<Promise<unknown>> = [
      document.fonts?.ready ?? Promise.resolve(),
      document.fonts?.load?.('600 52px Outfit') ?? Promise.resolve(),
      document.fonts?.load?.('500 14px Inter') ?? Promise.resolve(),
      ...ART.map((a) => loadImage(`/art/${theme}/${a}.svg`)),
      ...Object.values(HANDS).map(loadImage),
      preload(),
    ]
    total.current = tasks.length
    tasks.forEach((t) => Promise.resolve(t).finally(() => (settled.current += 1)))
  }, [theme, preload])

  // Displayed progress = min(real progress, time floor), forced to 100% at the 4 s cap.
  useEffect(() => {
    const start = performance.now()
    let raf = 0
    const tick = (now: number) => {
      const elapsed = now - start
      const real = settled.current / total.current
      const floor = Math.min(1, elapsed / MIN_MS)
      const p = elapsed >= MAX_MS ? 1 : Math.min(real, floor)
      setProgress((prev) => Math.max(prev, p))
      if (p < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [])

  useEffect(() => {
    if (progress >= 1 && phase === 'loading') setPhase('dap')
  }, [progress, phase])

  // Hold the clasp (~0.9 s after the 200 ms crossfade), then fade into Home.
  useEffect(() => {
    if (phase !== 'dap') return
    const t = window.setTimeout(finish, reducedMotion ? 400 : HOLD_MS + 200)
    return () => window.clearTimeout(t)
  }, [phase, finish, reducedMotion])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && finish()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [finish])

  const pct = Math.round(progress * 100)
  const status = [...STATUS].reverse().find((s) => progress >= s.at)!.text
  const e = ease(progress)
  const met = phase !== 'loading'

  // Hands travel along the diagonal from off-screen corners toward the clasp position.
  const left = { x: `${lerp(-52, -24, e)}%`, y: `${lerp(30, 7, e)}%` }
  const right = { x: `${lerp(48, 15, e)}%`, y: `${lerp(-50, -25, e)}%` }

  return (
    <motion.div
      className="fixed inset-0 z-[300] overflow-hidden bg-bg"
      role="dialog"
      aria-modal="true"
      aria-label="Synergy is loading"
      animate={{ opacity: phase === 'exit' ? 0 : 1 }}
      transition={{ duration: 0.4, ease: 'easeOut' }}
    >
      <Art name="topo-hero" className="bg-effect absolute inset-0 size-full object-cover opacity-80" />
      <div aria-hidden className="bg-effect absolute left-1/2 top-[42%] h-[60vmax] w-[60vmax] -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent opacity-[0.08] blur-[120px]" />

      <div className="absolute left-6 top-6 z-10 sm:left-8 sm:top-7">
        <Wordmark size={30} />
      </div>

      {/* Hands */}
      <div aria-hidden className="absolute inset-0">
        <div
          className="absolute"
          style={{
            width: 'max(118vw, 170vh)',
            height: 'calc(max(118vw, 170vh) * 2 / 3)',
            left: 'calc(50% - max(118vw, 170vh) / 2)',
            top: 'calc(44% - max(118vw, 170vh) / 3)',
          }}
        >
          {!reducedMotion && (
            <>
              <motion.div
                className="hand-layer absolute inset-0"
                initial={false}
                animate={{ x: met ? '-12%' : left.x, y: met ? '0%' : left.y, opacity: met ? 0 : 1 }}
                transition={met ? { duration: 0.2, ease: 'easeOut' } : { duration: 0.35, ease: 'linear' }}
              >
                <div className={cn('size-full', !met && 'animate-[bob_3.4s_ease-in-out_infinite]')}>
                  <img src={HANDS.left} alt="" className="hand-img size-full" draggable={false} />
                </div>
              </motion.div>
              <motion.div
                className="hand-layer absolute inset-0"
                initial={false}
                animate={{ x: met ? '5%' : right.x, y: met ? '-14%' : right.y, opacity: met ? 0 : 1 }}
                transition={met ? { duration: 0.2, ease: 'easeOut' } : { duration: 0.35, ease: 'linear' }}
              >
                <div className={cn('size-full', !met && 'animate-[bob_3.4s_ease-in-out_infinite] [animation-delay:-1.7s]')}>
                  <img src={HANDS.right} alt="" className="hand-img size-full" draggable={false} />
                </div>
              </motion.div>
            </>
          )}
          <motion.div
            className="hand-layer absolute inset-0"
            initial={false}
            animate={{ opacity: reducedMotion || met ? 1 : 0, scale: met && !reducedMotion ? [1, 1.025, 1] : 1 }}
            transition={{ opacity: { duration: 0.2 }, scale: { duration: 0.5, ease: 'easeOut' } }}
          >
            <img src={HANDS.dap} alt="" className="hand-img size-full" draggable={false} />
          </motion.div>
        </div>

        {/* Pulse rings at the clasp */}
        <AnimatePresence>
          {met && !reducedMotion && (
            <div className="absolute left-[47%] top-[36%]">
              {[0, 1, 2].map((i) => (
                <motion.span
                  key={i}
                  className="absolute left-0 top-0 size-40 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-accent"
                  initial={{ scale: 0.3, opacity: 0.7 }}
                  animate={{ scale: 3.2, opacity: 0 }}
                  transition={{ duration: 1.3, delay: i * 0.22, ease: [0.2, 0.7, 0.3, 1] }}
                />
              ))}
            </div>
          )}
        </AnimatePresence>
      </div>

      {/* Progress, with a soft halo so it stays readable over the forearm lines */}
      <div className="absolute inset-x-0 bottom-[9vh] z-10 flex justify-center px-6">
        <div className="relative flex w-[360px] max-w-full flex-col items-center text-center">
          <div aria-hidden className="absolute -inset-x-16 -inset-y-10 rounded-full bg-bg/85 blur-2xl" />
          <p className="relative font-display text-[52px] font-semibold leading-none tracking-[-0.02em] text-ink tabular-nums" aria-hidden>
            {pct}%
          </p>
          <p className="relative mt-3 h-6 font-medium text-ink-2" aria-live="polite">
            {status}
          </p>
          <div
            role="progressbar"
            aria-label="Loading Synergy"
            aria-valuenow={pct}
            aria-valuemin={0}
            aria-valuemax={100}
            className="relative mt-4 h-1 w-[360px] max-w-full overflow-hidden rounded-full bg-ink/10"
          >
            <div className="h-full rounded-full bg-accent" style={{ width: `${pct}%`, transition: 'width 120ms linear' }} />
          </div>
        </div>
      </div>

      <button type="button" onClick={finish} className="btn btn-ghost glass-thin absolute bottom-6 right-6 z-20" aria-keyshortcuts="Escape">
        <Icon as={FastForward} size={18} /> Skip intro <Keys keys={['Esc']} className="ml-1 max-sm:hidden" />
      </button>
    </motion.div>
  )
}
