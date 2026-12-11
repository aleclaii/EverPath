import {traits} from '../data/people.ts'
import {parentTracksOf, startAgenda} from './agenda.ts'
import {childName, pickNaming, randomName, sameLine, type Parent} from './naming.ts'
import {pick, roll, uid} from './random.ts'
import {newSheet, occupationOf} from './sheet.ts'
import type {Life, Person, Role} from './types.ts'

export const parentRoles: Role[] = ['Mother', 'Father', 'Parent']
export const partnerRoles: Role[] = ['Partner', 'Spouse']

export const initials = (name: string) => name.split(' ').map(part => part[0]).slice(0, 2).join('')

const femaleRoles: Role[] = ['Mother', 'Aunt']
const maleRoles: Role[] = ['Father', 'Uncle']

/**
 * A new person named by the `naming` region: a child of `parents`, a relative on `line`'s side
 * (sharing their family name), or a stranger. Their full name is never one of `taken`.
 */
export function person(role: Role, age: number, naming: string, opts: {parents?: Parent[]; line?: Parent; taken?: string[]; parentTracks?: string[]} = {}): Person {
  const gender = femaleRoles.includes(role) ? 'Female' : maleRoles.includes(role) ? 'Male' : pick(['Female', 'Male'])
  const taken = opts.taken ?? []
  const make = () => opts.parents ? childName(naming, gender, opts.parents) : opts.line ? sameLine(naming, gender, opts.line) : randomName(naming, gender)
  let named = make()
  for (let tries = 0; tries < 20 && taken.includes(named.name); tries++) named = make()
  const p: Person = {
    id: uid(), name: named.name, naming, familyName: named.familyName, role, gender, age,
    bond: roll(52, 87),
    trait: pick(traits),
    occupation: '',
    alive: true,
    contact: true,
    ...newSheet(role, age, gender),
  }
  p.occupation = occupationOf(p)
  startAgenda(p, opts.parentTracks)
  return p
}

/** Names already in use around the player. */
export const takenNames = (l: Life) => [l.name, ...l.family.map(p => p.name)]

/** Someone new in the player's life, named where they live now (sometimes from elsewhere), never sharing a full name with anyone they know. */
export const newcomer = (l: Life, role: Role, age: number, alsoTaken: string[] = []) => person(role, age, pickNaming(l), {taken: [...takenNames(l), ...alsoTaken]})

/** A blood relative of the player born later (a sibling, a child), named by the player's birth region. */
export const kin = (l: Life, role: Role, age: number, parents: Parent[]) => person(role, age, l.naming, {parents, taken: takenNames(l), parentTracks: parentTracksOf(l, parents)})

/** The player as a parent, for naming their children. */
export const asParent = (l: Life): Parent => ({name: l.name, familyName: l.familyName, gender: l.gender, naming: l.naming})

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
