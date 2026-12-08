import type {Skill} from '../sim/types.ts'

export interface PartTimeJob {
  id: string
  name: string
  minAge: number
  /** Weekly hours, counted against the player's free time. */
  hours: number
  /** Hourly pay in game dollars; paid for 40 weeks a year. */
  pay: number
  smarts?: number
  skill?: [Skill, number]
}

export const partTimeJobs: PartTimeJob[] = [
  {id: 'dog-walker', name: 'Dog walker', minAge: 11, hours: 4, pay: 9},
  {id: 'babysitter', name: 'Babysitter', minAge: 12, hours: 5, pay: 10},
  {id: 'paper-route', name: 'Paper route', minAge: 12, hours: 5, pay: 8},
  {id: 'lawn-care', name: 'Lawn mowing', minAge: 12, hours: 4, pay: 11},
  {id: 'grocery', name: 'Grocery bagger', minAge: 14, hours: 10, pay: 11},
  {id: 'library', name: 'Library assistant', minAge: 14, hours: 6, pay: 11, smarts: 55},
  {id: 'cashier', name: 'Cashier', minAge: 15, hours: 12, pay: 12},
  {id: 'fast-food', name: 'Fast-food crew', minAge: 15, hours: 15, pay: 12},
  {id: 'kitchen', name: 'Kitchen helper', minAge: 15, hours: 12, pay: 12},
  {id: 'lifeguard', name: 'Lifeguard', minAge: 15, hours: 12, pay: 14, skill: ['athletics', 30]},
  {id: 'tutor', name: 'Tutor', minAge: 15, hours: 6, pay: 18, smarts: 75},
  {id: 'counselor', name: 'Camp counselor', minAge: 16, hours: 10, pay: 13, skill: ['leadership', 20]},
  {id: 'barista', name: 'Barista', minAge: 16, hours: 14, pay: 13},
  {id: 'retail', name: 'Retail associate', minAge: 16, hours: 14, pay: 12},
]

export const workWeeksPerYear = 40
export const findPartTimeJob = (id: string) => partTimeJobs.find(j => j.id === id)!
