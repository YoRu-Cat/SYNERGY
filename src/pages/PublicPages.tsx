import { ArrowLeft, Compass } from 'lucide-react'
import { useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AccessibilityPanel } from '../components/a11y/AccessibilityPanel'
import { ScreenBackground } from '../components/layout/ScreenBackground'
import { Wordmark } from '../components/layout/Wordmark'
import { Button, ButtonLink } from '../components/ui/Button'
import { Icon } from '../components/ui/Icon'

/** Accessibility settings before login (from the Login / Home "Accessibility" pill). */
export function PublicAccessibility() {
  const navigate = useNavigate()
  useEffect(() => {
    document.title = 'Accessibility · Synergy'
  }, [])
  return (
    <div className="relative min-h-dvh">
      <ScreenBackground />
      <header className="flex items-center justify-between gap-3 p-5">
        <Button variant="secondary" size="sm" icon={ArrowLeft} onClick={() => (window.history.length > 1 ? navigate(-1) : navigate('/'))}>
          Back
        </Button>
        <Link to="/" aria-label="Synergy home" className="rounded-[8px]">
          <Wordmark size={24} />
        </Link>
        <span className="w-20" />
      </header>
      <main id="main" className="mx-auto max-w-[820px] px-4 pb-16">
        <h1 className="text-hero text-ink">Accessibility</h1>
        <p className="mb-6 mt-1 text-ink-2">Make Synergy work the way you need. These settings work before you log in and stay on this device.</p>
        <AccessibilityPanel />
      </main>
    </div>
  )
}

export function NotFound() {
  useEffect(() => {
    document.title = 'Page not found · Synergy'
  }, [])
  return (
    <main id="main" className="relative grid min-h-dvh place-items-center px-6">
      <ScreenBackground variant="hero" />
      <div className="glass-card max-w-[460px] rounded-modal p-8 text-center">
        <span className="mx-auto grid size-14 place-items-center rounded-full bg-ink/6 text-ink-2">
          <Icon as={Compass} size={26} />
        </span>
        <h1 className="mt-4 text-display text-ink">This page went out of bounds</h1>
        <p className="mt-2 text-ink-2">The link may be old, or the page has moved.</p>
        <div className="mt-6 flex justify-center gap-3">
          <ButtonLink to="/" variant="secondary">
            Home page
          </ButtonLink>
          <ButtonLink to="/app" variant="primary">
            Open the app
          </ButtonLink>
        </div>
      </div>
    </main>
  )
}
