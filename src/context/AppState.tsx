import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { listings as seedListings } from '../data/listings'
import { admin, me } from '../data/players'
import { sessions as seedSessions } from '../data/sessions'
import {
  adminUsers as seedUsers,
  conversations as seedConvos,
  listingQueue as seedQueue,
  notifications as seedNotifs,
  type AdminUser,
  type Conversation,
  type Notification,
  type QueueItem,
  type UserStatus,
} from '../data/social'
import type { Listing, Me, Session, Skill, Sport } from '../data/types'

/** All app data lives here, in memory, on top of the mock data. Only sign-in is persisted. */

export interface Purchase {
  listingId: string
  delivery: 'pickup' | 'seller'
  address?: string
  cancelUntil: string
}

export interface OnboardingAnswers {
  sports: Sport[]
  skill: Skill
  area: string
  availability: string[]
}

interface AppStateValue {
  user: Me | null
  signIn: (email: string, keep: boolean) => void
  signOut: () => void
  isAdmin: boolean

  profile: Me
  updateProfile: (p: Partial<Me>) => void
  onboarding: OnboardingAnswers | null
  saveOnboarding: (a: OnboardingAnswers) => void
  coachPending: boolean
  finishCoach: () => void

  sessions: Session[]
  isJoined: (id: string) => boolean
  join: (id: string) => void
  leave: (id: string) => void
  waitlist: Record<string, number>
  joinWaitlist: (id: string) => number
  leaveWaitlist: (id: string) => void
  createSession: (s: Omit<Session, 'id' | 'playerIds' | 'hostId'>) => Session

  listings: Listing[]
  addListing: (l: Omit<Listing, 'id' | 'sellerId' | 'postedAgo' | 'status'>) => Listing
  purchases: Record<string, Purchase>
  buy: (p: Purchase) => void
  cancelPurchase: (listingId: string) => void

  conversations: Conversation[]
  sendMessage: (convId: string, text: string) => void
  retryMessage: (convId: string, msgId: string) => void
  markRead: (convId: string) => void
  startConversation: (withId: string, about?: Conversation['about']) => string

  notifications: Notification[]
  respondInvite: (id: string, r: 'accepted' | 'declined') => void
  markAllRead: () => void

  users: AdminUser[]
  setUserStatus: (ids: string[], s: UserStatus) => void
  deleteUser: (id: string) => void
  queue: QueueItem[]
  resolveQueue: (id: string) => void
  restoreQueue: (item: QueueItem, index: number) => void

  /** Real network state, or the "Simulate offline" demo toggle. */
  online: boolean
  simulateOffline: boolean
  setSimulateOffline: (v: boolean) => void
}

const AUTH_KEY = 'synergy.auth'
const COACH_KEY = 'synergy.coachDone'
const Ctx = createContext<AppStateValue | null>(null)

function readAuth(): { email: string; role: 'player' | 'admin' } | null {
  try {
    const raw = localStorage.getItem(AUTH_KEY) ?? sessionStorage.getItem(AUTH_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

function nowTime() {
  const d = new Date()
  const h = d.getHours() % 12 || 12
  return `${h}:${String(d.getMinutes()).padStart(2, '0')} ${d.getHours() < 12 ? 'AM' : 'PM'}`
}

export function useOnline(): boolean {
  const [online, setOnline] = useState(() => navigator.onLine)
  useEffect(() => {
    const up = () => setOnline(true)
    const down = () => setOnline(false)
    window.addEventListener('online', up)
    window.addEventListener('offline', down)
    return () => {
      window.removeEventListener('online', up)
      window.removeEventListener('offline', down)
    }
  }, [])
  return online
}

export function AppStateProvider({ children }: { children: ReactNode }) {
  const realOnline = useOnline()
  const [simulateOffline, setSimulateOffline] = useState(() => new URLSearchParams(location.search).has('offline'))
  const online = realOnline && !simulateOffline
  const onlineRef = useRef(online)
  useEffect(() => {
    onlineRef.current = online
  }, [online])
  const [auth, setAuth] = useState(readAuth)
  const [profile, setProfile] = useState<Me>(me)
  const [onboarding, setOnboarding] = useState<OnboardingAnswers | null>(null)
  const [coachPending, setCoachPending] = useState(false)
  const [sessions, setSessions] = useState<Session[]>(seedSessions)
  const [waitlist, setWaitlist] = useState<Record<string, number>>({})
  const [listings, setListings] = useState<Listing[]>(seedListings)
  const [purchases, setPurchases] = useState<Record<string, Purchase>>({})
  const [conversations, setConversations] = useState<Conversation[]>(seedConvos)
  const [notifications, setNotifications] = useState<Notification[]>(seedNotifs)
  const [users, setUsers] = useState<AdminUser[]>(seedUsers)
  const [queue, setQueue] = useState<QueueItem[]>(seedQueue)

  const isAdmin = auth?.role === 'admin'
  const user: Me | null = auth ? (isAdmin ? { ...admin, email: auth.email } : profile) : null

  const signIn = useCallback((email: string, keep: boolean) => {
    const role: 'player' | 'admin' = email.trim().toLowerCase().startsWith('admin') ? 'admin' : 'player'
    const value = { email, role }
    try {
      ;(keep ? localStorage : sessionStorage).setItem(AUTH_KEY, JSON.stringify(value))
    } catch {
      /* ignore */
    }
    setAuth(value)
  }, [])

  const signOut = useCallback(() => {
    try {
      localStorage.removeItem(AUTH_KEY)
      sessionStorage.removeItem(AUTH_KEY)
    } catch {
      /* ignore */
    }
    setAuth(null)
  }, [])

  const updateProfile = useCallback((p: Partial<Me>) => setProfile((x) => ({ ...x, ...p })), [])

  const saveOnboarding = useCallback((a: OnboardingAnswers) => {
    setOnboarding(a)
    setProfile((x) => ({ ...x, sports: a.sports.length ? a.sports : x.sports, skill: a.skill, area: a.area || x.area }))
    let done = false
    try {
      done = localStorage.getItem(COACH_KEY) === '1'
    } catch {
      /* ignore */
    }
    if (!done) setCoachPending(true)
  }, [])

  const finishCoach = useCallback(() => {
    setCoachPending(false)
    try {
      localStorage.setItem(COACH_KEY, '1')
    } catch {
      /* ignore */
    }
  }, [])

  const isJoined = useCallback((id: string) => !!sessions.find((s) => s.id === id)?.playerIds.includes('me'), [sessions])

  const join = useCallback((id: string) => {
    setSessions((xs) =>
      xs.map((s) => (s.id === id && !s.playerIds.includes('me') && s.playerIds.length < s.capacity ? { ...s, playerIds: [...s.playerIds, 'me'] } : s)),
    )
  }, [])
  const leave = useCallback((id: string) => {
    setSessions((xs) => xs.map((s) => (s.id === id ? { ...s, playerIds: s.playerIds.filter((p) => p !== 'me') } : s)))
  }, [])

  const joinWaitlist = useCallback((id: string) => {
    // Two people are already ahead on every full session in the demo.
    const pos = 3
    setWaitlist((w) => ({ ...w, [id]: pos }))
    return pos
  }, [])
  const leaveWaitlist = useCallback((id: string) => {
    setWaitlist((w) => {
      const next = { ...w }
      delete next[id]
      return next
    })
  }, [])

  const createSession = useCallback((s: Omit<Session, 'id' | 'playerIds' | 'hostId'>) => {
    const created: Session = { ...s, id: `new-${Date.now()}`, hostId: 'me', playerIds: ['me'] }
    setSessions((xs) => [created, ...xs])
    return created
  }, [])

  const addListing = useCallback((l: Omit<Listing, 'id' | 'sellerId' | 'postedAgo' | 'status'>) => {
    const created: Listing = { ...l, id: `new-${Date.now()}`, sellerId: 'me', postedAgo: 'Just now', status: 'pending' }
    setListings((xs) => [created, ...xs])
    return created
  }, [])

  const buy = useCallback((p: Purchase) => setPurchases((x) => ({ ...x, [p.listingId]: p })), [])
  const cancelPurchase = useCallback((id: string) => {
    setPurchases((x) => {
      const next = { ...x }
      delete next[id]
      return next
    })
  }, [])

  const deliver = useCallback((convId: string, msgId: string, ok: boolean) => {
    window.setTimeout(() => {
      setConversations((cs) =>
        cs.map((c) =>
          c.id === convId
            ? { ...c, messages: c.messages.map((m) => (m.id === msgId ? { ...m, status: ok ? 'sent' : 'failed' } : m)) }
            : c,
        ),
      )
      if (ok) {
        window.setTimeout(() => {
          setConversations((cs) =>
            cs.map((c) =>
              c.id === convId
                ? { ...c, messages: c.messages.map((m) => (m.id === msgId && m.status === 'sent' ? { ...m, status: 'read' } : m)) }
                : c,
            ),
          )
        }, 2200)
      }
    }, 700)
  }, [])

  const sendMessage = useCallback(
    (convId: string, text: string) => {
      const id = `m-${Date.now()}`
      setConversations((cs) =>
        cs.map((c) => (c.id === convId ? { ...c, messages: [...c.messages, { id, from: 'me', text, time: nowTime(), status: 'sending' }] } : c)),
      )
      deliver(convId, id, onlineRef.current)
    },
    [deliver],
  )

  const retryMessage = useCallback(
    (convId: string, msgId: string) => {
      setConversations((cs) =>
        cs.map((c) => (c.id === convId ? { ...c, messages: c.messages.map((m) => (m.id === msgId ? { ...m, status: 'sending' } : m)) } : c)),
      )
      deliver(convId, msgId, onlineRef.current)
    },
    [deliver],
  )

  const markRead = useCallback((convId: string) => {
    setConversations((cs) => cs.map((c) => (c.id === convId && c.unread ? { ...c, unread: 0 } : c)))
  }, [])

  const startConversation = useCallback(
    (withId: string, about?: Conversation['about']) => {
      const existing = conversations.find((c) => c.withId === withId)
      if (existing) {
        if (about) setConversations((cs) => cs.map((c) => (c.id === existing.id ? { ...c, about } : c)))
        return existing.id
      }
      const id = `c-${withId}`
      setConversations((cs) => [{ id, withId, about, unread: 0, messages: [] }, ...cs])
      return id
    },
    [conversations],
  )

  const respondInvite = useCallback(
    (id: string, r: 'accepted' | 'declined') => {
      setNotifications((ns) => ns.map((n) => (n.id === id ? { ...n, response: r, unread: false } : n)))
      const n = notifications.find((x) => x.id === id)
      if (r === 'accepted' && n?.sessionId) join(n.sessionId)
    },
    [notifications, join],
  )
  const markAllRead = useCallback(() => setNotifications((ns) => ns.map((n) => ({ ...n, unread: false }))), [])

  const setUserStatus = useCallback((ids: string[], s: UserStatus) => {
    setUsers((us) => us.map((u) => (ids.includes(u.id) ? { ...u, status: s } : u)))
  }, [])
  const deleteUser = useCallback((id: string) => setUsers((us) => us.filter((u) => u.id !== id)), [])
  const resolveQueue = useCallback((id: string) => setQueue((q) => q.filter((x) => x.id !== id)), [])
  const restoreQueue = useCallback((item: QueueItem, index: number) => {
    setQueue((q) => {
      const next = [...q]
      next.splice(index, 0, item)
      return next
    })
  }, [])

  const value: AppStateValue = useMemo(
    () => ({
      user,
      signIn,
      signOut,
      isAdmin,
      profile,
      updateProfile,
      onboarding,
      saveOnboarding,
      coachPending,
      finishCoach,
      sessions,
      isJoined,
      join,
      leave,
      waitlist,
      joinWaitlist,
      leaveWaitlist,
      createSession,
      listings,
      addListing,
      purchases,
      buy,
      cancelPurchase,
      conversations,
      sendMessage,
      retryMessage,
      markRead,
      startConversation,
      notifications,
      respondInvite,
      markAllRead,
      users,
      setUserStatus,
      deleteUser,
      queue,
      resolveQueue,
      restoreQueue,
      online,
      simulateOffline,
      setSimulateOffline,
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [auth, profile, onboarding, coachPending, sessions, waitlist, listings, purchases, conversations, notifications, users, queue, online, simulateOffline],
  )

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useApp(): AppStateValue {
  const v = useContext(Ctx)
  if (!v) throw new Error('useApp must be used inside AppStateProvider')
  return v
}
