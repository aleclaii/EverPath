import {countryNames} from '../data/countries.ts'
import {aims, findAim, findMotive, motives, type Aim, type AimFamily} from '../data/agendas/index.ts'
import {log} from './effects.ts'
import {chance, pick, roll, weighted} from './random.ts'
import {givenOf, type Parent} from './naming.ts'
import {addTimeline, pronouns} from './sheet.ts'
import type {Agenda, Life, Person} from './types.ts'

/** What a trait leans toward. */
const traitLean: Record<string, AimFamily[]> = {
  Ambitious: ['career', 'money', 'fame'],
  Curious: ['learning', 'place', 'craft'],
  Generous: ['cause', 'family'],
  Impulsive: ['fame', 'place', 'lifestyle'],
  Introverted: ['craft', 'learning', 'lifestyle'],
  Outgoing: ['fame', 'family', 'career'],
  Compassionate: ['cause', 'family'],
  Patient: ['craft', 'lifestyle', 'learning'],
}

/** How hard a parent's trade, or an early interest, pulls on the draw. */
const parentPull = 8
const interestPull = 5
const traitPull = 2

function pull(p: Person, aim: Aim, parentTracks: string[]) {
  let w = aim.weight(p)
  if (aim.steer.tracks?.some(t => parentTracks.includes(t))) w *= parentPull
  if (p.interests.includes(aim.id)) w *= interestPull
  if (traitLean[p.trait]?.includes(aim.family)) w *= traitPull
  return w
}

/** Hints about what a child likes, from the same weights as a grown-up's aim. */
export function drawInterests(p: Person, parentTracks: string[] = []): string[] {
  const chosen: Aim[] = []
  for (let i = roll(1, 3); i > 0; i--) {
    const rest = aims.filter(a => !chosen.includes(a) && a.weight(p) > 0)
    chosen.push(weighted(rest, a => pull({...p, interests: []}, a, parentTracks)))
  }
  return chosen.map(a => a.id)
}

/** A new hidden agenda, weighted by trait, smarts, skills, the parents' trades and what they liked as a child. */
export function drawAgenda(p: Person, parentTracks: string[] = []): Agenda {
  const aim = weighted(aims, a => pull(p, a, parentTracks))
  const motive = weighted(motives, m => m.traits?.includes(p.trait) ? 3 : 1)
  const agenda: Agenda = {aim: aim.id, motive: motive.id, progress: 0, drive: roll(40, 80), since: p.age}
  if (p.age <= 43 && chance(0.34)) agenda.deadline = roll(Math.max(25, p.age + 2), 45)
  if (chance(0.26)) {
    const other = aims.filter(a => a.family !== aim.family && a.weight(p) > 0)
    agenda.second = weighted(other, a => pull(p, a, parentTracks)).id
  }
  if (aim.id === 'live-abroad' || agenda.second === 'live-abroad') agenda.place = pick(countryNames)
  return agenda
}

/** Interests before 14, an agenda from 14. */
export function startAgenda(p: Person, parentTracks: string[] = []) {
  if (p.age < 14) p.interests = drawInterests(p, parentTracks)
  else p.agenda = drawAgenda(p, parentTracks)
}

/** The trades of a person's parents, as far as the player's life knows them. */
export function parentTracksOf(l: Life, parents: Parent[]): string[] {
  const found: string[] = []
  for (const parent of parents) {
    const track = parent.name === l.name ? l.job?.track : l.family.find(f => f.name === parent.name)?.career?.track
    if (track) found.push(track)
  }
  return found
}

/** The trade of a person's parent where the life knows it: the player for their child, or the child a grandchild is descended from. */
export function parentTracksFor(l: Life, p: Person): string[] {
  const track = p.role === 'Child' ? l.job?.track : p.parentId ? l.family.find(f => f.id === p.parentId)?.career?.track : undefined
  return track ? [track] : []
}

export const aimOf = (p: Person): Aim | undefined => p.agenda ? findAim(p.agenda.aim) : undefined

/** How far along their aim they are, 0–3. */
export function agendaStage(p: Person, l: Life): number {
  const aim = aimOf(p)
  return aim ? Math.max(0, Math.min(3, Math.round(aim.stage(p, l)))) : 0
}

/** Fills {first}, {name}, {they}, {They}, {them}, {their}, {motive} and {place} in text about a person. */
export function fillPerson(text: string, p: Person): string {
  const pro = pronouns(p)
  const motive = p.agenda ? findMotive(p.agenda.motive)?.text ?? '' : ''
  return text
    .replaceAll('{motive}', motive)
    .replaceAll('{place}', p.agenda?.place ?? 'somewhere far away')
    .replaceAll('{first}', givenOf(p))
    .replaceAll('{name}', p.name)
    .replaceAll('{they}', pro.they)
    .replaceAll('{They}', pro.they.charAt(0).toUpperCase() + pro.they.slice(1))
    .replaceAll('{them}', pro.them)
    .replaceAll('{their}', pro.their)
}

/** One line for the aim and its reason: "🎭 Dreams of the stage, to prove her parents wrong". */
export function agendaLine(p: Person): string {
  const aim = aimOf(p)
  if (!aim || !p.agenda) return ''
  const motive = findMotive(p.agenda.motive)
  return fillPerson(`${aim.emoji} ${aim.confirmed}${motive ? `, ${motive.text}` : ''}`, p)
}

const lowerFirst = (s: string) => s.charAt(0).toLowerCase() + s.slice(1)

/** What else a confirmed dream says: the age they hope to get there by, and a second wish ("Also wants to see the whole world"). */
export function agendaExtras(p: Person): string[] {
  const agenda = p.agenda
  if (!agenda || !aimOf(p)) return []
  const lines: string[] = []
  if (agenda.deadline !== undefined && p.age < agenda.deadline) lines.push(`⌛ Hopes to get there before ${agenda.deadline}`)
  const second = agenda.second ? findAim(agenda.second) : undefined
  if (second) {
    const text = fillPerson(second.confirmed, p)
    lines.push(`${second.emoji} ${text.startsWith('Is ') ? `Is also ${text.slice(3)}` : `Also ${lowerFirst(text)}`}`)
  }
  return lines
}

/** They give the old aim up: a new agenda, nothing learned about it yet. */
export function redraw(l: Life, p: Person, reason: string) {
  const old = aimOf(p)
  if (old) addTimeline(p, {age: p.age, emoji: '🕊️', text: `Gave up on the old dream (${lowerFirst(fillPerson(old.confirmed, p))}). ${reason}`})
  p.agenda = drawAgenda(p, parentTracksFor(l, p))
  p.known = 0
  p.confirmed = false
  // A new aim can be hinted at by a new job again.
  if (p.memories) p.memories = p.memories.filter(m => m !== 'clued')
}

/** Change how hard they are driving at their aim, 0–100. */
export function nudge(p: Person, amount: number) {
  if (p.agenda) p.agenda.drive = Math.max(0, Math.min(100, p.agenda.drive + amount))
}

/** They tell the player what they really want. */
export function confirmAgenda(l: Life, p: Person) {
  if (!p.agenda || p.confirmed) return
  p.confirmed = true
  p.known = 3
  log(l, 'Relationships', `${givenOf(p)} opened up`, `${givenOf(p)} told you what ${pronouns(p).they} really wanted. ${agendaLine(p)}`)
}

/** The next clue about their aim, or null when there is nothing more to learn. The third clue confirms the aim. */
export function giveClue(l: Life, p: Person): string | null {
  const aim = aimOf(p)
  if (!aim || p.confirmed || p.known >= 3) return null
  const text = fillPerson(aim.clues[p.known], p)
  p.known++
  if (p.known >= 3) confirmAgenda(l, p)
  return text
}
