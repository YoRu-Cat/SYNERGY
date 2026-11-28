import { useEffect, useRef } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'

const RAIL = ['/app', '/app/players', '/app/sessions', '/app/market', '/app/messages']

function isTyping(el: EventTarget | null): boolean {
  const t = el as HTMLElement | null
  if (!t) return false
  return t.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(t.tagName)
}

/**
 * App-wide shortcuts. Ctrl also works as Alt for the ones browsers reserve
 * (Chrome keeps Ctrl N and Ctrl 1–8 for itself), so Alt N and Alt 1–5 are fallbacks.
 */
export function useGlobalShortcuts({ onPalette, onCheatSheet }: { onPalette: () => void; onCheatSheet: () => void }) {
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const path = useRef(pathname)
  path.current = pathname

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase()
      const mod = e.ctrlKey || e.metaKey

      if (mod && !e.altKey && k === 'k') {
        e.preventDefault()
        onPalette()
        return
      }
      if (mod && e.altKey && (k === 'a' || e.code === 'KeyA')) {
        e.preventDefault()
        navigate('/app/settings/accessibility')
        return
      }
      if (mod && (k === '/' || e.code === 'Slash')) {
        e.preventDefault()
        onCheatSheet()
        return
      }
      if (mod && k === ',') {
        e.preventDefault()
        navigate('/app/settings')
        return
      }
      if ((mod || e.altKey) && !(mod && e.altKey) && (k === 'n' || e.code === 'KeyN')) {
        e.preventDefault()
        const market = path.current.startsWith('/app/market') || path.current.startsWith('/app/sell')
        navigate(market ? '/app/sell' : '/app/sessions/new')
        return
      }
      if ((mod || e.altKey) && !(mod && e.altKey) && /^Digit[1-5]$/.test(e.code)) {
        e.preventDefault()
        navigate(RAIL[Number(e.code.slice(5)) - 1])
        return
      }
      if (!mod && !e.altKey && e.key === '?' && !isTyping(e.target)) {
        e.preventDefault()
        onCheatSheet()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [navigate, onPalette, onCheatSheet])
}
