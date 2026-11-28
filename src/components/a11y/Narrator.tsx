import { AnimatePresence, motion } from 'framer-motion'
import { Volume2, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { usePrefs } from '../../context/PrefsContext'
import { Icon } from '../ui/Icon'
import { Keys } from '../ui/Kbd'

const RATE = { slow: 0.8, normal: 1, fast: 1.3 } as const

const ROLE_BY_TAG: Record<string, string> = {
  A: 'link',
  BUTTON: 'button',
  SELECT: 'dropdown',
  TEXTAREA: 'text field',
  H1: 'heading',
  H2: 'heading',
  H3: 'heading',
  IMG: 'image',
}
const ROLE_WORDS: Record<string, string> = {
  switch: 'switch',
  radio: 'radio button',
  checkbox: 'checkbox',
  tab: 'tab',
  option: 'option',
  menuitem: 'menu item',
  link: 'link',
  button: 'button',
  dialog: 'dialog',
  img: 'image',
  progressbar: 'progress bar',
  textbox: 'text field',
  searchbox: 'search field',
  slider: 'slider',
}

const INTERESTING =
  'a[href],button,input,select,textarea,[role=button],[role=switch],[role=radio],[role=checkbox],[role=tab],[role=option],[role=menuitem],[role=link],[role=slider],[role=progressbar],[role=img],[data-narrate],h1,h2,h3'

function textOf(ids: string | null): string {
  if (!ids) return ''
  return ids
    .split(/\s+/)
    .map((id) => document.getElementById(id)?.textContent?.trim() ?? '')
    .filter(Boolean)
    .join('. ')
}

/** Accessible name + role + state (+ description) for an element, e.g. "Create session, button. Starts a new game." */
export function describe(el: HTMLElement): string {
  const explicit = el.dataset.narrate
  if (explicit) return explicit
  let name =
    el.getAttribute('aria-label') ||
    textOf(el.getAttribute('aria-labelledby')) ||
    (el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement || el instanceof HTMLSelectElement
      ? (el.labels?.[0]?.textContent?.trim() ?? el.getAttribute('placeholder') ?? '')
      : '') ||
    (el instanceof HTMLImageElement ? el.alt : '') ||
    el.textContent?.replace(/\s+/g, ' ').trim() ||
    el.getAttribute('title') ||
    ''
  name = name.slice(0, 140)

  const roleAttr = el.getAttribute('role')
  let role = roleAttr ? (ROLE_WORDS[roleAttr] ?? roleAttr) : ROLE_BY_TAG[el.tagName] ?? ''
  if (el instanceof HTMLInputElement) role = el.type === 'checkbox' ? 'checkbox' : el.type === 'password' ? 'password field' : 'text field'

  const states: string[] = []
  const checked = el.getAttribute('aria-checked')
  if (checked === 'true') states.push(roleAttr === 'switch' ? 'on' : 'selected')
  if (checked === 'false') states.push(roleAttr === 'switch' ? 'off' : 'not selected')
  if (el.getAttribute('aria-pressed') === 'true') states.push('pressed')
  if (el.getAttribute('aria-expanded') === 'true') states.push('expanded')
  if (el.getAttribute('aria-current') === 'page') states.push('current page')
  if ((el as HTMLButtonElement).disabled || el.getAttribute('aria-disabled') === 'true') states.push('dimmed')
  if (el.getAttribute('aria-invalid') === 'true') states.push('invalid')

  const desc = textOf(el.getAttribute('aria-describedby')) || el.dataset.hint || ''
  return [[name, role, ...states].filter(Boolean).join(', '), desc].filter(Boolean).join('. ')
}

/**
 * Screen narration: when on, speaks whatever gets keyboard focus or mouse hover using the Web Speech API,
 * and shows a caption bar. Ctrl stops speech.
 */
export function Narrator() {
  const { prefs } = usePrefs()
  const [caption, setCaption] = useState<string | null>(null)
  const last = useRef<{ text: string; at: number }>({ text: '', at: 0 })
  const hoverTimer = useRef<number | undefined>(undefined)
  const supported = typeof window !== 'undefined' && 'speechSynthesis' in window

  useEffect(() => {
    if (!prefs.narration) {
      if (supported) window.speechSynthesis.cancel()
      setCaption(null)
      return
    }
    const speak = (text: string) => {
      const now = Date.now()
      if (!text || (text === last.current.text && now - last.current.at < 1500)) return
      last.current = { text, at: now }
      setCaption(text)
      if (!supported) return
      window.speechSynthesis.cancel()
      const u = new SpeechSynthesisUtterance(text)
      u.rate = RATE[prefs.narrationSpeed]
      u.lang = 'en-GB'
      window.speechSynthesis.speak(u)
    }
    const onFocus = (e: FocusEvent) => {
      const el = (e.target as HTMLElement)?.closest?.<HTMLElement>(INTERESTING)
      if (el && !el.closest('[data-narrator-ui]')) speak(describe(el))
    }
    const onOver = (e: MouseEvent) => {
      const el = (e.target as HTMLElement)?.closest?.<HTMLElement>(INTERESTING)
      window.clearTimeout(hoverTimer.current)
      if (!el || el.closest('[data-narrator-ui]')) return
      hoverTimer.current = window.setTimeout(() => speak(describe(el)), 450)
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Control' && supported) window.speechSynthesis.cancel()
    }
    document.addEventListener('focusin', onFocus)
    document.addEventListener('mouseover', onOver)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('focusin', onFocus)
      document.removeEventListener('mouseover', onOver)
      document.removeEventListener('keydown', onKey)
      window.clearTimeout(hoverTimer.current)
    }
  }, [prefs.narration, prefs.narrationSpeed, supported])

  return (
    <AnimatePresence>
      {prefs.narration && caption && (
        <motion.div
          data-narrator-ui
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 12 }}
          className="pointer-events-none fixed inset-x-0 bottom-4 z-[150] flex justify-center px-4 max-md:bottom-24"
        >
          <div className="pointer-events-auto flex max-w-[720px] items-center gap-3 rounded-[18px] bg-ink px-4 py-3 text-bg shadow-overlay">
            <span className="grid size-8 shrink-0 place-items-center rounded-full bg-accent text-on-accent">
              <Icon as={Volume2} size={16} />
            </span>
            <p className="min-w-0 flex-1 text-body font-medium" aria-hidden>
              {caption}
            </p>
            <span className="flex shrink-0 items-center gap-1.5 text-caption opacity-70 max-md:hidden">
              <Keys keys={['Ctrl']} className="[&_.kbd]:bg-transparent [&_.kbd]:text-bg" /> stops
            </span>
            <button
              type="button"
              aria-label="Hide caption"
              onClick={() => {
                setCaption(null)
                if (supported) window.speechSynthesis.cancel()
              }}
              className="grid size-8 place-items-center rounded-full hover:bg-bg/15"
            >
              <Icon as={X} size={16} />
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
