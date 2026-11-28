import { motion, useMotionValue, useSpring, useTransform, type MotionValue } from 'framer-motion'
import { Accessibility, ArrowDown, ArrowRight, Check, Moon, Sun, Volume2 } from 'lucide-react'
import { useEffect, useRef, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Art } from '../../components/layout/Art'
import { ScreenBackground } from '../../components/layout/ScreenBackground'
import { Wordmark } from '../../components/layout/Wordmark'
import { Avatar } from '../../components/ui/Avatar'
import { ButtonLink } from '../../components/ui/Button'
import { SkillPill, StatusPill } from '../../components/ui/Chip'
import { Icon } from '../../components/ui/Icon'
import { ProgressBar } from '../../components/ui/Progress'
import { useApp } from '../../context/AppState'
import { usePrefs } from '../../context/PrefsContext'
import { useResolvedTheme, useTheme } from '../../context/ThemeContext'
import type { ArtName } from '../../data/types'
import { refreshSmoothScroll, smoothScrollTo } from '../../lib/smoothScroll'
import { cn } from '../../lib/utils'
import { HANDS } from './Intro'

const SPORTS = ['FOOTBALL', 'CRICKET', 'BADMINTON', 'PADEL', 'TENNIS', 'GYM', 'RUNNING']

function scrollToId(id: string) {
  smoothScrollTo(`#${id}`)
}

/* ---------------- Nav ---------------- */
function Nav() {
  const { user } = useApp()
  const { toggle } = useTheme()
  const theme = useResolvedTheme()
  const links = [
    ['how', 'How it works'],
    ['features', 'Features'],
    ['accessibility', 'Accessibility'],
  ]
  return (
    <header className="glass-thin fixed inset-x-4 top-4 z-50 flex h-16 items-center gap-6 rounded-[20px] pl-5 pr-2.5">
      <Link to="/" aria-label="Synergy home" className="rounded-[8px]" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
        <Wordmark size={24} />
      </Link>
      <nav aria-label="Page sections" className="max-md:hidden">
        <ul className="flex items-center gap-1">
          {links.map(([id, label]) => (
            <li key={id}>
              <a
                href={`#${id}`}
                onClick={(e) => {
                  e.preventDefault()
                  scrollToId(id)
                }}
                className="rounded-[10px] px-3 py-2 font-medium text-ink-2 transition-colors hover:bg-ink/5 hover:text-ink"
              >
                {label}
              </a>
            </li>
          ))}
        </ul>
      </nav>
      <div className="ml-auto flex items-center gap-2">
        <button type="button" onClick={toggle} aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`} className="btn btn-ghost btn-icon">
          <Icon as={theme === 'dark' ? Sun : Moon} size={19} />
        </button>
        {user ? (
          <ButtonLink to="/app" variant="primary" iconRight={ArrowRight}>
            Open app
          </ButtonLink>
        ) : (
          <>
            <ButtonLink to="/login" variant="ghost" className="max-sm:hidden">
              Log in
            </ButtonLink>
            <ButtonLink to="/signup" variant="primary">
              Get started
            </ButtonLink>
          </>
        )}
      </div>
    </header>
  )
}

/* ---------------- Hero ---------------- */
function Prop({ art, className, mx, my, depth, delay, still }: { art: ArtName; className: string; mx: MotionValue<number>; my: MotionValue<number>; depth: number; delay: number; still: boolean }) {
  const x = useTransform(mx, (v) => v * depth)
  const y = useTransform(my, (v) => v * depth)
  return (
    <motion.div aria-hidden className={cn('absolute', className)} style={still ? undefined : { x, y }}>
      <motion.div animate={still ? undefined : { y: [0, -14, 0], rotate: [0, 4, 0] }} transition={{ duration: 6 + delay, repeat: Infinity, ease: 'easeInOut', delay }}>
        <Art name={art} className="w-full drop-shadow-[0_20px_30px_rgba(47,91,255,0.12)]" />
      </motion.div>
    </motion.div>
  )
}

function Hero() {
  const { reducedMotion } = usePrefs()
  const ref = useRef<HTMLElement>(null)
  const rawX = useMotionValue(0)
  const rawY = useMotionValue(0)
  const mx = useSpring(rawX, { stiffness: 60, damping: 18 })
  const my = useSpring(rawY, { stiffness: 60, damping: 18 })
  const cardX = useTransform(mx, (v) => v * 0.5)
  const cardY = useTransform(my, (v) => v * 0.5)
  const miniX = useTransform(mx, (v) => v * -0.4)
  const miniY = useTransform(my, (v) => v * -0.4)

  useEffect(() => {
    if (reducedMotion) return
    const onMove = (e: MouseEvent) => {
      rawX.set((e.clientX / window.innerWidth - 0.5) * 30)
      rawY.set((e.clientY / window.innerHeight - 0.5) * 24)
    }
    window.addEventListener('mousemove', onMove)
    return () => window.removeEventListener('mousemove', onMove)
  }, [reducedMotion, rawX, rawY])

  return (
    <section ref={ref} aria-labelledby="hero-h" className="relative flex min-h-dvh items-center overflow-hidden pb-24 pt-28">
      <ScreenBackground variant="hero" position="absolute" />
      <div className="relative mx-auto grid w-full max-w-[1320px] grid-cols-[1.25fr_1fr] items-center gap-10 px-8 max-lg:grid-cols-1 max-md:px-5">
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: [0.2, 0.8, 0.2, 1] }}>
          <div data-scroll data-scroll-speed="-0.05">
          <p className="glass-thin inline-flex items-center gap-2.5 rounded-full px-4 py-2 text-label font-medium text-ink">
            <span className="size-2 rounded-full bg-success animate-[live-dot_1.6s_ease-out_infinite]" aria-hidden />
            Games happening near you in Lahore, right now
          </p>
          <h1
            id="hero-h"
            className="mt-6 font-display font-semibold tracking-[-0.02em] text-ink"
            style={{ fontSize: 'calc(clamp(40px, 5.4vw, 84px) * var(--ts))', lineHeight: 1.05 }}
          >
            <span className="block sm:whitespace-nowrap">Find your game.</span>
            <span className="block sm:whitespace-nowrap">
              Find your <span className="text-accent">people.</span>
            </span>
          </h1>
          <p className="mt-6 max-w-[520px] text-h2 font-normal text-ink-2">
            Synergy matches you with players nearby at your level, fills your sessions, and lets you trade gear with people you can trust.
          </p>
          <div className="mt-9 flex flex-wrap gap-3">
            <ButtonLink to="/signup" variant="primary" size="lg" iconRight={ArrowRight}>
              Get started — it's free
            </ButtonLink>
            <ButtonLink to="/login" variant="secondary" size="lg">
              I have an account
            </ButtonLink>
          </div>
          <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-label font-medium text-ink-2">
            {['Free for players', 'No ads', 'Built for Lahore'].map((t) => (
              <li key={t} className="flex items-center gap-1.5">
                <Icon as={Check} size={16} className="text-success" strokeWidth={2.5} /> {t}
              </li>
            ))}
          </ul>
          </div>
        </motion.div>

        <div className="relative h-[560px] max-lg:h-[460px] max-sm:h-[400px]" aria-label="Preview of Synergy" role="img" data-scroll data-scroll-speed="0.12">
          <Prop art="football" className="left-[2%] top-[4%] w-[44%]" mx={mx} my={my} depth={1.2} delay={0} still={reducedMotion} />
          <Prop art="shuttlecock" className="right-[0%] top-[0%] w-[30%]" mx={mx} my={my} depth={-0.8} delay={1} still={reducedMotion} />
          <Prop art="racket" className="right-[4%] bottom-[6%] w-[34%]" mx={mx} my={my} depth={0.9} delay={0.5} still={reducedMotion} />
          <Prop art="cricket-ball" className="left-[8%] bottom-[4%] w-[24%]" mx={mx} my={my} depth={-1.1} delay={1.6} still={reducedMotion} />

          <motion.div
            style={reducedMotion ? undefined : { x: cardX, y: cardY }}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.6 }}
            className="glass-overlay absolute left-[22%] top-[34%] w-[310px] rounded-panel p-5 max-sm:left-[4%]"
          >
            <div className="flex items-center justify-between">
              <span className="text-caption font-semibold uppercase tracking-[0.1em] text-accent">Match found</span>
              <StatusPill status="online" />
            </div>
            <div className="mt-3 flex items-center gap-3">
              <Avatar initials="HN" size={48} online />
              <div>
                <p className="font-display text-h2 font-semibold text-ink">Hamza Naveed</p>
                <p className="text-label text-ink-2">Football · 1.2 km away</p>
              </div>
            </div>
            <div className="mt-3">
              <SkillPill skill="Intermediate" />
            </div>
            <div className="mt-4 flex gap-2">
              <span className="btn btn-primary btn-sm flex-1">Say hi</span>
              <span className="btn btn-secondary btn-sm flex-1">Later</span>
            </div>
          </motion.div>

          <motion.div
            style={reducedMotion ? undefined : { x: miniX, y: miniY }}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5, duration: 0.6 }}
            className="glass-card absolute bottom-[14%] right-[18%] w-[270px] rounded-card p-4 max-sm:right-[2%]"
          >
            <p className="font-semibold text-ink">Friday football · 6 PM</p>
            <p className="text-caption text-ink-2">Model Town ground, Block C</p>
            <div className="mt-3 flex items-center justify-between text-caption">
              <span className="font-medium text-ink">7/10 joined</span>
              <span className="font-semibold text-ink">3 spots left</span>
            </div>
            <ProgressBar className="mt-1.5" value={7} max={10} label="7 of 10 joined" />
          </motion.div>
        </div>
      </div>

      <button
        type="button"
        onClick={() => scrollToId('how')}
        className="absolute bottom-8 left-1/2 flex -translate-x-1/2 flex-col items-center gap-1 rounded-[12px] px-3 py-1 text-caption font-medium text-ink-2 hover:text-ink"
      >
        Scroll to see how
        <motion.span animate={reducedMotion ? undefined : { y: [0, 5, 0] }} transition={{ duration: 1.6, repeat: Infinity }}>
          <Icon as={ArrowDown} size={18} />
        </motion.span>
      </button>
    </section>
  )
}

/* ---------------- Marquee ---------------- */
function Marquee() {
  const row = (
    <span className="flex shrink-0 items-center">
      {SPORTS.map((s, i) => (
        <span key={s} className="flex items-center">
          <span className={cn('px-7 font-display text-[clamp(40px,5vw,72px)] font-semibold leading-none tracking-[-0.02em]', i % 2 === 1 && 'text-outline')}>{s}</span>
          <span className="size-3 rounded-full bg-accent" />
        </span>
      ))}
    </span>
  )
  return (
    <div className="relative z-10 -my-6 overflow-hidden py-10" aria-label="Sports on Synergy: football, cricket, badminton, padel, tennis, gym, running" role="img">
      <div className="group -mx-10 rotate-[-2deg] bg-ink py-6 text-bg shadow-overlay" style={{ ['--outline-color' as string]: 'var(--bg)' }}>
        <div className="flex w-max animate-[marquee_38s_linear_infinite] group-hover:[animation-play-state:paused]" aria-hidden>
          {row}
          {row}
        </div>
      </div>
    </div>
  )
}

/* ---------------- Reveal on scroll ---------------- */
function Reveal({ children, delay = 0, className }: { children: ReactNode; delay?: number; className?: string }) {
  const { reducedMotion } = usePrefs()
  return (
    <motion.div
      className={className}
      initial={reducedMotion ? false : { opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-80px' }}
      transition={{ duration: 0.6, delay, ease: [0.2, 0.8, 0.2, 1] }}
    >
      {children}
    </motion.div>
  )
}

/* ---------------- How it works ---------------- */
function How() {
  const steps = [
    {
      n: '01',
      title: 'Tell us your game',
      body: 'Pick your sports and your level. Takes a minute.',
      ui: (
        <div>
          <div className="flex flex-wrap gap-1.5">
            {['Football', 'Badminton', 'Padel'].map((s, i) => (
              <span key={s} className="chip min-h-8 px-3 py-1" data-selected={i < 2 ? 'true' : undefined}>
                {i < 2 && <Icon as={Check} size={13} />} {s}
              </span>
            ))}
          </div>
          <div className="mt-3 inline-flex rounded-btn bg-ink/6 p-1 text-caption font-medium">
            <span className="px-3 py-1.5 text-ink-2">Beginner</span>
            <span className="rounded-[9px] bg-surface px-3 py-1.5 text-ink shadow-[0_1px_3px_rgba(14,17,22,0.12)]">Intermediate</span>
            <span className="px-3 py-1.5 text-ink-2">Advanced</span>
          </div>
        </div>
      ),
    },
    {
      n: '02',
      title: 'Meet players nearby',
      body: 'See who plays at your level, how far they are, and say hi.',
      ui: (
        <ul className="space-y-2">
          {[
            ['HN', 'Hamza Naveed', '1.2 km'],
            ['UF', 'Usman Farooq', '0.8 km'],
          ].map(([i, n, d]) => (
            <li key={n} className="flex items-center gap-2.5 rounded-[12px] bg-surface/70 p-2 shadow-[inset_0_0_0_1px_var(--line)]">
              <Avatar initials={i} size={32} online />
              <span className="flex-1 text-label font-semibold text-ink">{n}</span>
              <span className="text-caption text-ink-2">{d}</span>
            </li>
          ))}
        </ul>
      ),
    },
    {
      n: '03',
      title: 'Show up and play',
      body: 'Join a session in 4 taps. Live spot counts, no group-chat chaos.',
      ui: (
        <div className="rounded-[12px] bg-surface/70 p-3 shadow-[inset_0_0_0_1px_var(--line)]">
          <div className="flex items-center justify-between">
            <span className="text-label font-semibold text-ink">Friday football</span>
            <StatusPill status="joined" />
          </div>
          <ProgressBar className="mt-2.5" value={8} max={10} label="8 of 10 joined" />
          <p className="mt-1.5 text-caption text-ink-2">8/10 joined · 2 spots left</p>
        </div>
      ),
    },
  ]
  return (
    <section id="how" aria-labelledby="how-h" className="relative scroll-mt-24 px-8 py-28 max-md:px-5">
      <div className="mx-auto max-w-[1240px]">
        <Reveal>
          <p className="text-label font-semibold uppercase tracking-[0.14em] text-ink-2">How it works</p>
          <h2 id="how-h" className="mt-3 max-w-[760px] font-display text-[clamp(32px,4.4vw,56px)] font-semibold leading-[1.08] tracking-[-0.02em] text-ink">
            From “anyone up for a game?” to kick-off in three steps.
          </h2>
        </Reveal>
        <div className="relative mt-16">
          <svg aria-hidden className="absolute inset-x-0 top-[38%] h-24 w-full max-lg:hidden" viewBox="0 0 1200 100" preserveAspectRatio="none" fill="none">
            <path d="M40 60 C 240 -10, 380 110, 600 50 S 960 -10, 1160 50" stroke="var(--accent)" strokeWidth="2" strokeDasharray="6 8" opacity="0.6" />
          </svg>
          <ol className="relative grid grid-cols-3 gap-6 max-lg:grid-cols-1">
            {steps.map((s, i) => (
              <li key={s.n}>
                <Reveal delay={i * 0.12} className="glass-card h-full rounded-panel p-7">
                  <span
                    aria-hidden
                    className="text-outline block font-display text-[72px] font-semibold leading-none tracking-[-0.03em]"
                    style={{ ['--outline-color' as string]: 'color-mix(in srgb, var(--ink) 45%, transparent)' }}
                  >
                    {s.n}
                  </span>
                  <h3 className="mt-4 text-h1 text-ink">
                    <span className="sr-only">Step {i + 1}: </span>
                    {s.title}
                  </h3>
                  <p className="mt-1.5 text-ink-2">{s.body}</p>
                  <div className="mt-6" aria-hidden>
                    {s.ui}
                  </div>
                </Reveal>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  )
}

/* ---------------- Features bento ---------------- */
function Features() {
  const rings = [
    { r: 18, who: [['UF', 0.8, 40]] },
    { r: 32, who: [['HN', 1.2, 200], ['SB', 2.0, 310]] },
    { r: 46, who: [['BA', 2.7, 120], ['ZK', 3.4, 260]] },
  ] as const
  return (
    <section id="features" aria-labelledby="feat-h" className="scroll-mt-24 px-8 pb-28 max-md:px-5">
      <div className="mx-auto max-w-[1240px]">
        <Reveal>
          <p className="text-label font-semibold uppercase tracking-[0.14em] text-ink-2">Features</p>
          <h2 id="feat-h" className="mt-3 font-display text-[clamp(32px,4.4vw,56px)] font-semibold leading-[1.08] tracking-[-0.02em] text-ink">
            Everything your game needs.
            <br />
            Nothing it doesn't.
          </h2>
        </Reveal>
        <div className="mt-14 grid grid-cols-6 gap-5 max-lg:grid-cols-1">
          <Reveal className="glass-card col-span-4 overflow-hidden rounded-panel p-7 max-lg:col-span-1">
            <h3 className="text-h1 text-ink">Players near you</h3>
            <p className="mt-1 max-w-[420px] text-ink-2">Filter by sport, skill and distance. Everyone is placed by how far they really are.</p>
            <div className="relative mx-auto mt-6 aspect-square w-full max-w-[360px]" aria-hidden>
              {rings.map((ring) => (
                <div key={ring.r} className="absolute rounded-full border border-dashed border-ink/20" style={{ inset: `${50 - ring.r}%` }} />
              ))}
              <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
                <Avatar initials="AR" size={48} ring />
              </div>
              {rings.flatMap((ring) =>
                ring.who.map(([ini, km, deg]) => {
                  const rad = (deg * Math.PI) / 180
                  return (
                    <div
                      key={ini}
                      className="absolute flex -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-1"
                      style={{ left: `${50 + ring.r * Math.cos(rad)}%`, top: `${50 + ring.r * Math.sin(rad)}%` }}
                    >
                      <Avatar initials={ini} size={40} />
                      <span className="rounded-full bg-surface px-2 text-[11px] font-semibold text-ink shadow-[inset_0_0_0_1px_var(--line)]">{km} km</span>
                    </div>
                  )
                }),
              )}
            </div>
          </Reveal>

          <Reveal delay={0.1} className="glass-card col-span-2 rounded-panel p-7 max-lg:col-span-1">
            <h3 className="text-h1 text-ink">Sessions that fill up</h3>
            <p className="mt-1 text-ink-2">Live spot counts and a waiting list, so nobody plays 4 vs 6.</p>
            <div className="mt-6 rounded-card bg-surface/80 p-4 shadow-[inset_0_0_0_1px_var(--line)]" aria-hidden>
              <div className="flex items-start gap-3">
                <div className="size-14 shrink-0 overflow-hidden rounded-[12px] bg-tile">
                  <Art name="shuttlecock" className="size-full p-1" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-ink">Badminton doubles</p>
                  <p className="text-caption text-ink-2">Sat 29 Nov · 7:30 AM</p>
                </div>
              </div>
              <div className="mt-3">
                <StatusPill status="almost-full" />
              </div>
              <ProgressBar className="mt-3" value={8} max={10} tone="warning" label="8 of 10" />
              <p className="mt-1.5 text-caption text-ink-2">8/10 joined · 2 spots left</p>
            </div>
          </Reveal>

          <Reveal className="glass-card col-span-3 overflow-hidden rounded-panel p-7 max-lg:col-span-1">
            <h3 className="text-h1 text-ink">Trade gear you trust</h3>
            <p className="mt-1 max-w-[380px] text-ink-2">Buy and sell used gear with people nearby. Every listing is checked, and you can report bad ones.</p>
            <div className="relative mt-6 h-48" aria-hidden>
              {[
                { art: 'racket' as ArtName, t: 'Yonex Astrox 88D', p: 'Rs 6,500', cls: 'left-[4%] top-2 -rotate-6' },
                { art: 'football' as ArtName, t: 'Adidas match ball', p: 'Rs 4,200', cls: 'left-[42%] top-6 rotate-[5deg]' },
              ].map((c) => (
                <div key={c.t} className={cn('absolute flex w-[230px] items-center gap-3 rounded-card bg-surface p-3 shadow-card', c.cls)}>
                  <div className="size-16 shrink-0 rounded-[12px] bg-tile">
                    <Art name={c.art} className="size-full p-1.5" />
                  </div>
                  <div>
                    <p className="text-label font-semibold text-ink">{c.t}</p>
                    <p className="font-display text-h2 font-semibold text-ink">{c.p}</p>
                    <span className="pill mt-1" data-tone="success">Like new</span>
                  </div>
                </div>
              ))}
            </div>
          </Reveal>

          <Reveal delay={0.1} className="glass-card col-span-3 scroll-mt-28 rounded-panel p-7 max-lg:col-span-1">
            <div id="accessibility" className="scroll-mt-28">
              <h3 className="flex items-center gap-2 text-h1 text-ink">
                <Icon as={Accessibility} size={24} /> Built for everyone
              </h3>
              <p className="mt-1 text-ink-2">Bigger text, screen narration, colour-blind modes and haptics. All of them work before you even log in.</p>
            </div>
            <div className="mt-6 grid grid-cols-2 gap-4" aria-hidden>
              <div className="flex items-end gap-3 rounded-card bg-surface/80 p-4 shadow-[inset_0_0_0_1px_var(--line)]">
                <span className="font-display text-[18px] font-semibold text-ink">Aa</span>
                <span className="font-display text-[28px] font-semibold text-ink">Aa</span>
                <span className="font-display text-[40px] font-semibold leading-none text-ink">Aa</span>
              </div>
              <div className="rounded-card bg-surface/80 p-4 shadow-[inset_0_0_0_1px_var(--line)]">
                <div className="flex gap-1.5">
                  {['#0072B2', '#E69F00', '#D55E00', '#56B4E9', '#000000', '#FFD400'].map((c) => (
                    <span key={c} className="size-5 rounded-full ring-1 ring-ink/15" style={{ background: c }} />
                  ))}
                </div>
                <p className="mt-2 text-caption text-ink-2">Colour-blind palettes</p>
              </div>
              <div className="flex items-center gap-2 rounded-card bg-ink p-3 text-bg">
                <span className="grid size-7 shrink-0 place-items-center rounded-full bg-accent text-on-accent">
                  <Icon as={Volume2} size={14} />
                </span>
                <span className="text-caption font-medium">“Create session, button. Starts a new game.”</span>
              </div>
              <div className="flex items-center gap-2 rounded-card bg-surface/80 p-4 shadow-[inset_0_0_0_1px_var(--line)]">
                {[3, 6, 3, 10, 3, 6].map((w, i) => (
                  <span key={i} className={cn('h-6 rounded-full', i % 2 ? 'bg-ink/20' : 'bg-ink')} style={{ width: w * 3 }} />
                ))}
                <span className="ml-1 text-caption text-ink-2">Haptics</span>
              </div>
            </div>
            <Link to="/accessibility" className="mt-5 inline-flex items-center gap-1.5 font-semibold text-ink underline underline-offset-4">
              Try the settings now <Icon as={ArrowRight} size={16} />
            </Link>
          </Reveal>
        </div>
      </div>
    </section>
  )
}

/* ---------------- Numbers ---------------- */
function Numbers() {
  const inverse = useResolvedTheme() === 'dark' ? 'light' : 'dark'
  const stats = [
    ['4 taps', 'to join a game'],
    ['200%', 'text size, plus narration and colour-blind modes'],
    ['0 ads', 'ever. Free for players.'],
  ]
  return (
    <section aria-label="Synergy in numbers" className="px-8 max-md:px-5">
      <Reveal className="relative mx-auto max-w-[1240px] overflow-hidden rounded-[32px] bg-ink px-10 py-16 text-bg max-md:px-6">
        <img aria-hidden alt="" src={`/art/${inverse}/topo-screen.svg`} className="bg-effect absolute inset-0 size-full object-cover" />
        <dl className="relative grid grid-cols-3 gap-10 max-md:grid-cols-1">
          {stats.map(([n, l]) => (
            <div key={n}>
              <dt className="sr-only">{l}</dt>
              <dd>
                <span className="block font-display text-[clamp(48px,6vw,84px)] font-semibold leading-none tracking-[-0.03em]">{n}</span>
                <span className="mt-3 block max-w-[260px] text-body opacity-75">{l}</span>
              </dd>
            </div>
          ))}
        </dl>
      </Reveal>
    </section>
  )
}

/* ---------------- Closing CTA ---------------- */
function Closing() {
  const { reducedMotion } = usePrefs()
  return (
    <section aria-labelledby="cta-h" className="px-8 py-28 max-md:px-5">
      <Reveal className="relative mx-auto max-w-[1240px] overflow-hidden rounded-[32px] bg-accent/8 shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--accent)_18%,transparent)]">
        <div aria-hidden className="pointer-events-none absolute inset-0">
          <div className="hand-layer absolute" style={{ inset: '-12% -6% -4% -6%' }} data-scroll data-scroll-speed="-0.06">
            <img src={HANDS.dap} alt="" className="hand-img size-full object-cover opacity-90" />
          </div>
          {!reducedMotion &&
            [0, 1, 2].map((i) => (
              <motion.span
                key={i}
                className="absolute left-[47%] top-[34%] size-40 rounded-full border-2 border-accent"
                style={{ marginLeft: -80, marginTop: -80 }}
                animate={{ scale: [0.4, 2.6], opacity: [0.5, 0] }}
                transition={{ duration: 2.6, repeat: Infinity, delay: i * 0.8, ease: 'easeOut' }}
              />
            ))}
        </div>
        <div className="relative flex min-h-[520px] flex-col items-center justify-end px-6 pb-14 text-center">
          <div className="rounded-[28px] bg-bg/80 px-8 py-6 backdrop-blur-md">
            <h2 id="cta-h" className="max-w-[640px] font-display text-[clamp(30px,4vw,52px)] font-semibold leading-[1.1] tracking-[-0.02em] text-ink">
              Your next teammate is closer than you think.
            </h2>
            <ButtonLink to="/signup" variant="primary" size="lg" iconRight={ArrowRight} className="mt-6">
              Get started
            </ButtonLink>
          </div>
        </div>
      </Reveal>
    </section>
  )
}

/* ---------------- Footer ---------------- */
function Footer() {
  return (
    <footer className="border-t border-line px-8 py-12 max-md:px-5">
      <div className="mx-auto flex max-w-[1240px] flex-wrap items-start justify-between gap-8">
        <div className="max-w-[480px]">
          <Wordmark size={26} />
          <p className="mt-3 text-label text-ink-2">
            A student project for Human–Computer Interaction at FAST NUCES Lahore, by Kasim Zeeshan Alvi, Muhammad Hadi, Muhammad Hamdan and Muhammad Ahmed.
          </p>
        </div>
        <nav aria-label="Footer">
          <ul className="grid grid-cols-2 gap-x-10 gap-y-2 font-medium">
            <li>
              <Link to="/login" className="text-ink-2 hover:text-ink hover:underline">
                Log in
              </Link>
            </li>
            <li>
              <Link to="/signup" className="text-ink-2 hover:text-ink hover:underline">
                Create account
              </Link>
            </li>
            <li>
              <Link to="/app/help" className="text-ink-2 hover:text-ink hover:underline">
                Help centre
              </Link>
            </li>
            <li>
              <Link to="/accessibility" className="text-ink-2 hover:text-ink hover:underline">
                Accessibility
              </Link>
            </li>
          </ul>
        </nav>
      </div>
    </footer>
  )
}

export default function Home() {
  useEffect(() => {
    document.title = 'Synergy — find your game, find your people'
    // Home can mount after the intro, so let Locomotive pick up its [data-scroll] elements.
    const t = window.setTimeout(refreshSmoothScroll, 150)
    return () => window.clearTimeout(t)
  }, [])
  return (
    <div className="relative overflow-x-clip">
      <a href="#how" className="sr-only-focusable fixed left-4 top-4 z-[200] rounded-btn bg-ink px-4 py-2 font-semibold text-bg">
        Skip to content
      </a>
      <Nav />
      <main id="main">
        <Hero />
        <Marquee />
        <How />
        <Features />
        <Numbers />
        <Closing />
      </main>
      <Footer />
    </div>
  )
}
