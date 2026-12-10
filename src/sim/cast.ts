import {findAim} from '../data/agendas/index.ts'
import {agendaStage, aimOf, giveClue, nudge} from './agenda.ts'
import {owed} from './loans.ts'
import {givenOf} from './naming.ts'
import {activePeople, parents, partnerRoles} from './people.ts'
import {clamp} from './random.ts'
import {pronouns} from './sheet.ts'
import type {Choice, Life, Person, PersonChange, Role, Story} from './types.ts'

/**
 * Who a story can be about, by name. Each picks one person from the life as it is now, the same
 * way every time, so a pending story keeps its person until the player decides. A story with
 * `about` only happens when its person exists, and its {name} and {first} name them.
 * Memories (Person.memories) record what happened between the player and someone:
 * 'covered' (covered for you at work), 'credit' (you took credit for their work), 'rival'
 * (competed with you at work), 'coworker' (a former coworker), 'ally' and 'mended' (set by stories),
 * 'helped' and 'hindered' (their dream), 'madeIt' (reached it after you helped), 'fought',
 * 'owes:<amount>' (a loan) and 'askedToMove' (a partner who asked the player to move away with them).
 * The person types from brokeFriend on read the person's sheet; they are who comes to the player
 * in a moment of their own (sim/moments.ts).
 */
const closest = (people: Person[]) => [...people].sort((a, b) => b.bond - a.bond || a.id.localeCompare(b.id))[0]
const coolest = (people: Person[]) => [...people].sort((a, b) => a.bond - b.bond || a.id.localeCompare(b.id))[0]
const remembers = (p: Person, memory: string) => !!p.memories?.includes(memory)
const atWork = (l: Life, p: Person) => !!l.job && !!p.groups?.includes('work')
const siblingRoles: Role[] = ['Sibling', 'Half-sibling', 'Stepsibling']
/** A milestone on their timeline this year (at their current age) that starts with `text`. */
const milestoneNow = (p: Person, text: string) => p.timeline.some(e => e.milestone && e.age === p.age && e.text.startsWith(text))
/** Married this year: the yearly people step writes "Married <partner>". The player's own partner isn't news. */
export const newlyMarried = (p: Person) => !partnerRoles.includes(p.role) && p.role !== 'Former partner' && milestoneNow(p, 'Married ')
const aimsOf = (p: Person) => [aimOf(p), p.agenda?.second ? findAim(p.agenda.second) : undefined]
const stageTracks = ['Entertainment', 'Music']
/** Their dream is the stage: fame, or a career in entertainment or music. */
function onStage(p: Person) {
  const aim = aimOf(p)
  return !!aim && (aim.id === 'fame' || !!aim.steer.tracks?.some(t => stageTracks.includes(t)))
}
const mostStressed = (people: Person[]) => [...people].sort((a, b) => b.stats.stress - a.stats.stress || a.id.localeCompare(b.id))[0]
const elderRoles: Role[] = ['Mother', 'Father', 'Parent', 'Stepparent', 'Grandparent', 'Great-grandparent', 'Aunt', 'Uncle']
const knownRoles: Role[] = [...elderRoles, 'Cousin', ...siblingRoles, 'Child', 'Grandchild', 'Niece or nephew', 'Friend']
/** Someone the player knows well: family or a friend (not school or work, and not a partner, who has stories of their own), with a bond of 50 or more. */
const knownWell = (p: Person) => knownRoles.includes(p.role) && p.bond >= 50
const distantRoles: Role[] = ['Friend', 'Cousin', 'Aunt', 'Uncle', 'Niece or nephew']
/** One of them, taking turns by the player's age, so the same person isn't the one who comes every time. */
function inTurn(l: Life, people: Person[]) {
  if (!people.length) return undefined
  return [...people].sort((a, b) => a.id.localeCompare(b.id))[l.age % people.length]
}

/** Where someone with a place aim longs to live: the country they named, or else another country or the countryside. */
export function placeOf(p: Person) {
  if (p.agenda?.place) return p.agenda.place
  const aims = aimsOf(p)
  // A place aim that doesn't look abroad is a quieter life out of the city.
  return !aims.some(a => a?.steer.abroad) && aims.some(a => a?.family === 'place') ? 'the countryside' : 'another country'
}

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
  sibling: (_, people) => closest(people.filter(p => siblingRoles.includes(p.role))),
  // A sibling old enough to be called up to a war, and one who was (sibling_called_up leaves the memory).
  adultSibling: (_, people) => closest(people.filter(p => siblingRoles.includes(p.role) && p.age >= 18 && p.age <= 45)),
  servingSibling: (_, people) => closest(people.filter(p => siblingRoles.includes(p.role) && remembers(p, 'serving'))),
  // A grown friend, sibling or cousin who is broke or struggling (wealth 0 or 1) and doesn't already owe the player.
  brokeFriend: (_, people) => closest(people.filter(p => ['Friend', 'Cousin', ...siblingRoles].includes(p.role) && p.age >= 18 && p.wealth <= 1 && !owed(p))),
  newlywed: (_, people) => closest(people.filter(newlyMarried)),
  siblingWed: (_, people) => closest(people.filter(p => siblingRoles.includes(p.role) && newlyMarried(p))),
  newParent: (_, people) => closest(people.filter(p => !partnerRoles.includes(p.role) && milestoneNow(p, 'Welcomed a baby'))),
  // A grown-up whose dream has stalled: little drive left, or a deadline that passed this year (confirmed or not).
  stalledDreamer: (l, people) => closest(people.filter(p => p.age >= 18 && !!p.agenda && agendaStage(p, l) < 3
    && (p.agenda.drive <= 30 || p.timeline.some(e => e.age === p.age && e.emoji === '⌛')))),
  madeIt: (_, people) => closest(people.filter(p => remembers(p, 'madeIt'))),
  helpedOne: (_, people) => closest(people.filter(p => remembers(p, 'helped') && !remembers(p, 'madeIt'))),
  foughtOne: (_, people) => closest(people.filter(p => remembers(p, 'fought') && !remembers(p, 'mended'))),
  // A partner or spouse who longs to live somewhere else (a place aim, or a second wish for one), which means asking the player
  // to come. Once asked, they don't ask again.
  restlessPartner: (_, people) => people.find(p => partnerRoles.includes(p.role) && aimsOf(p).some(a => a?.family === 'place') && !remembers(p, 'askedToMove')),
  // A friend, sibling or cousin of 14 or more whose dream is the stage and who hasn't made it yet.
  performer: (l, people) => closest(people.filter(p => ['Friend', 'Cousin', ...siblingRoles].includes(p.role) && p.age >= 14 && onStage(p) && agendaStage(p, l) < 3)),
  // A coworker on the player's team who is stretched thin: stress 36 or more (about the top seventh of coworkers), or a new baby this year.
  swampedCoworker: (l, people) => mostStressed(people.filter(p => atWork(l, p) && p.role === 'Colleague' && (p.stats.stress >= 36 || milestoneNow(p, 'Welcomed a baby')))),
  // Anyone the player knows well, taking turns by year: closeOne from age 8, closeAdult once grown up, and closeElder a
  // parent, grandparent, aunt or uncle. Most lives have someone, so their stories keep people coming all life long.
  closeOne: (l, people) => inTurn(l, people.filter(p => knownWell(p) && p.age >= 8)),
  closeAdult: (l, people) => inTurn(l, people.filter(p => knownWell(p) && p.age >= 18)),
  closeElder: (l, people) => inTurn(l, people.filter(p => knownWell(p) && elderRoles.includes(p.role))),
  // Grown family or a friend the player has drifted from (bond under 50), taking turns by year: someone who still gets in touch.
  driftedOne: (l, people) => inTurn(l, people.filter(p => knownRoles.includes(p.role) && p.bond < 50 && p.age >= 18)),
  // Narrower turns, for stories that only read true for some: youngOne is a sibling, cousin, friend, child, grandchild,
  // niece or nephew from 8 to 25 (someone with tests to study for); activeAdult is anyone the player knows well from 18
  // to 70; distantOne is a friend, cousin, aunt, uncle, niece or nephew from 18 to 70 the player has drifted from, close
  // enough to ask a favor but not one of the player's own household.
  youngOne: (l, people) => inTurn(l, people.filter(p => knownWell(p) && !elderRoles.includes(p.role) && p.age >= 8 && p.age <= 25)),
  activeAdult: (l, people) => inTurn(l, people.filter(p => knownWell(p) && p.age >= 18 && p.age <= 70)),
  distantOne: (l, people) => inTurn(l, people.filter(p => distantRoles.includes(p.role) && p.bond < 50 && p.age >= 18 && p.age <= 70)),
}

/**
 * The person a story is about, if it names one. While a moment waits (sim/moments.ts), it stays
 * about the person it was drawn for, even if the cast would now pick someone else.
 */
export function castMember(l: Life, s: Pick<Story, 'about'>) {
  if (!s.about) return undefined
  const people = activePeople(l)
  if (l.pending && l.momentPerson) return people.find(p => p.id === l.momentPerson)
  return cast[s.about]?.(l, people)
}

/**
 * Fill a story's slots with the person it is about ("someone" if they are gone): {name}, {first},
 * {their} and {them} (pronouns(p)), and {place}, where they long to live. There is no {they}: the
 * verb after it would change with the person.
 */
function fill(text: string, p: Person | undefined) {
  const pro = p ? pronouns(p) : {their: 'their', them: 'them'}
  return text.replace(/\{name\}/g, p?.name ?? 'someone').replace(/\{first\}/g, p ? givenOf(p) : 'someone')
    .replace(/\{their\}/g, pro.their).replace(/\{them\}/g, pro.them).replace(/\{place\}/g, p ? placeOf(p) : 'another country')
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

/** A story choice's changes to the person it is about (Choice.person). Returns the clue they let slip, if any. */
export function changePerson(l: Life, p: Person, change: PersonChange): string | null {
  if (change.drive) nudge(p, change.drive)
  if (change.wealth) p.wealth = clamp(p.wealth + change.wealth, 0, 5)
  if (change.bond) p.bond = clamp(p.bond + change.bond)
  return change.clue ? giveClue(l, p) : null
}
