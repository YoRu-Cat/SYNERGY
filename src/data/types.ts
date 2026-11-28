export type Sport = 'Football' | 'Cricket' | 'Badminton' | 'Padel' | 'Tennis' | 'Gym' | 'Running' | 'Basketball'
export type Skill = 'Beginner' | 'Intermediate' | 'Advanced'
export type ArtName = 'football' | 'cricket-ball' | 'shuttlecock' | 'racket' | 'dumbbell'

/** Every status in the app is shown as icon + word (see StatusPill). */
export type Status =
  | 'open'
  | 'almost-full'
  | 'full'
  | 'pending'
  | 'sold'
  | 'suspended'
  | 'approved'
  | 'reported'
  | 'draft'
  | 'online'
  | 'joined'

export interface Player {
  id: string
  name: string
  initials: string
  distanceKm: number
  area: string
  skill: Skill
  sports: Sport[]
  online?: boolean
  bio?: string
}

export interface Me extends Omit<Player, 'distanceKm' | 'online'> {
  email: string
  role: 'player' | 'admin'
}

export interface Session {
  id: string
  title: string
  sport: Sport
  start: string // local ISO, e.g. 2025-11-28T18:00:00
  end?: string
  place: string
  area: string
  hostId: string
  costRs: number
  capacity: number
  playerIds: string[] // who has joined (length = joined count)
  skill?: Skill
}

export type Condition = 'New' | 'Like new' | 'Good' | 'Fair'

export interface Listing {
  id: string
  title: string
  sport: Sport
  priceRs: number
  condition: Condition
  distanceKm: number
  sellerId: string
  art: ArtName
  postedAgo: string
  status?: 'open' | 'sold' | 'pending'
  description?: string
}
