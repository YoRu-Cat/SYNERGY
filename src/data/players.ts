import type { Me, Player } from './types'

/** The demo clock. Mock dates are written around this moment so labels match the Figma copy. */
export const DEMO_NOW = new Date('2025-11-27T19:30:00')

export const me: Me = {
  id: 'me',
  name: 'Ali Raza',
  initials: 'AR',
  email: 'ali.raza@example.com',
  area: 'Model Town',
  skill: 'Intermediate',
  sports: ['Football', 'Badminton'],
  role: 'player',
  bio: 'Weekend striker, weekday shuttler. Usually free after 6 PM.',
}

export const admin: Me = {
  id: 'admin',
  name: 'Mariam Sheikh',
  initials: 'MS',
  email: 'admin@synergy.example',
  area: 'Gulberg III',
  skill: 'Intermediate',
  sports: ['Badminton'],
  role: 'admin',
}

export const players: Player[] = [
  {
    id: 'hamza-naveed',
    name: 'Hamza Naveed',
    initials: 'HN',
    distanceKm: 1.2,
    area: 'Johar Town',
    skill: 'Intermediate',
    sports: ['Football', 'Badminton'],
    online: true,
    bio: 'Plays left wing. Looking for a regular Friday game.',
  },
  {
    id: 'sara-butt',
    name: 'Sara Butt',
    initials: 'SB',
    distanceKm: 2.0,
    area: 'Model Town',
    skill: 'Intermediate',
    sports: ['Football', 'Padel'],
    bio: 'Padel most evenings, football on weekends.',
  },
  {
    id: 'usman-farooq',
    name: 'Usman Farooq',
    initials: 'UF',
    distanceKm: 0.8,
    area: 'FAST campus',
    skill: 'Advanced',
    sports: ['Football', 'Cricket'],
    online: true,
    bio: 'University team keeper. Runs net practice on Sundays.',
  },
  {
    id: 'zoya-khan',
    name: 'Zoya Khan',
    initials: 'ZK',
    distanceKm: 3.4,
    area: 'DHA Phase 5',
    skill: 'Beginner',
    sports: ['Football', 'Gym'],
    bio: 'New to football, keen to learn. Gym five days a week.',
  },
  {
    id: 'bilal-ahmed',
    name: 'Bilal Ahmed',
    initials: 'BA',
    distanceKm: 2.7,
    area: 'Gulberg III',
    skill: 'Intermediate',
    sports: ['Football'],
    online: true,
    bio: 'Hosts Friday football at Model Town every week.',
  },
  {
    id: 'ayesha-tariq',
    name: 'Ayesha Tariq',
    initials: 'AT',
    distanceKm: 4.1,
    area: 'Garden Town',
    skill: 'Intermediate',
    sports: ['Football', 'Basketball'],
    bio: 'Point guard. Organises 3v3 on Thursdays.',
  },
]

/** People who only appear inside sessions (avatar stacks, player rows). */
const extras: Array<{ id: string; name: string; initials: string }> = [
  { id: 'p-x1', name: 'Fatima Noor', initials: 'FN' },
  { id: 'p-x2', name: 'Hassan Ali', initials: 'HA' },
  { id: 'p-x3', name: 'Omar Javed', initials: 'OJ' },
  { id: 'p-x4', name: 'Rabia Aslam', initials: 'RA' },
]

export function getPlayer(id: string): Player | undefined {
  return players.find((p) => p.id === id)
}

export interface Person {
  id: string
  name: string
  initials: string
  online?: boolean
}

/** Any person by id, including the signed-in user. */
export function getPerson(id: string): Person | undefined {
  if (id === me.id) return me
  if (id === admin.id) return admin
  return getPlayer(id) ?? extras.find((p) => p.id === id)
}
