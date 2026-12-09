import type {Skill} from '../sim/types.ts'

export interface PartTimeJob {
  id: string
  name: string
  emoji: string
  minAge: number
  /** Weekly hours, counted against the player's free time. */
  hours: number
  /** Hourly pay in game dollars; paid for 40 weeks a year. */
  pay: number
  smarts?: number
  skill?: [Skill, number]
}

export const partTimeJobs: PartTimeJob[] = [
  {id: 'dog-walker', name: 'Dog walker', emoji: '🐕', minAge: 11, hours: 4, pay: 9},
  {id: 'babysitter', name: 'Babysitter', emoji: '🧸', minAge: 12, hours: 5, pay: 10},
  {id: 'paper-route', name: 'Paper route', emoji: '🗞️', minAge: 12, hours: 5, pay: 8},
  {id: 'lawn-care', name: 'Lawn mowing', emoji: '🌿', minAge: 12, hours: 4, pay: 11},
  {id: 'grocery', name: 'Grocery bagger', emoji: '🛒', minAge: 14, hours: 10, pay: 11},
  {id: 'library', name: 'Library assistant', emoji: '📚', minAge: 14, hours: 6, pay: 11, smarts: 55},
  {id: 'cashier', name: 'Cashier', emoji: '🧾', minAge: 15, hours: 12, pay: 12},
  {id: 'fast-food', name: 'Fast-food crew', emoji: '🍔', minAge: 15, hours: 15, pay: 12},
  {id: 'kitchen', name: 'Kitchen helper', emoji: '🍳', minAge: 15, hours: 12, pay: 12},
  {id: 'lifeguard', name: 'Lifeguard', emoji: '🛟', minAge: 15, hours: 12, pay: 14, skill: ['athletics', 30]},
  {id: 'tutor', name: 'Tutor', emoji: '✏️', minAge: 15, hours: 6, pay: 18, smarts: 75},
  {id: 'counselor', name: 'Camp counselor', emoji: '🏕️', minAge: 16, hours: 10, pay: 13, skill: ['leadership', 20]},
  {id: 'barista', name: 'Barista', emoji: '☕', minAge: 16, hours: 14, pay: 13},
  {id: 'retail', name: 'Retail associate', emoji: '🛍️', minAge: 16, hours: 14, pay: 12},
]

export const workWeeksPerYear = 40
export const findPartTimeJob = (id: string) => partTimeJobs.find(j => j.id === id)!
