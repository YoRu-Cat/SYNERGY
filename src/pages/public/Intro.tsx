import { AnimatePresence, motion } from 'framer-motion'
import { FastForward, Volume2, VolumeX } from 'lucide-react'
import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react'
import { Art } from '../../components/layout/Art'
import { Wordmark } from '../../components/layout/Wordmark'
import { Icon } from '../../components/ui/Icon'
import { Keys } from '../../components/ui/Kbd'
import { usePrefs } from '../../context/PrefsContext'
import { useResolvedTheme } from '../../context/ThemeContext'
import { useHaptics } from '../../lib/haptics'
import { lockScroll, unlockScroll } from '../../lib/smoothScroll'
import { asset, cn } from '../../lib/utils'

const MIN_MS = 1800
const MAX_MS = 4000
const WINDUP_MS = 230
const IMPACT_MS = 190
const HOLD_MS = 1350
const ART = ['football', 'cricket-ball', 'shuttlecock', 'racket', 'dumbbell', 'topo-hero', 'topo-screen', 'topo-card', 'wireframe-terrain']
export const DAP_SOUND = asset('sounds/dap-up.mp3')
/** The slap in the clip peaks ~60 ms in, so start it this much before the hands lock. */
const SOUND_LEAD_MS = 50
export const HANDS = { left: asset('hands/hand-left.webp'), right: asset('hands/hand-right.webp'), dap: asset('hands/dap.webp') }

const STATUS = [
  { at: 0, text: 'Warming up…' },
  { at: 0.3, text: 'Finding players near you…' },
  { at: 0.65, text: 'Loading sessions this week…' },
  { at: 1, text: "Ready. Let's play." },
]

/*
 * Hand positions, as a % of the hand frame. The three images share one frame so the clasp lines up
 * with where the two hands meet. Loading: far apart → "near" (a clear gap, never touching).
 * Then a short wind-up pull-back, a fast slam to "meet", and the crossfade into the clasp.
 */
const POS = {
  left: { start: [-64, 38], near: [-31, 13], windup: [-36, 17], meet: [-18, 5] },
  right: { start: [58, -60], near: [22, -30], windup: [27, -35], meet: [11, -20] },
}
/** The clasp swaps in at this point of the slam, as the palms touch, so the open hands never overlap. */
const SWAP_AT = 0.62
/** Clasp centre inside the dap image (fraction of the frame), used to place the burst. */
const CLASP = { x: 0.48, y: 0.36 }
/** Frame width: smaller than the screen in at least one direction; edges fade out with a mask. */
const HW = 'max(90vw, 135vh)'

type Phase = 'loading' | 'windup' | 'impact' | 'hold' | 'exit'

function loadAudio(a: HTMLAudioElement): Promise<void> {
  return new Promise((resolve) => {
    const done = () => resolve()
    a.addEventListener('canplaythrough', done, { once: true })
    a.addEventListener('error', done, { once: true })
    window.setTimeout(done, 2500)
    a.load()
  })
}

function loadImage(src: string): Promise<void> {
  return new Promise((resolve) => {
    const img = new Image()
    img.onload = img.onerror = () => resolve()
    img.src = src
    if (img.decode) img.decode().then(() => resolve(), () => resolve())
  })
}

const lerp = (a: number, b: number, t: number) => a + (b - a) * t
const smooth = (t: number) => t * t * (3 - 2 * t)
const pct = (v: number) => `${v}%`

/** Sparks that fly out of the clasp on impact. Deterministic, so every visit looks the same. */
const SPARKS = Array.from({ length: 18 }, (_, i) => {
  const angle = (i / 18) * Math.PI * 2 + Math.sin(i * 12.9) * 0.25
  const dist = 150 + ((Math.sin(i * 7.3) + 1) / 2) * 170
  return { x: Math.cos(angle) * dist, y: Math.sin(angle) * dist, size: 6 + ((i * 5) % 6), delay: (i % 4) * 0.025 }
})

/**
 * Loading screen with the dap [00a–00d]. Progress reflects real loading (fonts, art, hands and the
 * next route's code), clamped to at least 1.8 s and at most 4 s. At 100% the hands pull back, slam
 * together into the clasp with a flash, sparks, shockwaves and a heartbeat, then zoom into Home.
 */
export function Intro({ onDone, onReveal, preload }: { onDone: () => void; onReveal?: () => void; preload: () => Promise<unknown> }) {
  const theme = useResolvedTheme()
  const { reducedMotion, prefs, set } = usePrefs()
  const buzz = useHaptics()
  const audio = useRef<HTMLAudioElement | null>(null)
  if (!audio.current && typeof Audio !== 'undefined') {
    audio.current = new Audio(DAP_SOUND)
    audio.current.preload = 'auto'
    audio.current.volume = 0.85
  }
  // Browsers only allow sound after the visitor has clicked or tapped the page.
  const [canPlay, setCanPlay] = useState(
    () => (navigator as Navigator & { userActivation?: { hasBeenActive: boolean } }).userActivation?.hasBeenActive ?? false,
  )
  const soundOn = prefs.sound && canPlay
  const playDap = useCallback(() => {
    const a = audio.current
    if (!a || !prefs.sound) return
    a.currentTime = 0
    void a.play().catch(() => undefined)
  }, [prefs.sound])
  const toggleSound = () => {
    const a = audio.current
    if (soundOn) {
      set('sound', false)
      return
    }
    set('sound', true)
    setCanPlay(true)
    if (a) {
      // Prime the element inside the tap so the later play() is allowed everywhere (incl. iOS).
      a.muted = true
      void a
        .play()
        .then(() => {
          a.pause()
          a.currentTime = 0
          a.muted = false
        })
        .catch(() => {
          a.muted = false
        })
    }
  }
  const [progress, setProgress] = useState(0)
  const [phase, setPhase] = useState<Phase>('loading')
  const settled = useRef(0)
  const total = useRef(1)
  const doneRef = useRef(false)

  const finish = useCallback(() => {
    if (doneRef.current) return
    doneRef.current = true
    setPhase('exit')
    onReveal?.()
    window.setTimeout(onDone, reducedMotion ? 150 : 520)
  }, [onDone, onReveal, reducedMotion])

  // Real preloading: count settled promises.
  useEffect(() => {
    const tasks: Array<Promise<unknown>> = [
      document.fonts?.ready ?? Promise.resolve(),
      document.fonts?.load?.('600 52px Outfit') ?? Promise.resolve(),
      document.fonts?.load?.('500 14px Inter') ?? Promise.resolve(),
      ...ART.map((a) => loadImage(asset(`art/${theme}/${a}.svg`))),
      ...Object.values(HANDS).map(loadImage),
      ...(audio.current ? [loadAudio(audio.current)] : []),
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

  // The sequence: loading → wind-up → impact → hold → exit.
  useEffect(() => {
    if (progress < 1 || phase !== 'loading') return
    setPhase(reducedMotion ? 'hold' : 'windup')
  }, [progress, phase, reducedMotion])

  useEffect(() => {
    let t: number | undefined
    if (phase === 'windup') t = window.setTimeout(() => setPhase('impact'), WINDUP_MS)
    if (phase === 'impact')
      t = window.setTimeout(() => {
        setPhase('hold')
        buzz('impact')
      }, IMPACT_MS)
    if (phase === 'hold') t = window.setTimeout(finish, reducedMotion ? 450 : HOLD_MS)
    return () => window.clearTimeout(t)
  }, [phase, finish, reducedMotion, buzz])

  // The slap lands just before the hands lock (or when the still clasp appears with reduce motion).
  useEffect(() => {
    if (phase === 'impact') {
      const t = window.setTimeout(playDap, Math.max(0, (IMPACT_MS / 1000) * SWAP_AT * 1000 - SOUND_LEAD_MS))
      return () => window.clearTimeout(t)
    }
    if (phase === 'hold' && reducedMotion) playDap()
  }, [phase, reducedMotion, playDap])

  // Keep the page behind the intro from scrolling; stop the sound if the intro is skipped early.
  useEffect(() => {
    lockScroll()
    const a = audio.current
    return () => {
      unlockScroll()
      if (a && !a.paused) window.setTimeout(() => a.pause(), 1200)
    }
  }, [])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && finish()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [finish])

  const shown = Math.round(progress * 100)
  const status = [...STATUS].reverse().find((s) => progress >= s.at)!.text
  const e = smooth(progress)
  const clasped = phase === 'hold' || phase === 'exit'
  const swapped = phase === 'impact' || clasped
  const burst = phase === 'hold'
  const swapDelay = phase === 'impact' ? (IMPACT_MS / 1000) * SWAP_AT : 0

  const handPos = (side: 'left' | 'right') => {
    const p = POS[side]
    if (phase === 'windup') return { x: pct(p.windup[0]), y: pct(p.windup[1]) }
    if (phase === 'impact' || clasped) return { x: pct(p.meet[0]), y: pct(p.meet[1]) }
    return { x: pct(lerp(p.start[0], p.near[0], e)), y: pct(lerp(p.start[1], p.near[1], e)) }
  }
  const handTransition =
    phase === 'windup'
      ? { duration: WINDUP_MS / 1000, ease: [0.2, 0.8, 0.3, 1] as const }
      : phase === 'impact'
        ? { duration: IMPACT_MS / 1000, ease: [0.7, 0, 0.95, 0.5] as const, opacity: { delay: swapDelay, duration: 0.07 } }
        : clasped
          ? { duration: 0.07 }
          : { duration: 0.4, ease: 'linear' as const }

  // Where the clasp sits on screen (frame centred at 50% / 46%).
  const claspStyle: CSSProperties = {
    left: `calc(50% + ${HW} * ${CLASP.x - 0.5})`,
    top: `calc(46% + ${HW} * ${((CLASP.y - 0.5) * 2) / 3})`,
  }

  return (
    <motion.div
      className="fixed inset-0 z-[300] overflow-hidden bg-bg"
      role="dialog"
      aria-modal="true"
      aria-label="Synergy is loading"
      animate={{ opacity: phase === 'exit' ? 0 : 1 }}
      transition={{ duration: 0.5, ease: 'easeOut' }}
    >
      {/* Background: topo lines + glow. Jolts with the impact. */}
      <motion.div
        aria-hidden
        className="absolute inset-0"
        animate={burst && !reducedMotion ? { scale: [1, 1.035, 1], x: [0, -6, 5, -3, 0] } : { scale: 1, x: 0 }}
        transition={{ duration: 0.45, ease: 'easeOut' }}
      >
        <Art name="topo-hero" className="bg-effect absolute inset-0 size-full object-cover opacity-80" />
        <motion.div
          className="bg-effect absolute left-1/2 top-[42%] h-[60vmax] w-[60vmax] -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent blur-[120px]"
          animate={{ opacity: burst ? [0.08, 0.26, 0.12] : 0.06 + e * 0.06 }}
          transition={{ duration: burst ? 1.1 : 0.4 }}
        />
      </motion.div>

      <div className="absolute left-6 top-6 z-10 sm:left-8 sm:top-7">
        <Wordmark size={30} />
      </div>

      <button
        type="button"
        onClick={toggleSound}
        aria-pressed={soundOn}
        className="btn btn-ghost glass-thin btn-sm absolute right-6 top-6 z-20 sm:top-7"
      >
        <Icon as={soundOn ? Volume2 : VolumeX} size={17} />
        {soundOn ? 'Sound on' : prefs.sound ? 'Tap for sound' : 'Sound off'}
      </button>

      {/* Hands. No transform on this frame: it would isolate the blend modes. */}
      <div aria-hidden className="absolute inset-0">
        <div
          className="absolute"
          style={{
            width: HW,
            height: `calc(${HW} * 2 / 3)`,
            left: `calc(50% - ${HW} / 2)`,
            top: `calc(46% - ${HW} / 3)`,
          }}
        >
          {!reducedMotion && (
            <>
              <motion.div
                className="hand-layer hand-fade-left absolute inset-0"
                initial={false}
                animate={{ ...handPos('left'), opacity: swapped ? 0 : 1 }}
                transition={handTransition}
              >
                <div className={cn('size-full', phase === 'loading' && 'animate-[bob_3.4s_ease-in-out_infinite]')}>
                  <img src={HANDS.left} alt="" className="hand-img size-full" draggable={false} />
                </div>
              </motion.div>
              <motion.div
                className="hand-layer hand-fade-right absolute inset-0"
                initial={false}
                animate={{ ...handPos('right'), opacity: swapped ? 0 : 1 }}
                transition={handTransition}
              >
                <div className={cn('size-full', phase === 'loading' && 'animate-[bob_3.4s_ease-in-out_infinite] [animation-delay:-1.7s]')}>
                  <img src={HANDS.right} alt="" className="hand-img size-full" draggable={false} />
                </div>
              </motion.div>
            </>
          )}
          {/* The clasp: snaps in on impact, shakes, then beats like a heart while it holds. */}
          <motion.div
            className="hand-layer hand-fade-dap absolute inset-0"
            initial={false}
            animate={
              reducedMotion
                ? { opacity: 1 }
                : phase === 'exit'
                  ? { opacity: 1, scale: 1.12, x: 0 }
                  : clasped
                    ? { opacity: 1, scale: [1.08, 0.97, 1.03, 1, 1.035, 1, 1.02, 1], x: [0, -12, 10, -7, 4, -2, 0] }
                    : phase === 'impact'
                      ? { opacity: 1, scale: 1.08, x: 0 }
                      : { opacity: 0, scale: 1, x: 0 }
            }
            transition={
              phase === 'exit'
                ? { duration: 0.5, ease: [0.4, 0, 0.2, 1] }
                : phase === 'impact'
                  ? { opacity: { delay: swapDelay, duration: 0.07 }, scale: { delay: swapDelay, duration: 0.07 } }
                  : {
                    opacity: { duration: 0.1 },
                    x: { duration: 0.42, ease: 'easeOut' },
                    scale: { duration: 1.3, times: [0, 0.12, 0.24, 0.36, 0.52, 0.66, 0.82, 1], ease: 'easeOut' },
                  }
            }
          >
            <img src={HANDS.dap} alt="" className="hand-img size-full" draggable={false} />
          </motion.div>
        </div>

        {/* Impact burst at the clasp: flash, shockwaves, sparks. */}
        <AnimatePresence>
          {burst && !reducedMotion && (
            <div className="pointer-events-none absolute" style={claspStyle}>
              <motion.span
                className="absolute left-0 top-0 size-[420px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,var(--accent)_0%,transparent_65%)]"
                initial={{ scale: 0.3, opacity: 0 }}
                animate={{ scale: [0.3, 1.3, 1.6], opacity: [0, 0.75, 0] }}
                transition={{ duration: 0.7, ease: 'easeOut' }}
              />
              {[0, 1, 2].map((i) => (
                <motion.span
                  key={i}
                  className="absolute left-0 top-0 size-36 -translate-x-1/2 -translate-y-1/2 rounded-full border-accent"
                  style={{ borderWidth: 3 - i }}
                  initial={{ scale: 0.2, opacity: 0.9 }}
                  animate={{ scale: 4.2 + i * 0.8, opacity: 0 }}
                  transition={{ duration: 0.95 + i * 0.15, delay: i * 0.12, ease: [0.1, 0.7, 0.3, 1] }}
                />
              ))}
              {SPARKS.map((s, i) => (
                <motion.span
                  key={`s${i}`}
                  className="absolute left-0 top-0 -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent"
                  style={{ width: s.size, height: s.size, boxShadow: `0 0 ${s.size * 2}px var(--accent)`, opacity: i % 3 === 0 ? 0.7 : 1 }}
                  initial={{ x: 0, y: 0, opacity: 1, scale: 1 }}
                  animate={{ x: s.x, y: s.y, opacity: 0, scale: 0.3 }}
                  transition={{ duration: 0.75, delay: s.delay, ease: [0.15, 0.8, 0.3, 1] }}
                />
              ))}
            </div>
          )}
        </AnimatePresence>
      </div>

      {/* Progress, with a soft halo so it stays readable over the forearm lines */}
      <div className="absolute inset-x-0 bottom-[8vh] z-10 flex justify-center px-6">
        <div className="relative flex w-[360px] max-w-full flex-col items-center text-center">
          <div aria-hidden className="absolute -inset-x-16 -inset-y-10 rounded-full bg-bg/85 blur-2xl" />
          <AnimatePresence>
            {burst && prefs.captions && prefs.sound && (
              <motion.span
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="absolute -top-11 rounded-full bg-ink px-3 py-1 text-caption font-semibold text-bg"
              >
                ♪ Dap up, with echo
              </motion.span>
            )}
          </AnimatePresence>
          <motion.p
            className={cn('relative font-display text-[52px] font-semibold leading-none tracking-[-0.02em] tabular-nums', clasped ? 'text-accent' : 'text-ink')}
            animate={burst && !reducedMotion ? { scale: [1, 1.18, 1] } : { scale: 1 }}
            transition={{ duration: 0.45, ease: 'easeOut' }}
            aria-hidden
          >
            {shown}%
          </motion.p>
          <AnimatePresence mode="wait">
            <motion.p
              key={clasped ? 'ready' : status}
              className={cn('relative mt-3 h-6', clasped ? 'font-display text-h2 font-semibold text-ink' : 'font-medium text-ink-2')}
              initial={{ opacity: 0, y: 6, scale: clasped ? 0.9 : 1 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: clasped ? 0.3 : 0.2, ease: clasped ? [0.2, 1.4, 0.4, 1] : 'easeOut' }}
              aria-live="polite"
            >
              {clasped ? "Ready. Let's play." : status}
            </motion.p>
          </AnimatePresence>
          <div
            role="progressbar"
            aria-label="Loading Synergy"
            aria-valuenow={shown}
            aria-valuemin={0}
            aria-valuemax={100}
            className="relative mt-4 h-1 w-[360px] max-w-full overflow-hidden rounded-full bg-ink/10"
          >
            <div className="h-full rounded-full bg-accent" style={{ width: `${shown}%`, transition: 'width 120ms linear' }} />
          </div>
        </div>
      </div>

      <button type="button" onClick={finish} className="btn btn-ghost glass-thin absolute bottom-6 right-6 z-20" aria-keyshortcuts="Escape">
        <Icon as={FastForward} size={18} /> Skip intro <Keys keys={['Esc']} className="ml-1 max-sm:hidden" />
      </button>
    </motion.div>
  )
}
