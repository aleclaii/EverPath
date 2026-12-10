import {schools, tracks} from '../data/careers.ts'
import {netWorth} from './queries.ts'
import {chance, clamp, pick, roll} from './random.ts'
import {skillNames, type Life, type LoveStatus, type Person, type PersonStatus, type Role, type Skill, type TimelineEntry} from './types.ts'

type Sheet = Omit<Person, 'id' | 'name' | 'naming' | 'familyName' | 'role' | 'gender' | 'age' | 'bond' | 'trait' | 'alive' | 'contact' | 'occupation'>

export const stageRank = (stage: string) => schools.findIndex(s => s.stage === stage)

/** Tracks a person with this degree could hold. Underworld is never anyone's quiet day job. */
const openTracks = (degree: string) => tracks.filter(t => t.name !== 'Underworld' && (!t.degree || stageRank(degree) >= stageRank(t.degree)))

function loveFor(role: Role, age: number): Sheet['love'] {
  if (role === 'Spouse') return {status: 'married'}
  if (role === 'Partner') return {status: 'dating'}
  if (role === 'Former partner') return {status: 'divorced'}
  if (age < 18) return {status: 'single'}
  const odds = roll(1, 100)
  const old = age > 60
  let status: LoveStatus = 'single'
  if (age >= 25 && odds <= 50) status = 'married'
  else if (odds <= 65) status = 'dating'
  else if (age >= 30 && odds <= 75) status = 'divorced'
  else if (old && odds <= 90) status = 'widowed'
  return {status}
}

/** A full sheet for someone new: the same fields the player has, consistent with their age. */
export function newSheet(role: Role, age: number, _gender: string): Sheet {
  const stats = {
    happiness: roll(55, 95), health: roll(64, 98), smarts: roll(42, 85), looks: roll(45, 90),
    discipline: roll(35, 75), karma: roll(40, 85), stress: roll(1, 18),
  }
  let degree = ''
  let studying = ''
  let career: Sheet['career'] = null
  let status: PersonStatus = 'child'
  if (age >= 18) {
    if (age >= 22 && chance(0.4)) degree = 'University'
    if (degree && age >= 26 && chance(0.25)) degree = 'Graduate school'
    if (age < 22 && chance(0.4)) {
      studying = 'University'
      status = 'student'
    } else if (age >= 66) status = 'retired'
    else {
      const odds = roll(1, 100)
      status = odds <= 80 ? 'working' : odds <= 90 ? 'looking' : 'homemaker'
    }
    if (status === 'working') {
      const track = pick(openTracks(degree))
      career = {track: track.name, level: roll(0, Math.min(track.ranks.length - 1, Math.floor((age - 18) / 9)))}
    }
  }
  const skills: Sheet['skills'] = {}
  if (age >= 5) {
    const learned = new Set<Skill>([pick(skillNames), pick(skillNames)])
    if (career) learned.add(tracks.find(t => t.name === career!.track)!.talent)
    for (const skill of learned) skills[skill] = clamp(roll(8, 30) + Math.min(age, 40), 0, 90)
  }
  const wealth = status === 'child' || status === 'student' ? roll(1, 3)
    : status === 'looking' ? roll(0, 2)
    : clamp(roll(1, 3) + (career && career.level >= 2 ? 1 : 0) + (status === 'retired' && chance(0.3) ? 1 : 0), 0, 5)
  return {
    stats, skills, degree, studying, career, status, wealth, love: loveFor(role, age), children: [],
    agenda: null, interests: [], known: 0, confirmed: false, timeline: [], news: 0,
  }
}

/** The rank title, or what they are doing when they have no career. */
export function occupationOf(p: Pick<Person, 'age' | 'career' | 'status'>): string {
  if (p.career) {
    // A level past the top rank is the owner of the business.
    return tracks.find(t => t.name === p.career!.track)?.ranks[p.career.level] ?? 'Owner'
  }
  switch (p.status) {
    case 'child': return p.age < 5 ? 'Child' : 'Student'
    case 'student': return 'Student'
    case 'homemaker': return 'Homemaker'
    case 'retired': return 'Retired'
    default: return 'Looking for work'
  }
}

/** Put a person in work on a track: status, qualification and title follow. A level past the top rank means owner. */
export function giveCareer(p: Person, track: string, level: number) {
  const found = tracks.find(t => t.name === track)
  p.career = {track, level: Math.max(0, level)}
  p.status = 'working'
  p.studying = ''
  if (found?.degree && stageRank(p.degree) < stageRank(found.degree)) p.degree = found.degree
  p.occupation = occupationOf(p)
}

const wealthWords = ['Broke', 'Struggling', 'Getting by', 'Comfortable', 'Well off', 'Rich']
export const wealthWord = (level: number) => wealthWords[clamp(level, 0, 5)]

export function pronouns(p: Pick<Person, 'gender'>) {
  if (p.gender === 'Female') return {they: 'she', them: 'her', their: 'her'}
  if (p.gender === 'Male') return {they: 'he', them: 'him', their: 'his'}
  return {they: 'they', them: 'them', their: 'their'}
}

/** Add to a person's timeline, keeping the latest 15 entries and every milestone. */
export function addTimeline(p: Person, entry: TimelineEntry) {
  p.timeline.push(entry)
  const plain = p.timeline.filter(e => !e.milestone)
  const drop = new Set(plain.slice(0, Math.max(0, plain.length - 15)))
  p.timeline = p.timeline.filter(e => !drop.has(e))
}

/** Their last job: the current one, or the latest job title in their history, found back on its track. Life.careers holds titles, not tracks. */
function lastCareer(parent: Life): Person['career'] {
  if (parent.job) return {track: parent.job.track, level: parent.job.level}
  for (const title of [...parent.careers].reverse()) {
    for (const t of tracks) {
      const level = t.ranks.indexOf(title)
      if (level >= 0) return {track: t.name, level}
    }
  }
  return null
}

/** The age a school stage was finished at: school starts at 18 and each stage takes its years. */
function finishedAt(stage: string): number {
  return schools.slice(0, stageRank(stage) + 1).reduce((age, s) => age + s.years, 18)
}

/**
 * The finished life as someone else tells it: the facts the life recorded (birth, school, the jobs
 * held, marriage, children, death), in the third person, at the ages they happened. Jobs after the
 * first are the promotions in the journal; the first job's age is a best guess (after school).
 */
function lifeTimeline(parent: Life): TimelineEntry[] {
  const lines: TimelineEntry[] = [{age: 0, emoji: '👶', text: `Born in ${parent.birthYear}${parent.birthCountry ? `, in ${parent.birthCountry}` : ''}`, milestone: true}]
  if (parent.degree) lines.push({age: finishedAt(parent.degree), emoji: '🎓', text: `Graduated from ${parent.degree.toLowerCase()}`, milestone: true})
  const promotions = parent.entries.filter(e => e.title === 'A step up').flatMap(e => {
    const title = /promoted to (.+?)\. Your/.exec(e.text)?.[1]
    return title ? [{age: e.age, title}] : []
  }).sort((a, b) => a.age - b.age)
  const first = parent.careers.find(c => !promotions.some(p => p.title === c)) ?? parent.careers[0]
  if (first) lines.push({age: Math.max(18, parent.degree ? finishedAt(parent.degree) : 18), emoji: '💼', text: `Started work as ${first}`})
  for (const {age, title} of promotions) lines.push({age, emoji: '📈', text: `Promoted to ${title}`})
  const spouse = parent.family.find(f => f.role === 'Spouse')
  if (spouse) lines.push({age: spouse.marriedAt ?? Math.min(parent.age, 30), emoji: '💍', text: `Married ${spouse.name}`, milestone: true})
  for (const child of parent.family.filter(f => f.role === 'Child')) {
    lines.push({age: Math.max(0, parent.age - child.age), emoji: '👶', text: `Welcomed ${child.name}`, milestone: true})
  }
  lines.push({age: parent.age, emoji: '🕊️', text: 'Passed away', milestone: true})
  return lines.sort((a, b) => a.age - b.age)
}

/** The previous player as a person: dead, with the sheet their life left and a timeline of the facts of their life. */
export function ancestorOf(parent: Life): Person {
  const role: Role = parent.gender === 'Female' ? 'Mother' : parent.gender === 'Male' ? 'Father' : 'Parent'
  const worth = netWorth(parent)
  const wealth = [1_000, 25_000, 100_000, 400_000, 1_500_000].filter(line => worth >= line).length
  const last = lastCareer(parent)
  const spouse = parent.family.find(f => f.role === 'Spouse')
  const love: Person['love'] = spouse ? (spouse.alive ? {status: 'married', partner: spouse.name} : {status: 'widowed'}) : {status: 'single'}
  const p: Person = {
    id: parent.id, name: parent.name, naming: parent.naming, familyName: parent.familyName, role, gender: parent.gender,
    age: parent.age, bond: roll(52, 87), trait: parent.trait, occupation: '', alive: false, contact: true,
    died: parent.birthYear + parent.age,
    stats: {...parent.stats}, skills: {...parent.skills}, degree: parent.degree, studying: '',
    career: null, status: 'retired', wealth, love,
    children: parent.family.filter(f => f.role === 'Child').map(f => f.name),
    agenda: null, interests: [], known: 0, confirmed: false, news: 0,
    timeline: lifeTimeline(parent),
  }
  if (last) p.career = last
  p.occupation = occupationOf(p)
  return p
}
