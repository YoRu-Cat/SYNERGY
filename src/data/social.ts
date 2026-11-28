/** Messages, notifications and admin records. */

export type MessageStatus = 'sending' | 'sent' | 'read' | 'failed'

export interface Message {
  id: string
  from: string // 'me' or a player id
  text: string
  time: string // display time, e.g. "6:42 PM"
  status?: MessageStatus // only for my messages
  /** A voice note: duration in seconds; `text` holds the transcript (shown when Captions is on). */
  voice?: number
}

export interface Conversation {
  id: string
  withId: string
  about?: { label: string; to: string }
  unread: number
  messages: Message[]
}

export const conversations: Conversation[] = [
  {
    id: 'c-hamza',
    withId: 'hamza-naveed',
    about: { label: 'Friday football', to: '/app/sessions/friday-football' },
    unread: 2,
    messages: [
      { id: 'm1', from: 'hamza-naveed', text: 'Salam Ali! You playing Friday at Model Town?', time: '6:31 PM' },
      { id: 'm2', from: 'me', text: "Yes, I'm in. 6 PM sharp?", time: '6:34 PM', status: 'read' },
      { id: 'm3', from: 'hamza-naveed', text: 'Bilal says bring a white and a dark shirt.', time: '6:36 PM' },
      {
        id: 'm4',
        from: 'hamza-naveed',
        text: "Also can you pick me up from Johar Town? I'll pay for petrol.",
        time: '6:41 PM',
        voice: 7,
      },
    ],
  },
  {
    id: 'c-sara',
    withId: 'sara-butt',
    about: { label: 'Yonex Astrox 88D racket', to: '/app/market/yonex-astrox-88d' },
    unread: 0,
    messages: [
      { id: 'm1', from: 'me', text: 'Hi Sara, is the Astrox still available?', time: 'Yesterday', status: 'read' },
      { id: 'm2', from: 'sara-butt', text: 'Yes! Restrung last month. You can try it at Model Town Club.', time: 'Yesterday' },
      { id: 'm3', from: 'me', text: 'Would you take Rs 6,000?', time: 'Yesterday', status: 'failed' },
    ],
  },
  {
    id: 'c-usman',
    withId: 'usman-farooq',
    about: { label: 'Net practice', to: '/app/sessions/net-practice' },
    unread: 0,
    messages: [
      { id: 'm1', from: 'usman-farooq', text: 'Nets are booked for Sunday 4 PM. Bring your own pads.', time: 'Mon' },
      { id: 'm2', from: 'me', text: 'Done, see you there.', time: 'Mon', status: 'read' },
    ],
  },
  {
    id: 'c-bilal',
    withId: 'bilal-ahmed',
    unread: 0,
    messages: [
      { id: 'm1', from: 'bilal-ahmed', text: 'Thanks for joining Friday football 👍', time: 'Sun' },
      { id: 'm2', from: 'me', text: 'Thanks for hosting!', time: 'Sun', status: 'sent' },
    ],
  },
]

export interface Notification {
  id: string
  kind: 'invite' | 'reply' | 'session' | 'market'
  fromId?: string
  title: string
  detail: string
  time: string
  to?: string
  sessionId?: string
  unread: boolean
  response?: 'accepted' | 'declined'
}

export const notifications: Notification[] = [
  {
    id: 'n1',
    kind: 'invite',
    fromId: 'bilal-ahmed',
    title: 'Bilal Ahmed invited you to Padel social',
    detail: 'Sat 6 Dec · 6 PM · Gulberg III',
    time: '10 min ago',
    sessionId: 'padel-social',
    unread: true,
  },
  {
    id: 'n2',
    kind: 'invite',
    fromId: 'hamza-naveed',
    title: 'Hamza Naveed invited you to Evening doubles',
    detail: 'Wed 3 Dec · 7 PM · Johar Town courts',
    time: '1 h ago',
    sessionId: 'evening-doubles',
    unread: true,
  },
  {
    id: 'n3',
    kind: 'session',
    title: 'Badminton doubles is almost full',
    detail: '2 spots left · Sat 29 Nov, 7:30 AM',
    time: '3 h ago',
    to: '/app/sessions/badminton-doubles',
    unread: true,
  },
  {
    id: 'n4',
    kind: 'reply',
    fromId: 'sara-butt',
    title: 'Sara Butt replied about Yonex Astrox 88D',
    detail: '"Yes! Restrung last month…"',
    time: 'Yesterday',
    to: '/app/messages/c-sara',
    unread: false,
  },
]

export type UserStatus = 'active' | 'suspended' | 'reported' | 'pending'

export interface AdminUser {
  id: string
  name: string
  initials: string
  email: string
  area: string
  joined: string
  status: UserStatus
  reports: number
}

export const adminUsers: AdminUser[] = [
  { id: 'hamza-naveed', name: 'Hamza Naveed', initials: 'HN', email: 'hamza.n@example.com', area: 'Johar Town', joined: 'Sep 2025', status: 'active', reports: 0 },
  { id: 'sara-butt', name: 'Sara Butt', initials: 'SB', email: 'sara.butt@example.com', area: 'Model Town', joined: 'Aug 2025', status: 'active', reports: 0 },
  { id: 'usman-farooq', name: 'Usman Farooq', initials: 'UF', email: 'usman.f@example.com', area: 'Faisal Town', joined: 'Jul 2025', status: 'active', reports: 0 },
  { id: 'zoya-khan', name: 'Zoya Khan', initials: 'ZK', email: 'zoya.k@example.com', area: 'DHA Phase 5', joined: 'Oct 2025', status: 'active', reports: 0 },
  { id: 'bilal-ahmed', name: 'Bilal Ahmed', initials: 'BA', email: 'bilal.a@example.com', area: 'Gulberg III', joined: 'Jun 2025', status: 'active', reports: 0 },
  { id: 'ayesha-tariq', name: 'Ayesha Tariq', initials: 'AT', email: 'ayesha.t@example.com', area: 'Garden Town', joined: 'Sep 2025', status: 'active', reports: 0 },
  { id: 'kamran-shah', name: 'Kamran Shah', initials: 'KS', email: 'k.shah@example.com', area: 'Iqbal Town', joined: 'Nov 2025', status: 'reported', reports: 3 },
  { id: 'danish-mir', name: 'Danish Mir', initials: 'DM', email: 'danish.mir@example.com', area: 'Township', joined: 'Nov 2025', status: 'suspended', reports: 5 },
  { id: 'noor-fatima', name: 'Noor Fatima', initials: 'NF', email: 'noor.f@example.com', area: 'Cantt', joined: 'Nov 2025', status: 'pending', reports: 0 },
]

export interface QueueItem {
  id: string
  title: string
  sellerName: string
  priceRs: number
  art: 'football' | 'cricket-ball' | 'shuttlecock' | 'racket' | 'dumbbell'
  reason: string
  kind: 'new' | 'reported'
  submitted: string
}

export const listingQueue: QueueItem[] = [
  { id: 'q1', title: 'Kookaburra cricket ball (used)', sellerName: 'Kamran Shah', priceRs: 900, art: 'cricket-ball', reason: 'Reported 3× · "Photo is not the real item"', kind: 'reported', submitted: '2 h ago' },
  { id: 'q2', title: 'Wilson tennis racket', sellerName: 'Noor Fatima', priceRs: 8500, art: 'racket', reason: 'New listing · first-time seller', kind: 'new', submitted: '4 h ago' },
  { id: 'q3', title: 'Adjustable dumbbell set', sellerName: 'Zoya Khan', priceRs: 18000, art: 'dumbbell', reason: 'New listing · price above similar items', kind: 'new', submitted: 'Yesterday' },
  { id: 'q4', title: 'Football boots size 9', sellerName: 'Danish Mir', priceRs: 2500, art: 'football', reason: 'Reported 2× · "Asked for payment outside app"', kind: 'reported', submitted: 'Yesterday' },
]
