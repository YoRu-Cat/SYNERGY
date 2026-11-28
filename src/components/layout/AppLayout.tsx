import { AnimatePresence, motion } from 'framer-motion'
import { RefreshCw, WifiOff } from 'lucide-react'
import { createContext, Suspense, useCallback, useContext, useEffect, useState } from 'react'
import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useApp } from '../../context/AppState'
import { usePrefs } from '../../context/PrefsContext'
import { useGlobalShortcuts } from '../../lib/shortcuts'
import { cn } from '../../lib/utils'
import { CommandPalette } from '../overlays/CommandPalette'
import { CoachMarks } from '../overlays/CoachMarks'
import { NotificationsMenu } from '../overlays/NotificationsMenu'
import { ShortcutsDialog } from '../overlays/ShortcutsDialog'
import { Button } from '../ui/Button'
import { Icon } from '../ui/Icon'
import { SkeletonCard } from '../ui/Progress'
import { useToast } from '../ui/Toast'
import { NavRail } from './NavRail'
import { ScreenBackground } from './ScreenBackground'
import { TopBar } from './TopBar'

interface PageMeta {
  title: string
  back?: string | true
}

const PageCtx = createContext<{ set: (m: PageMeta) => void; openPalette: () => void } | null>(null)

/** Sets the top bar title (and optional Back) for the current page. */
export function usePage(title: string, back?: string | true) {
  const ctx = useContext(PageCtx)
  useEffect(() => {
    ctx?.set({ title, back })
    document.title = `${title} · Synergy`
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [title, back])
}

export function useOpenPalette() {
  return useContext(PageCtx)?.openPalette ?? (() => undefined)
}

function OfflineBanner() {
  const { online, setSimulateOffline } = useApp()
  const toast = useToast()
  return (
    <AnimatePresence>
      {!online && (
        <motion.div
          role="status"
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          className="glass-overlay fixed left-[calc(var(--rail-w)+24px)] right-3 top-[88px] z-[19] flex items-center gap-3 rounded-[16px] px-4 py-2.5 max-lg:left-[100px] max-md:left-3"
        >
          <span className="grid size-8 shrink-0 place-items-center rounded-full bg-warning/15 text-warning">
            <Icon as={WifiOff} size={17} />
          </span>
          <p className="min-w-0 flex-1 text-body">
            <span className="font-semibold text-ink">You're offline.</span>{' '}
            <span className="text-ink-2">We'll retry when you're back. Joining and messaging are paused.</span>
          </p>
          <Button
            size="sm"
            icon={RefreshCw}
            onClick={() => {
              if (navigator.onLine) {
                setSimulateOffline(false)
                toast.show({ title: "You're back online.", tone: 'success' })
              } else {
                toast.show({ title: 'Still offline. Check your Wi-Fi or data.', tone: 'danger' })
              }
            }}
          >
            Retry now
          </Button>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

/** The signed-in app frame. Every /app route renders inside it. */
export function AppLayout() {
  const { user, isAdmin, notifications, conversations, online } = useApp()
  const { reducedMotion } = usePrefs()
  const location = useLocation()
  const [meta, setMeta] = useState<PageMeta>({ title: '' })
  const [palette, setPalette] = useState(false)
  const [bell, setBell] = useState(false)
  const [cheat, setCheat] = useState(false)

  const openPalette = useCallback(() => {
    setBell(false)
    setPalette(true)
  }, [])
  useGlobalShortcuts({ onPalette: openPalette, onCheatSheet: () => setCheat(true) })

  useEffect(() => {
    setBell(false)
    setPalette(false)
  }, [location.pathname])

  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />

  const unreadNotifs = notifications.filter((n) => n.unread).length
  const unreadMsgs = conversations.reduce((n, c) => n + c.unread, 0)

  return (
    <PageCtx.Provider value={{ set: setMeta, openPalette }}>
      <div className="relative min-h-dvh">
        <a href="#main" className="sr-only-focusable fixed left-4 top-4 z-[200] rounded-btn bg-ink px-4 py-2 font-semibold text-bg">
          Skip to content
        </a>
        <ScreenBackground />
        <NavRail admin={isAdmin} unread={unreadMsgs} className="fixed bottom-3 left-3 top-3 z-30 max-md:inset-x-3 max-md:top-auto" />
        <TopBar
          title={meta.title}
          back={meta.back}
          unread={unreadNotifs}
          onSearch={openPalette}
          onBell={() => setBell((b) => !b)}
          bellOpen={bell}
          className="fixed left-[calc(var(--rail-w)+24px)] right-3 top-3 z-20 max-lg:left-[100px] max-md:left-3"
        />
        <OfflineBanner />
        <main
          id="main"
          tabIndex={-1}
          data-offline={!online || undefined}
          className={cn(
            'pb-12 pl-[calc(var(--rail-w)+24px)] pr-3 pt-[88px] outline-none max-lg:pl-[100px] max-md:pb-28 max-md:pl-3',
            !online && 'pt-[148px]',
          )}
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={location.pathname}
              initial={reducedMotion ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reducedMotion ? undefined : { opacity: 0, y: -4 }}
              transition={{ duration: 0.25, ease: [0.2, 0.8, 0.2, 1] }}
              className="px-6 py-4 max-md:px-1"
            >
              <Suspense
                fallback={
                  <div className="grid grid-cols-3 gap-5 max-lg:grid-cols-1" aria-busy="true" aria-label="Loading">
                    {[0, 1, 2].map((i) => (
                      <SkeletonCard key={i} />
                    ))}
                  </div>
                }
              >
                <Outlet />
              </Suspense>
            </motion.div>
          </AnimatePresence>
        </main>
        <NotificationsMenu open={bell} onClose={() => setBell(false)} />
        <CommandPalette open={palette} onClose={() => setPalette(false)} />
        <ShortcutsDialog open={cheat} onClose={() => setCheat(false)} />
        <CoachMarks />
      </div>
    </PageCtx.Provider>
  )
}
