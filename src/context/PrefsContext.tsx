import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'

/** Accessibility + appearance settings. Saved in localStorage and usable before login. */
export type TextSize = 100 | 125 | 150 | 200
export type ColorBlindMode = 'off' | 'red-weak' | 'green-weak' | 'blue-weak' | 'greyscale' | 'high-contrast'
export type NarrationSpeed = 'slow' | 'normal' | 'fast'

export interface Prefs {
  textSize: TextSize
  bold: boolean
  colorBlind: ColorBlindMode
  narration: boolean
  narrationSpeed: NarrationSpeed
  haptics: boolean
  hapticStrength: number // 0–100
  captions: boolean
  /** Sound effects (the intro's dap). */
  sound: boolean
  strongFocus: boolean
  reduceMotion: boolean
  performance: boolean
  backgroundEffects: boolean
}

export const DEFAULT_PREFS: Prefs = {
  textSize: 100,
  bold: false,
  colorBlind: 'off',
  narration: false,
  narrationSpeed: 'normal',
  haptics: true,
  hapticStrength: 60,
  captions: false,
  sound: true,
  strongFocus: false,
  reduceMotion: false,
  performance: false,
  backgroundEffects: true,
}

interface PrefsValue {
  prefs: Prefs
  set: <K extends keyof Prefs>(key: K, value: Prefs[K]) => void
  reset: () => void
  /** True when our toggle OR the OS asks for reduced motion. */
  reducedMotion: boolean
}

const KEY = 'synergy.prefs'
const PrefsCtx = createContext<PrefsValue | null>(null)

function readPrefs(): Prefs {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) return { ...DEFAULT_PREFS, ...(JSON.parse(raw) as Partial<Prefs>) }
  } catch {
    /* ignore */
  }
  return DEFAULT_PREFS
}

function useOsReducedMotion(): boolean {
  const [v, setV] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const onChange = () => setV(mq.matches)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])
  return v
}

function setAttr(el: HTMLElement, name: string, value: string | null) {
  if (value === null) delete el.dataset[name]
  else el.dataset[name] = value
}

export function PrefsProvider({ children }: { children: ReactNode }) {
  const [prefs, setPrefs] = useState<Prefs>(readPrefs)
  const osReduced = useOsReducedMotion()
  const reducedMotion = prefs.reduceMotion || osReduced

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(prefs))
    } catch {
      /* ignore */
    }
    const root = document.documentElement
    root.style.setProperty('--ts', String(prefs.textSize / 100))
    root.dataset.ts = String(prefs.textSize)
    setAttr(root, 'bold', prefs.bold ? 'true' : null)
    setAttr(root, 'cb', prefs.colorBlind === 'off' ? null : prefs.colorBlind)
    setAttr(root, 'focus', prefs.strongFocus ? 'strong' : null)
    setAttr(root, 'perf', prefs.performance ? 'on' : null)
    setAttr(root, 'bg', prefs.backgroundEffects ? null : 'off')
    setAttr(root, 'captions', prefs.captions ? 'on' : null)
  }, [prefs])

  useEffect(() => {
    setAttr(document.documentElement, 'motion', reducedMotion ? 'reduce' : null)
  }, [reducedMotion])

  const set = useCallback(<K extends keyof Prefs>(key: K, value: Prefs[K]) => {
    setPrefs((p) => ({ ...p, [key]: value }))
  }, [])
  const reset = useCallback(() => setPrefs(DEFAULT_PREFS), [])

  const value = useMemo(() => ({ prefs, set, reset, reducedMotion }), [prefs, set, reset, reducedMotion])
  return <PrefsCtx.Provider value={value}>{children}</PrefsCtx.Provider>
}

export function usePrefs(): PrefsValue {
  const v = useContext(PrefsCtx)
  if (!v) throw new Error('usePrefs must be used inside PrefsProvider')
  return v
}
