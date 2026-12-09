import content from '../data/events.json' with {type: 'json'}
import {countries, tagOf} from '../data/countries.ts'
import {hustles} from '../data/hustles.ts'
import {fieldPools, findKit} from '../data/workProjects.ts'
import {discover} from './achievements.ts'
import {applyEffects, log} from './effects.ts'
import {directorWeight, release, storyTraits} from './director.ts'
import {chance} from './random.ts'
import {knobs} from './tone.ts'
import {inDownturn, recently} from './setbacks.ts'
import {findClub} from '../data/clubs.ts'
import {castMember, forget, remember, tell} from './cast.ts'
import {activePeople, closestWithRole} from './people.ts'
import {hasLicense, isAdult, isStudent} from './queries.ts'
import type {Life, Role, Story} from './types.ts'

const secondStory = 'second-story'

export const stories = content as Story[]
/** Whether the waiting story is the year's extra one, told after the first. */
export const isSecondStory = (l: Life) => !!l.pending && l.thisYear.includes(secondStory)
export const findStory = (id: string | null) => stories.find(s => s.id === id)

/**
 * Conditions a story can list in "requires". A country's tag (see data/countries.ts)
 * is also a condition. Add new conditions here.
 */
export function storyConditions(l: Life, followup = false): Record<string, boolean> {
  const people = activePeople(l)
  const knows = (...roles: Role[]) => people.some(p => roles.includes(p.role))
  return {
    followup,
    adult: isAdult(l),
    student: isStudent(l),
    club: l.clubs.length > 0,
    sports: l.clubs.some(c => findClub(c.id)?.category === 'Sports'),
    teenJob: !!l.partTime,
    popular: l.popularity >= 70,
    unpopular: l.popularity < 30,
    license: hasLicense(l, 'car'),
    pet: l.pets.some(p => p.alive),
    divorced: !l.parentsTogether,
    sibling: knows('Sibling', 'Half-sibling', 'Stepsibling'),
    stepfamily: knows('Stepparent', 'Stepsibling'),
    job: !!l.job,
    retired: l.retired,
    business: !!l.business,
    wealthy: l.money >= 25000,
    sick: !!l.illness,
    partner: knows('Partner', 'Spouse'),
    child: knows('Child'),
    friend: knows('Friend'),
    car: l.assets.some(a => a.kind === 'Car'),
    boat: l.assets.some(a => a.kind === 'Boat'),
    aircraft: l.assets.some(a => a.kind === 'Aircraft'),
    homeowner: l.assets.some(a => a.kind === 'Home'),
    earner: !!l.partTime || l.ledger.some(t => t.amount > 0 && hustles.some(h => h.name === t.label)),
    // field_office, field_care, …: the player's job is in that field (data/work/fields.ts).
    ...Object.fromEntries(fieldPools.map(f => ['field_' + f.id, !!l.job && !!findKit(l.job.track)?.fields.includes(f.id)])),
    // usa, japan, …: the country the player lives in; africa, north_america, …: its continent.
    downturn: inDownturn(l),
    laidoff: recently(l, 'Laid off'),
    passedover: recently(l, 'Passed over'),
    jobless: isAdult(l) && !l.job && !l.retired && !l.enrolled && !l.sentence,
    [countries[l.country].tag]: true,
    [tagOf(countries[l.country].continent)]: true,
  }
}

export function eligible(s: Story, l: Life, followup = false) {
  if (l.sentence || l.age < s.minAge || l.age > (s.maxAge ?? 150)) return false
  if (l.dropped && !l.enrolled && s.category === 'Education') return false
  const conditions = storyConditions(l, followup)
  return (s.requires ?? []).every(condition => conditions[condition]) && (!s.about || !!castMember(l, s))
}

/**
 * Queued follow-ups come first (unless `fresh`); otherwise a weighted pick, preferring stories
 * not yet seen and shaped by the director. `exclude` keeps one story out, such as the one just told.
 */
export function selectStory(l: Life, options: {fresh?: boolean; exclude?: string} = {}) {
  while (!options.fresh && l.followups.length) {
    const next = findStory(l.followups.shift()!)
    if (next && eligible(next, l, true)) return next
  }
  const all = stories.filter(s => s.id !== options.exclude && eligible(s, l))
  let pool = all.filter(s => !l.seen.includes(s.id))
  if (!pool.length) pool = all.filter(s => !l.seen.slice(-3).includes(s.id))
  if (!pool.length) pool = all

  const weight = (s: Story) =>
    // Stories about the player's own people matter most, so they come up more often.
    (s.weight || 1) * (s.requires?.length ? 2 : 1) * (s.about ? 2 : 1) * (l.trait === 'Curious' && s.category === 'Education' ? 1.5 : 1) *
    directorWeight(l, s)
  let ticket = Math.random() * pool.reduce((sum, s) => sum + weight(s), 0)
  return pool.find(s => (ticket -= weight(s)) <= 0) || pool[0]
}

/** Who a story's "bond" effect is about, in order of preference. */
const bondRolesByCondition: Record<string, Role[]> = {
  partner: ['Spouse', 'Partner'],
  child: ['Child'],
  friend: ['Friend'],
  club: ['Clubmate', 'Friend'],
  sports: ['Clubmate', 'Friend'],
  sibling: ['Sibling', 'Half-sibling', 'Stepsibling'],
  stepfamily: ['Stepparent', 'Stepsibling'],
  divorced: ['Mother', 'Father', 'Parent'],
  student: ['Classmate', 'Friend', 'Teacher'],
  job: ['Colleague', 'Boss'],
  ...Object.fromEntries(fieldPools.map(f => ['field_' + f.id, ['Colleague', 'Boss'] as Role[]])),
  business: ['Colleague'],
}
const bondRolesByCategory: Record<string, Role[]> = {
  Family: ['Mother', 'Father', 'Parent', 'Grandparent', 'Sibling', 'Aunt', 'Spouse', 'Child'],
  Relationships: ['Friend', 'Partner', 'Spouse', 'Sibling'],
  Career: ['Colleague'],
}
const defaultBondRoles: Role[] = ['Friend', 'Sibling', 'Partner', 'Spouse', 'Mother', 'Father', 'Parent']

export function bondTarget(s: Story, l: Life) {
  if (s.about) return castMember(l, s)
  const roles = s.bondWith
    ?? s.requires?.map(condition => bondRolesByCondition[condition]).find(Boolean)
    ?? bondRolesByCategory[s.category]
    ?? defaultBondRoles
  return closestWithRole(l, roles)
}

/** Resolve the pending story with the chosen option. */
export function decide(l: Life, index: number) {
  const found = findStory(l.pending)
  if (!found || !l.alive) return false
  const story = tell(l, found)
  const choice = story.choices[index]
  if (!choice) return false
  const person = castMember(l, found)
  applyEffects(l, choice.effects, choice.effects.bond ? bondTarget(found, l) : undefined)
  if (person && choice.remember) remember(person, choice.remember)
  if (person && choice.forget) forget(person, choice.forget)
  log(l, story.category, story.title, choice.outcome)
  l.seen.push(found.id)
  l.pending = null
  if (choice.next) l.followups.push(choice.next)
  if (storyTraits(found).intensity === 'dramatic') release(l)
  // Some tones bring a second story in a year, after the first is decided.
  if (!l.thisYear.includes(secondStory) && chance(knobs(l).second)) {
    l.thisYear.push(secondStory)
    l.pending = selectStory(l, {fresh: true, exclude: found.id})?.id ?? null
  }
  discover(l)
  return true
}
