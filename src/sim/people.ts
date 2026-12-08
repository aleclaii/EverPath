import {firstNames, lastNames, occupations, traits} from '../data/people.ts'
import {pick, roll, uid} from './random.ts'
import type {Life, Person, Role} from './types.ts'

export const parentRoles: Role[] = ['Mother', 'Father', 'Parent']
export const partnerRoles: Role[] = ['Partner', 'Spouse']

export const randomName = () => pick(firstNames) + ' ' + pick(lastNames)
export const surname = (name: string) => name.trim().split(/\s+/).at(-1)!
export const initials = (name: string) => name.split(' ').map(part => part[0]).slice(0, 2).join('')

const femaleRoles: Role[] = ['Mother', 'Aunt']
const maleRoles: Role[] = ['Father', 'Uncle']

/** A new person. Their full name is never one of `taken`, such as the player's. */
export function person(role: Role, age: number, lastName?: string, taken: string[] = []): Person {
  let name = ''
  for (let tries = 0; tries < 20 && (!name || taken.includes(name)); tries++) name = pick(firstNames) + ' ' + (lastName || pick(lastNames))
  const occupation = age < 18 ? 'Student' : age >= 66 ? 'Retired' : ''
  const gender = femaleRoles.includes(role) ? 'Female' : maleRoles.includes(role) ? 'Male' : pick(['Female', 'Male'])
  return {
    id: uid(), name, role, gender, age,
    bond: roll(52, 87),
    health: roll(64, 98),
    trait: pick(traits),
    occupation: occupation || pick(occupations),
    alive: true,
    contact: true,
  }
}

/** Someone new in the player's life, never sharing a full name with the player or anyone they know. */
export const newcomer = (l: Life, role: Role, age: number, lastName?: string) =>
  person(role, age, lastName, [l.name, ...l.family.map(p => p.name)])

/** Living people the player is still in contact with. */
export const activePeople = (l: Life) => l.family.filter(p => p.alive && p.contact)
export const partnerOf = (l: Life) => l.family.find(p => p.alive && partnerRoles.includes(p.role))
export const livingChildren = (l: Life) => l.family.filter(p => p.alive && p.role === 'Child')

/** People sharing a group with the player ('class' or 'club:<id>'). */
export const inGroup = (l: Life, group: string) => l.family.filter(p => p.alive && p.groups?.includes(group))

/** The player's living parents and stepparents. */
export const parents = (l: Life) => l.family.filter(p => p.alive && [...parentRoles, 'Stepparent'].includes(p.role))

/** The closest active person with the first matching role. */
export function closestWithRole(l: Life, roles: Role[]) {
  const people = activePeople(l)
  for (const role of roles) {
    const match = people.filter(p => p.role === role).sort((a, b) => b.bond - a.bond)[0]
    if (match) return match
  }
}
