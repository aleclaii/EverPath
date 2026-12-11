// Dates and hookups. The player meets someone and sees them first (a date shows their sheet, a
// hookup only their looks), then says yes or no. Until then they wait in `Life.candidate`, outside
// `family`: only a date the player says yes to joins their life. Age-up clears an unanswered one.
import {applyEffects, log, transfer} from './effects.ts'
import {intimacy} from './intimacy.ts'
import {newcomer, partnerOf} from './people.ts'
import {remember} from './cast.ts'
import {chance, clamp, roll} from './random.ts'
import {addTimeline} from './sheet.ts'
import type {Candidate, Life, Person} from './types.ts'

/**
 * How old someone the player meets can be: an adult within five years of an adult player, and
 * exactly a minor's own age, so a pair never grows into an adult and a minor.
 */
export function candidateAges(age: number): [number, number] {
  return age < 18 ? [age, age] : [Math.max(18, age - 5), age + 5]
}

/**
 * Someone new to date or hook up with: a stranger with a full sheet and hidden agenda, single and
 * close to the player's age. They wait in `l.candidate` for the player's answer.
 */
export function meetCandidate(l: Life, kind: Candidate['kind']): Person {
  const [youngest, oldest] = candidateAges(l.age)
  // A stranger for now; saying yes to a date makes them a partner.
  const p = newcomer(l, 'Friend', roll(youngest, oldest))
  p.love = {status: 'single'}
  l.candidate = {kind, person: p}
  return p
}

/** What adopting a child costs, paid only when the player chooses one. */
export const adoptionFee = 1200

/** A stranger close to the player's age who might become a friend. They wait in `l.candidate` until the player answers. */
export function meetFriend(l: Life): Person {
  const p = newcomer(l, 'Friend', Math.max(3, l.age + roll(-2, 2)))
  l.candidate = {kind: 'friend', person: p}
  return p
}

/** Five children, from babies to ten-year-olds, waiting for a family. The player may choose one. */
export function offerAdoption(l: Life): Person[] {
  const children: Person[] = []
  for (let i = 0; i < 5; i++) {
    children.push(newcomer(l, 'Child', roll(0, 10), children.map(c => c.name)))
  }
  const [first, ...others] = children
  l.candidate = {kind: 'adopt', person: first, others}
  return children
}

/**
 * An affair: a thrill now (a hookup passes 0, since the night already lifted the mood), and an even
 * chance that the partner finds out. True when they do.
 */
export function cheatOn(l: Life, partner: Person, thrill = 8) {
  applyEffects(l, {happiness: thrill, karma: -4})
  if (!chance(0.5)) return false
  partner.bond = clamp(partner.bond - 35)
  applyEffects(l, {karma: -4, stress: 8})
  return true
}

/** Someone becomes the player's partner, in place: a yes to a date, or an ex won back. */
export function startDating(l: Life, p: Person): void {
  p.role = 'Partner'
  p.love = {status: 'dating', partner: l.name}
  addTimeline(p, {age: p.age, emoji: '💞', text: 'Started dating you'})
  applyEffects(l, {happiness: 4})
}

/**
 * Yes to the waiting candidate. A date becomes the player's partner. A hookup is a night scored on two bars (see
 * intimacy.ts), and leaves no one behind; with a partner at home it is an affair instead.
 */
export function acceptCandidate(l: Life, choice?: string): string {
  const c = l.candidate
  if (!c) return ''
  l.candidate = null
  if (c.kind === 'friend') {
    c.person.bond = l.trait === c.person.trait ? 75 : 55
    l.family.push(c.person)
    return tellAnswer(l, 'A new friend', `You and ${c.person.name} hit it off and became friends.`)
  }
  if (c.kind === 'adopt') {
    const child = [c.person, ...(c.others ?? [])].find(p => p.id === choice)
    if (!child) return tellAnswer(l, 'Not this year', 'You decided not to adopt this year.')
    transfer(l, -adoptionFee, 'Adoption')
    child.bond = 70
    l.family.push(child)
    return tellAnswer(l, 'Adopted', `You welcomed ${child.name} into your family.`)
  }
  const known = knownNow(l, c)
  if (c.via && !known) return goneBy(l, c)
  const p = known ?? c.person
  if (c.kind === 'date') {
    startDating(l, p)
    if (!known) l.family.push(p)
    return tellAnswer(l, 'A second date', `You and ${p.name} decided to keep seeing each other.`)
  }
  if (known) remember(p, 'hookedUp')
  const night = intimacy(l, p, known ? 'known' : 'stranger')
  const partner = partnerOf(l)
  if (!partner || partner.id === p.id) {
    return tellAnswer(l, 'A night out', `${night} You spent the night with ${p.name}. No strings attached.`)
  }
  return cheatOn(l, partner, 0)
    ? tellAnswer(l, 'An affair came out', `${night} You spent the night with ${p.name}, and ${partner.name} found out. Your bond is now ${partner.bond}%.`)
    : tellAnswer(l, 'A secret night', `${night} You spent the night with ${p.name} and kept it from ${partner.name}. For now.`)
}

/** No to the waiting candidate: they go their own way and leave no trace. */
export function passCandidate(l: Life): string {
  const c = l.candidate
  if (!c) return ''
  l.candidate = null
  const p = c.person
  const known = knownNow(l, c)
  if (c.via && !known) return goneBy(l, c)
  // Turning down a seduction stings a little.
  if (known && c.via === 'seduce') known.bond = clamp(known.bond - 3)
  if (c.kind === 'friend') return tellAnswer(l, 'Separate ways', `You and ${p.name} chatted for a while, then went your separate ways.`)
  if (c.kind === 'adopt') return tellAnswer(l, 'Not this year', 'You met the children, and decided not to adopt this year.')
  return c.kind === 'date'
    ? tellAnswer(l, 'No second date', `You and ${p.name} decided not to see each other again.`)
    : tellAnswer(l, 'Not tonight', `You said goodnight to ${p.name} and went home alone.`)
}

/** Someone the player knew, found again by id (the candidate only holds a copy), if they are still alive and in contact. */
const knownNow = (l: Life, c: Candidate) => c.via ? l.family.find(q => q.id === c.person.id && q.alive && q.contact) : undefined

/** The answer to an offer from someone who has died or gone out of the player's life since making it. */
const goneBy = (l: Life, c: Candidate) => tellAnswer(l, 'Gone by morning', `${c.person.name} is no longer around, so nothing came of it.`)

/** The answer goes in the journal after the meeting itself. */
function tellAnswer(l: Life, title: string, text: string) {
  log(l, 'Relationships', title, text)
  return text
}
