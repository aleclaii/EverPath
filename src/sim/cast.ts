import {givenOf} from './naming.ts'
import {activePeople, parents} from './people.ts'
import type {Choice, Life, Person, Story} from './types.ts'

/**
 * Who a story can be about, by name. Each picks one person from the life as it is now, the same
 * way every time, so a pending story keeps its person until the player decides. A story with
 * `about` only happens when its person exists, and its {name} and {first} name them.
 * Memories (Person.memories) record what happened between the player and someone:
 * 'covered' (covered for you at work), 'credit' (you took credit for their work), 'rival'
 * (competed with you at work), 'coworker' (a former coworker), 'ally' and 'mended' (set by stories).
 */
const closest = (people: Person[]) => [...people].sort((a, b) => b.bond - a.bond || a.id.localeCompare(b.id))[0]
const coolest = (people: Person[]) => [...people].sort((a, b) => a.bond - b.bond || a.id.localeCompare(b.id))[0]
const remembers = (p: Person, memory: string) => !!p.memories?.includes(memory)
const atWork = (l: Life, p: Person) => !!l.job && !!p.groups?.includes('work')

export const cast: Record<string, (l: Life, people: Person[]) => Person | undefined> = {
  rival: (l, people) => coolest(people.filter(p => atWork(l, p) && p.role === 'Colleague' && (remembers(p, 'rival') || p.bond < 30))),
  ally: (_, people) => closest(people.filter(p => remembers(p, 'ally'))),
  covered: (_, people) => closest(people.filter(p => remembers(p, 'covered'))),
  wronged: (_, people) => coolest(people.filter(p => remembers(p, 'credit') && !remembers(p, 'mended'))),
  bossCold: (l, people) => people.find(p => atWork(l, p) && p.role === 'Boss' && p.bond < 35),
  bossFan: (l, people) => people.find(p => atWork(l, p) && p.role === 'Boss' && p.bond >= 80),
  formerCoworker: (_, people) => closest(people.filter(p => p.role === 'Friend' && remembers(p, 'coworker'))),
  closeFriend: (_, people) => closest(people.filter(p => p.role === 'Friend' && p.bond >= 80)),
  fadingFriend: (_, people) => coolest(people.filter(p => p.role === 'Friend' && p.bond < 35)),
  ex: (_, people) => closest(people.filter(p => p.role === 'Former partner')),
  strainedPartner: (_, people) => people.find(p => ['Partner', 'Spouse'].includes(p.role) && p.bond < 45),
  devotedSpouse: (_, people) => people.find(p => p.role === 'Spouse' && p.bond >= 85),
  agingParent: l => [...parents(l)].filter(p => p.contact && p.age >= 72).sort((a, b) => b.age - a.age || a.id.localeCompare(b.id))[0],
  grownChild: (_, people) => closest(people.filter(p => p.role === 'Child' && p.age >= 18)),
  distantChild: (_, people) => coolest(people.filter(p => p.role === 'Child' && p.age >= 16 && p.bond < 40)),
  grandchild: (_, people) => closest(people.filter(p => p.role === 'Grandchild')),
  sibling: (_, people) => closest(people.filter(p => ['Sibling', 'Half-sibling', 'Stepsibling'].includes(p.role))),
  // A sibling old enough to be called up to a war, and one who was (sibling_called_up leaves the memory).
  adultSibling: (_, people) => closest(people.filter(p => ['Sibling', 'Half-sibling', 'Stepsibling'].includes(p.role) && p.age >= 18 && p.age <= 45)),
  servingSibling: (_, people) => closest(people.filter(p => ['Sibling', 'Half-sibling', 'Stepsibling'].includes(p.role) && remembers(p, 'serving'))),
}

/** The person a story is about, if it names one. */
export const castMember = (l: Life, s: Pick<Story, 'about'>) => s.about ? cast[s.about]?.(l, activePeople(l)) : undefined

/** Fill {name} and {first} with the person a story is about ("someone" if they are gone). */
function fill(text: string, p: Person | undefined) {
  return text.replace(/\{name\}/g, p?.name ?? 'someone').replace(/\{first\}/g, p ? givenOf(p) : 'someone')
}

/** The story as the player reads it, with its person named. */
export function tell(l: Life, s: Story): Story {
  if (!s.about) return s
  const p = castMember(l, s)
  const choice = (c: Choice): Choice => ({...c, text: fill(c.text, p), outcome: fill(c.outcome, p)})
  return {...s, title: fill(s.title, p), description: fill(s.description, p), choices: s.choices.map(choice)}
}

/** Add a memory to a person, once. */
export function remember(p: Person, memory: string) {
  p.memories ??= []
  if (!p.memories.includes(memory)) p.memories.push(memory)
}

/** Remove a memory from a person. */
export function forget(p: Person, memory: string) {
  if (p.memories) p.memories = p.memories.filter(m => m !== memory)
}
