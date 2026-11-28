import { motion } from 'framer-motion'
import { Accessibility, ArrowLeft, Moon, Sun } from 'lucide-react'
import { useEffect, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { usePrefs } from '../../context/PrefsContext'
import { useResolvedTheme, useTheme } from '../../context/ThemeContext'
import type { ArtName } from '../../data/types'
import { cn } from '../../lib/utils'
import { Icon } from '../ui/Icon'
import { Art } from './Art'
import { ScreenBackground } from './ScreenBackground'
import { Wordmark } from './Wordmark'

const PROPS: Array<{ art: ArtName; cls: string; delay: number }> = [
  { art: 'football', cls: 'left-[6%] top-[18%] w-[180px]', delay: 0 },
  { art: 'shuttlecock', cls: 'right-[8%] top-[14%] w-[150px]', delay: 1.2 },
  { art: 'racket', cls: 'right-[12%] bottom-[16%] w-[170px]', delay: 0.6 },
  { art: 'cricket-ball', cls: 'left-[10%] bottom-[14%] w-[130px]', delay: 1.8 },
]

export function FloatingProps({ className }: { className?: string }) {
  const { reducedMotion } = usePrefs()
  return (
    <div aria-hidden className={cn('bg-effect pointer-events-none absolute inset-0 max-lg:hidden', className)}>
      {PROPS.map((p) => (
        <motion.div
          key={p.art}
          className={cn('absolute opacity-70', p.cls)}
          animate={reducedMotion ? undefined : { y: [0, -12, 0], rotate: [0, 3, 0] }}
          transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut', delay: p.delay }}
        >
          <Art name={p.art} className="w-full" />
        </motion.div>
      ))}
    </div>
  )
}

/** Login / signup / onboarding frame: hero topo + terrain, floating props, a centred glass card. */
export function AuthLayout({ title, children, width = 420 }: { title: string; children: ReactNode; width?: number }) {
  const { toggle } = useTheme()
  const theme = useResolvedTheme()
  useEffect(() => {
    document.title = `${title} · Synergy`
  }, [title])

  return (
    <div className="relative min-h-dvh overflow-hidden">
      <ScreenBackground variant="hero" />
      <FloatingProps />
      <header className="relative z-10 flex items-center justify-between gap-3 p-5">
        <Link to="/" className="chip glass-thin">
          <Icon as={ArrowLeft} size={16} /> Home page
        </Link>
        <Link to="/" aria-label="Synergy home" className="rounded-[8px] max-sm:hidden">
          <Wordmark size={24} />
        </Link>
        <div className="flex items-center gap-2">
          <button type="button" onClick={toggle} aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`} className="chip glass-thin size-9 justify-center p-0">
            <Icon as={theme === 'dark' ? Sun : Moon} size={16} />
          </button>
          <Link to="/accessibility" className="chip glass-thin" aria-keyshortcuts="Control+Alt+A">
            <Icon as={Accessibility} size={16} /> Accessibility
          </Link>
        </div>
      </header>
      <main id="main" className="relative z-10 flex justify-center px-4 pb-16 pt-[4vh]">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, ease: [0.2, 0.8, 0.2, 1] }}
          className="glass-card w-full rounded-modal p-8 max-sm:p-6"
          style={{ maxWidth: `calc(${width}px * var(--ts))` }}
        >
          {children}
        </motion.div>
      </main>
    </div>
  )
}
