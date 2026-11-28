import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { cn } from '../lib/utils'

export type ThemePref = 'light' | 'dark' | 'system'
export type Theme = 'light' | 'dark'

interface ThemeValue {
  pref: ThemePref
  resolved: Theme
  setPref: (p: ThemePref) => void
  toggle: () => void
}

const KEY = 'synergy.theme'
const ThemeCtx = createContext<ThemeValue | null>(null)
const ScopeCtx = createContext<Theme | null>(null)

function systemTheme(): Theme {
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

function readPref(): ThemePref {
  try {
    const v = localStorage.getItem(KEY)
    if (v === 'light' || v === 'dark' || v === 'system') return v
  } catch {
    /* storage unavailable */
  }
  return 'system'
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [pref, setPrefState] = useState<ThemePref>(readPref)
  const [system, setSystem] = useState<Theme>(systemTheme)

  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)')
    const onChange = () => setSystem(mq.matches ? 'dark' : 'light')
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])

  const resolved: Theme = pref === 'system' ? system : pref

  useEffect(() => {
    document.documentElement.dataset.theme = resolved
  }, [resolved])

  const setPref = useCallback((p: ThemePref) => {
    setPrefState(p)
    try {
      localStorage.setItem(KEY, p)
    } catch {
      /* ignore */
    }
  }, [])

  const toggle = useCallback(() => setPref(resolved === 'dark' ? 'light' : 'dark'), [resolved, setPref])

  const value = useMemo(() => ({ pref, resolved, setPref, toggle }), [pref, resolved, setPref, toggle])
  return <ThemeCtx.Provider value={value}>{children}</ThemeCtx.Provider>
}

export function useTheme(): ThemeValue {
  const v = useContext(ThemeCtx)
  if (!v) throw new Error('useTheme must be used inside ThemeProvider')
  return v
}

/** The theme for the nearest ThemeScope, falling back to the app theme. Use it to pick light/dark art. */
export function useResolvedTheme(): Theme {
  const scope = useContext(ScopeCtx)
  const app = useContext(ThemeCtx)
  return scope ?? app?.resolved ?? 'light'
}

/** Forces a subtree into one theme (used by /kit and the Appearance previews). */
export function ThemeScope({ theme, className, children }: { theme: Theme; className?: string; children: ReactNode }) {
  return (
    <ScopeCtx.Provider value={theme}>
      <div data-theme={theme} className={cn('bg-bg text-ink', className)}>
        {children}
      </div>
    </ScopeCtx.Provider>
  )
}
