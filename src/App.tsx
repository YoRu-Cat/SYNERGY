import { MotionConfig } from 'framer-motion'
import { lazy, Suspense, useCallback, useEffect, useState, type ReactNode } from 'react'
import { createBrowserRouter, Navigate, Outlet, RouterProvider, ScrollRestoration, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { Narrator } from './components/a11y/Narrator'
import { AppLayout } from './components/layout/AppLayout'
import { ToastProvider } from './components/ui/Toast'
import { AppStateProvider } from './context/AppState'
import { PrefsProvider, usePrefs } from './context/PrefsContext'
import { ThemeProvider } from './context/ThemeContext'
import { ScrollProgress, SmoothScroll } from './lib/smoothScroll'
import { Intro } from './pages/public/Intro'
import { AppErrorBoundary, RouteErrorScreen } from './pages/ErrorScreens'
import { NotFound, PublicAccessibility } from './pages/PublicPages'

const loadHome = () => import('./pages/public/Home')
const Home = lazy(loadHome)
const Kit = lazy(() => import('./pages/Kit'))
const Login = lazy(() => import('./pages/auth/Login'))
const Signup = lazy(() => import('./pages/auth/Signup'))
const Onboarding = lazy(() => import('./pages/auth/Onboarding'))
const AppHome = lazy(() => import('./pages/app/AppHome'))
const Players = lazy(() => import('./pages/app/Players'))
const PlayerProfile = lazy(() => import('./pages/app/PlayerProfile'))
const Messages = lazy(() => import('./pages/app/Messages'))
const Sessions = lazy(() => import('./pages/app/Sessions'))
const SessionDetail = lazy(() => import('./pages/app/SessionDetail'))
const CreateSession = lazy(() => import('./pages/app/CreateSession'))
const Market = lazy(() => import('./pages/app/Market'))
const ListingDetail = lazy(() => import('./pages/app/ListingDetail'))
const Sell = lazy(() => import('./pages/app/Sell'))
const Profile = lazy(() => import('./pages/app/Profile'))
const Admin = lazy(() => import('./pages/app/Admin'))
const Help = lazy(() => import('./pages/app/Help'))
const AppearanceSettings = lazy(() => import('./pages/app/Settings').then((m) => ({ default: m.AppearanceSettings })))
const AccessibilitySettings = lazy(() => import('./pages/app/Settings').then((m) => ({ default: m.AccessibilitySettings })))

const INTRO_KEY = 'synergy.introSeen'

/**
 * `/`: the loading dap on first visit, then the public Home page.
 * `/?intro=1` replays it any time (footer link, Settings, Ctrl K) and the flag is cleared afterwards.
 */
function Landing() {
  const [params, setParams] = useSearchParams()
  const forced = params.get('intro') === '1'
  const [intro, setIntro] = useState(() => {
    if (forced) return true
    try {
      return localStorage.getItem(INTRO_KEY) !== '1'
    } catch {
      return false
    }
  })
  const [run, setRun] = useState(0)
  const [showHome, setShowHome] = useState(!intro)

  // Replay when ?intro=1 is added while we're already on this page.
  useEffect(() => {
    if (forced && !intro) {
      setIntro(true)
      setRun((r) => r + 1)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [forced])

  const reveal = useCallback(() => setShowHome(true), [])
  const done = useCallback(() => {
    try {
      localStorage.setItem(INTRO_KEY, '1')
    } catch {
      /* ignore */
    }
    setIntro(false)
    setParams(
      (p) => {
        p.delete('intro')
        return p
      },
      { replace: true },
    )
  }, [setParams])
  return (
    <>
      {showHome && (
        <Suspense fallback={null}>
          <Home />
        </Suspense>
      )}
      {intro && <Intro key={run} preload={loadHome} onReveal={reveal} onDone={done} />}
    </>
  )
}

/** Things that need the router: scroll restoration and the public Ctrl Alt A shortcut. */
function Root() {
  const navigate = useNavigate()
  const { pathname } = useLocation()
  useEffect(() => {
    if (pathname.startsWith('/app')) return
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.altKey && e.code === 'KeyA') {
        e.preventDefault()
        navigate('/accessibility')
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [pathname, navigate])
  return (
    <>
      <ScrollRestoration />
      <SmoothScroll />
      <ScrollProgress />
      <Suspense fallback={null}>
        <Outlet />
      </Suspense>
    </>
  )
}

const router = createBrowserRouter([
  {
    element: <Root />,
    errorElement: <RouteErrorScreen />,
    children: [
      { path: '/', element: <Landing /> },
      { path: '/login', element: <Login /> },
      { path: '/signup', element: <Signup /> },
      { path: '/onboarding', element: <Navigate to="/onboarding/1" replace /> },
      { path: '/onboarding/:step', element: <Onboarding /> },
      { path: '/accessibility', element: <PublicAccessibility /> },
      { path: '/kit', element: <Kit /> },
      {
        path: '/app',
        element: <AppLayout />,
        errorElement: <RouteErrorScreen />,
        children: [
          { index: true, element: <AppHome /> },
          { path: 'players', element: <Players /> },
          { path: 'players/:id', element: <PlayerProfile /> },
          { path: 'messages', element: <Messages /> },
          { path: 'messages/:id', element: <Messages /> },
          { path: 'sessions', element: <Sessions /> },
          { path: 'sessions/new', element: <CreateSession /> },
          { path: 'sessions/:id', element: <SessionDetail /> },
          { path: 'market', element: <Market /> },
          { path: 'market/:id', element: <ListingDetail /> },
          { path: 'sell', element: <Sell /> },
          { path: 'profile', element: <Profile /> },
          { path: 'admin', element: <Admin /> },
          { path: 'settings', element: <AppearanceSettings /> },
          { path: 'settings/accessibility', element: <AccessibilitySettings /> },
          { path: 'help', element: <Help /> },
          { path: '*', element: <NotFound /> },
        ],
      },
      { path: '*', element: <NotFound /> },
    ],
  },
], { basename: import.meta.env.BASE_URL.replace(/\/$/, '') || '/' })

function Providers({ children }: { children: ReactNode }) {
  const { reducedMotion } = usePrefs()
  return (
    <MotionConfig reducedMotion={reducedMotion ? 'always' : 'never'}>
      <ToastProvider>
        <AppStateProvider>{children}</AppStateProvider>
      </ToastProvider>
    </MotionConfig>
  )
}

export default function App() {
  return (
    <AppErrorBoundary>
      <ThemeProvider>
        <PrefsProvider>
          <Providers>
            <RouterProvider router={router} />
            <Narrator />
          </Providers>
        </PrefsProvider>
      </ThemeProvider>
    </AppErrorBoundary>
  )
}
