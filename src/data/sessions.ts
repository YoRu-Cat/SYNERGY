import type { ArtName, Session, Sport, Status } from './types'

export const sessions: Session[] = [
  {
    id: 'friday-football',
    title: 'Friday football',
    sport: 'Football',
    start: '2025-11-28T18:00:00',
    end: '2025-11-28T20:00:00',
    place: 'Model Town ground, Block C',
    area: 'Model Town',
    hostId: 'bilal-ahmed',
    costRs: 300,
    capacity: 10,
    skill: 'Intermediate',
    playerIds: ['bilal-ahmed', 'me', 'hamza-naveed', 'usman-farooq', 'sara-butt', 'zoya-khan', 'ayesha-tariq'],
  },
  {
    id: 'badminton-doubles',
    title: 'Badminton doubles',
    sport: 'Badminton',
    start: '2025-11-29T07:30:00',
    end: '2025-11-29T09:00:00',
    place: 'Model Town Club, court 2',
    area: 'Model Town',
    hostId: 'hamza-naveed',
    costRs: 400,
    capacity: 10,
    skill: 'Intermediate',
    playerIds: ['hamza-naveed', 'me', 'sara-butt', 'bilal-ahmed', 'p-x1', 'p-x2', 'p-x3', 'p-x4'],
  },
  {
    id: 'net-practice',
    title: 'Net practice',
    sport: 'Cricket',
    start: '2025-11-30T16:00:00',
    end: '2025-11-30T18:00:00',
    place: 'FAST campus nets, Faisal Town',
    area: 'Faisal Town',
    hostId: 'usman-farooq',
    costRs: 0,
    capacity: 12,
    skill: 'Advanced',
    playerIds: ['usman-farooq', 'me', 'p-x1', 'p-x2', 'p-x3'],
  },
  {
    id: 'padel-2v2',
    title: 'Padel 2v2',
    sport: 'Padel',
    start: '2025-12-02T20:00:00',
    end: '2025-12-02T21:30:00',
    place: 'Padel Arena, DHA Phase 5',
    area: 'DHA Phase 5',
    hostId: 'sara-butt',
    costRs: 1500,
    capacity: 4,
    skill: 'Intermediate',
    playerIds: ['sara-butt', 'zoya-khan', 'p-x1', 'p-x2'],
  },
  {
    id: 'evening-doubles',
    title: 'Evening doubles',
    sport: 'Badminton',
    start: '2025-12-03T19:00:00',
    end: '2025-12-03T20:30:00',
    place: 'Johar Town courts',
    area: 'Johar Town',
    hostId: 'hamza-naveed',
    costRs: 200,
    capacity: 4,
    skill: 'Beginner',
    playerIds: ['hamza-naveed', 'p-x1'],
  },
  {
    id: 'basketball-3v3',
    title: 'Basketball 3v3',
    sport: 'Basketball',
    start: '2025-12-04T17:30:00',
    end: '2025-12-04T19:00:00',
    place: 'Garden Town community court',
    area: 'Garden Town',
    hostId: 'ayesha-tariq',
    costRs: 0,
    capacity: 6,
    playerIds: ['ayesha-tariq', 'p-x1', 'p-x2', 'p-x3'],
  },
  {
    id: 'leg-day',
    title: 'Leg day partner',
    sport: 'Gym',
    start: '2025-12-05T07:00:00',
    end: '2025-12-05T08:30:00',
    place: 'Shapes gym, DHA Phase 5',
    area: 'DHA Phase 5',
    hostId: 'zoya-khan',
    costRs: 0,
    capacity: 2,
    skill: 'Beginner',
    playerIds: ['zoya-khan'],
  },
  {
    id: 'padel-social',
    title: 'Padel social',
    sport: 'Padel',
    start: '2025-12-06T18:00:00',
    end: '2025-12-06T20:00:00',
    place: 'Padel Hub, Gulberg III',
    area: 'Gulberg III',
    hostId: 'bilal-ahmed',
    costRs: 1200,
    capacity: 8,
    playerIds: ['bilal-ahmed', 'sara-butt', 'p-x1', 'p-x2', 'p-x3', 'p-x4'],
  },
]

export const sportArt: Record<Sport, ArtName> = {
  Football: 'football',
  Cricket: 'cricket-ball',
  Badminton: 'shuttlecock',
  Padel: 'racket',
  Tennis: 'racket',
  Gym: 'dumbbell',
  Running: 'dumbbell',
  Basketball: 'football',
}

export function getSession(id: string): Session | undefined {
  return sessions.find((s) => s.id === id)
}

export function spotsLeft(s: Session): number {
  return Math.max(0, s.capacity - s.playerIds.length)
}

/** Open, Almost full (2 or fewer spots, or 80%+), or Full. */
export function sessionStatus(s: Session): Extract<Status, 'open' | 'almost-full' | 'full'> {
  const left = spotsLeft(s)
  if (left === 0) return 'full'
  if (left <= 2 || s.playerIds.length / s.capacity >= 0.8) return 'almost-full'
  return 'open'
}
