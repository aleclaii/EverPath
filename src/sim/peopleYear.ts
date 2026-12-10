// The yearly people step: everyone in the player's life has a year of their own, steered by their
// hidden agenda (agenda.ts): stats drift, school, work, love, life events, the agenda's stages and
// their timeline. familyYear (year.ts) runs it for every living person and passes the biggest
// news to the journal through reportNews. Each person's year takes constant time.
import {findAim, type Aim, type AimFamily, type Steer} from '../data/agendas/index.ts'
import {schools, tracks, type Track} from '../data/careers.ts'
import {agendaStage, aimOf, giveClue, parentTracksFor, redraw, startAgenda} from './agenda.ts'
import {forget, remember} from './cast.ts'
import {repayLoan} from './loans.ts'
import {log, statChange} from './effects.ts'
import {childName, givenOf, randomName} from './naming.ts'
import {parentRoles, partnerRoles, takenNames} from './people.ts'
import {rankPay} from './queries.ts'
import {chance, clamp, pick, roll, weighted} from './random.ts'
import {inDownturn} from './setbacks.ts'
import {addTimeline, giveCareer, occupationOf, pronouns, stageRank} from './sheet.ts'
import {knobs} from './tone.ts'
import {skillNames, type Life, type Person, type Role, type Skill, type Stat} from './types.ts'
import {talentNeeded} from './work.ts'
import {inBoom} from './world.ts'

/**
 * News about a person that the player may hear. The weight orders it and decides who passes it on:
 * 1 everyday news (heard only about family and partners), 2 a big moment (a marriage, a baby, a
 * firing, losing a partner), 3 a dream reached or a new grandchild, 4 a death.
 */
export interface News {person: Person; emoji: string; title: string; text: string; weight: number}

/** Relatives and partners: the people whose news always reaches the player, and who hear about the player's fights. */
export const closeRoles: Role[] = [
  'Mother', 'Father', 'Parent', 'Stepparent', 'Grandparent', 'Great-grandparent', 'Sibling', 'Half-sibling', 'Stepsibling',
  'Aunt', 'Uncle', 'Cousin', 'Niece or nephew', 'Child', 'Grandchild', 'Partner', 'Spouse',
]

/**
 * Up to three people stories a year go to the journal, the weightiest first (then the closest
 * person). Family and partners always count; anyone else only for a big moment (weight 2 or more:
 * a marriage, a baby, a death, a dream reached, a firing) and only at a bond of 60 or more.
 */
export function reportNews(l: Life, news: News[]) {
  const close = (n: News) => closeRoles.includes(n.person.role)
  const heard = news.filter(n => close(n) || (n.weight >= 2 && n.person.bond >= 60))
  heard.sort((a, b) => b.weight - a.weight || b.person.bond - a.person.bond)
  for (const n of heard.slice(0, 3)) log(l, close(n) || n.weight >= 4 ? 'Family' : 'Relationships', n.title, n.text)
}

const trackByName = new Map(tracks.map(t => [t.name, t]))
const dreamsOf = (steer: Steer) => (steer.tracks ?? []).map(name => trackByName.get(name)).filter((t): t is Track => !!t)

/** What the agenda asks of the year: the aim's steer, filled in by the second wish where the aim says nothing. */
export function steerOf(p: Person): Steer {
  const aim = aimOf(p)
  const second = p.agenda?.second ? findAim(p.agenda.second) : undefined
  return second ? {...second.steer, ...aim?.steer} : aim?.steer ?? {}
}

/**
 * Whether a person could hold a job on this track: its qualification and its smarts floor. People
 * keep no licenses: a licensed track (flying) is open to someone already in it, or to someone
 * whose agenda points there once they have spent two adult years working toward it. People have
 * no criminal record, so `cleanRecord` doesn't apply.
 */
export function qualifies(p: Person, track: Track): boolean {
  if (track.degree && stageRank(p.degree) < stageRank(track.degree)) return false
  if (p.stats.smarts < track.skill) return false
  if (!track.license || p.career?.track === track.name) return true
  return !!p.agenda && !!steerOf(p).tracks?.includes(track.name) && p.age - Math.max(18, p.agenda.since) >= 2
}

/** This year's chance of a baby, from 20 to 44: likelier married, and while they have fewer children than they want. */
export function babyChance(p: Person): number {
  if (p.age < 20 || p.age > 44) return 0
  const base = p.love.status === 'married' ? 0.12 : p.love.status === 'dating' ? 0.03 : 0.005
  return base * (p.children.length < (steerOf(p).children ?? 2) ? 1 : 0.15) * (p.age > 40 ? 0.5 : 1)
}

/** One person's year in progress. */
interface Turn {
  l: Life
  p: Person
  news: News[]
  steer: Steer
  /** The calendar year. */
  year: number
  /** Happiness and stress moved by what happened, added to the drift at the end. */
  mood: number
  strain: number
  /** Health when the year began. */
  health: number
}

/** One person's year: school, work, love, life events, the agenda, stat drift and their timeline. News for the player goes into `news`. */
export function personYear(l: Life, p: Person, news: News[]) {
  if (!p.alive) return
  if (p.age >= 14 && !p.agenda) startAgenda(p, parentTracksFor(l, p))
  // One career or one status: working with no job means looking, and a job outside work is dropped.
  if (p.status === 'working' && !p.career) p.status = 'looking'
  else if (p.status !== 'working' && p.career) p.career = null
  const t: Turn = {l, p, news, steer: steerOf(p), year: l.birthYear + l.age, mood: 0, strain: 0, health: p.stats.health}
  const before = agendaStage(p, l)
  // Tuition the player paid last year: they take up the place now.
  const paid = p.memories?.find(m => m.startsWith('tuition:'))
  if (paid) {
    forget(p, paid)
    if (p.status !== 'student' && p.status !== 'child') enroll(t, paid.slice('tuition:'.length))
  }
  schoolYear(t)
  workYear(t)
  wealthYear(t)
  loveYear(t)
  skillsYear(t)
  eventsYear(t)
  agendaYear(t, before)
  drift(t)
  // The teacher of the player's class keeps the title the class gave them (Professor at university).
  if (!(p.role === 'Teacher' && p.groups?.includes('class'))) p.occupation = occupationOf(p)
  repayLoan(l, p)
  // Someone the player helped who reaches their dream this year remembers it. (reach() already reports a dream reached this year.)
  if (before < 3 && p.memories?.includes('helped') && !p.memories.includes('madeIt') && agendaStage(p, l) >= 3) {
    remember(p, 'madeIt')
    if (!news.some(n => n.person === p && n.weight >= 3)) hear(t, '🌟', `${givenOf(p)} made it`, `${p.name} got what ${pronouns(p).they} wanted most, and still remembers who helped.`, 3)
  }
  // A boost or a blow from the player lasts the one year.
  forget(p, 'boosted')
  forget(p, 'sabotaged')
}

// ── Small helpers ───────────────────────────────────────────────────────

/** Raise or lower a stat, with the same diminishing returns as the player's. */
function bump(p: Person, stat: Stat, delta: number) {
  if (delta) p.stats[stat] = clamp(p.stats[stat] + statChange(stat, p.stats[stat], delta))
}

const note = (t: Turn, emoji: string, text: string, milestone = false) =>
  addTimeline(t.p, milestone ? {age: t.p.age, emoji, text, milestone} : {age: t.p.age, emoji, text})

const hear = (t: Turn, emoji: string, title: string, text: string, weight: number) =>
  t.news.push({person: t.p, emoji, title, text, weight})

/** Good news: it lifts their mood, and `news` marks the year (what Celebrate looks for). */
function cheer(t: Turn, mood: number) {
  t.p.news = t.year
  t.mood += mood
}

const drive = (p: Person) => p.agenda?.drive ?? 50

/** Practise a skill. A person keeps three at most: a new one pushes out the weakest, never their job's. */
export function learn(p: Person, skill: Skill, amount: number) {
  if (p.skills[skill] === undefined) {
    const keep = p.career ? trackByName.get(p.career.track)?.talent : undefined
    const held = (Object.keys(p.skills) as Skill[]).filter(s => s !== keep)
    if (Object.keys(p.skills).length >= 3 && held.length) delete p.skills[held.reduce((a, b) => (p.skills[a] ?? 0) <= (p.skills[b] ?? 0) ? a : b)]
  }
  p.skills[skill] = clamp((p.skills[skill] ?? 0) + amount)
}

// ── School ──────────────────────────────────────────────────────────────

const startedText = (stage: string) => `Started ${stage.toLowerCase()}`

/** The latest timeline entry with this text. */
function latest(p: Person, text: string) {
  for (let i = p.timeline.length - 1; i >= 0; i--) if (p.timeline[i].text === text) return p.timeline[i]
}

/** The school stage the agenda wants: its own, or the least its career tracks need. */
function wantedDegree(steer: Steer): string {
  if (steer.degree) return steer.degree
  const needs = dreamsOf(steer).map(d => d.degree ?? '')
  return !needs.length || needs.includes('') ? '' : needs.reduce((a, b) => stageRank(a) <= stageRank(b) ? a : b)
}

/** How likely they are to take up a place: money, smarts and drive. */
const studyOdds = (p: Person) => 0.5 + (p.wealth - 2) * 0.1 + (p.stats.smarts - 60) / 150 + (drive(p) - 50) / 200

/** The next school stage toward a dream track, when only a degree they could still earn stands in the way. */
function schoolGap(p: Person, dream: Track): string {
  if (!dream.degree || p.age > 35 || p.stats.smarts < dream.skill - 5 || stageRank(p.degree) >= stageRank(dream.degree)) return ''
  return schools.find(s => s.after === p.degree)?.stage ?? ''
}

function enroll(t: Turn, stage: string) {
  const p = t.p
  if (p.career) note(t, '🎒', `Left work as ${p.occupation} to study`)
  Object.assign(p, {status: 'student', studying: stage, career: null})
  note(t, '🎒', startedText(stage))
}

/** Children learn; at 18 school ends and the agenda decides between more study and work. Students graduate or drop out. */
function schoolYear(t: Turn) {
  const p = t.p
  if (p.status === 'child') {
    if (p.age >= 5) bump(p, 'smarts', roll(0, 2))
    if (p.age < 18) return
    note(t, '🎓', 'Finished high school')
    const keen = wantedDegree(t.steer) ? p.stats.smarts >= 40 : p.stats.smarts >= 55 && chance(0.4)
    if (keen && chance(studyOdds(p))) enroll(t, 'University')
    else p.status = 'looking'
    return
  }
  if (p.status !== 'student') return
  const school = schools.find(s => s.stage === p.studying)
  if (!school) {
    Object.assign(p, {status: 'looking', studying: ''})
    return
  }
  bump(p, 'smarts', roll(0, 2))
  t.strain += 2
  if (chance(0.02 + (p.stats.smarts < 50 ? 0.04 : 0) + (p.wealth === 0 ? 0.04 : 0) + (p.stats.discipline < 35 ? 0.03 : 0))) {
    Object.assign(p, {status: 'looking', studying: ''})
    note(t, '🚪', `Left ${school.stage.toLowerCase()} without finishing`)
    t.mood -= 4
    return
  }
  // Without the day they started on the timeline, finishing is a matter of luck.
  const started = latest(p, startedText(school.stage))
  if (!(started ? p.age - started.age >= school.years : chance(1 / school.years))) return
  Object.assign(p, {degree: school.stage, studying: ''})
  note(t, '🎓', `Graduated from ${school.stage.toLowerCase()}`, true)
  hear(t, '🎓', `${givenOf(p)} graduated`, `${p.name} graduated from ${school.stage.toLowerCase()}.`, 1)
  cheer(t, 4)
  const next = schools.find(s => s.after === school.stage)
  const want = wantedDegree(t.steer)
  if (next && want && stageRank(want) >= stageRank(next.stage) && p.stats.smarts >= 45 + 8 * stageRank(next.stage) && chance(studyOdds(p))) enroll(t, next.stage)
  else p.status = 'looking'
}

// ── Work ────────────────────────────────────────────────────────────────

/** Work, looking for work, retirement. The player's boss, coworkers and teachers keep the jobs work.ts and school.ts give them. */
function workYear(t: Turn) {
  const p = t.p
  if (p.status === 'child' || p.status === 'student' || p.status === 'retired') return
  const track = p.career ? trackByName.get(p.career.track) : undefined
  if (track) learn(p, track.talent, roll(0, 2))
  if (p.groups?.includes('work') || (p.role === 'Teacher' && p.groups?.includes('class'))) return
  // From 60 some retire each year, and anyone still looking for work stops looking.
  if (p.age >= 66 || (p.age >= 60 && (p.status === 'looking' || chance(0.05 + p.wealth * 0.02)))) return retire(t)
  if (p.status === 'homemaker') {
    if (p.age >= 60 || !chance(0.08)) return
    p.status = 'looking'
  }
  if (track) holdJob(t, track)
  else lookForWork(t)
}

function retire(t: Turn) {
  const p = t.p
  const was = p.career ? p.occupation : ''
  Object.assign(p, {status: 'retired', career: null, studying: ''})
  note(t, '🏖️', was ? `Retired as ${was}` : 'Retired')
  hear(t, '🏖️', `${givenOf(p)} retired`, was ? `${p.name} retired as ${was}.` : `${p.name} retired.`, 1)
  t.mood += 2
  t.strain -= 8
}

/** Any job they qualify for, leaning toward work like the dream's and what they are good at. Underworld only for those drawn to it. */
function fallback(p: Person, steer: Steer, dreams: Track[]): Track | undefined {
  const near = new Set<Skill>([...dreams.map(d => d.talent), ...(steer.skills ?? [])])
  const open = tracks.filter(t => (t.name !== 'Underworld' || dreams.includes(t)) && qualifies(p, t))
  return open.length ? weighted(open, t => (near.has(t.talent) ? 4 : 1) * (1 + (p.skills[t.talent] ?? 0) / 30)) : undefined
}

/** The dream job if they qualify, or school when only a degree stands in the way, or else any job they can get. */
function lookForWork(t: Turn) {
  const {p, l, steer} = t
  const dreams = dreamsOf(steer)
  const open = dreams.filter(d => qualifies(p, d))
  if (!open.length) {
    const gap = dreams.map(d => schoolGap(p, d)).find(Boolean)
    if (gap && chance(0.5 * drive(p) / 60 * (p.wealth >= 1 ? 1 : 0.5))) return enroll(t, gap)
  }
  if (!chance((inDownturn(l) ? 0.6 : 0.88) + (inBoom(l) ? 0.07 : 0))) return
  const dream = open.length ? pick(open) : undefined
  const track = dream && chance(0.85 / (dream.climb ?? 1)) ? dream : fallback(p, steer, dreams)
  if (track) startWork(t, track, false)
}

function startWork(t: Turn, track: Track, change: boolean) {
  const p = t.p
  giveCareer(p, track.name, 0)
  // Seeing them take a job their dream points to gives away a clue, once per agenda, with no journal entry of its own.
  if (aimOf(p)?.steer.tracks?.includes(track.name) && !p.memories?.includes('clued')) {
    giveClue(t.l, p)
    remember(p, 'clued')
  }
  if (change) {
    note(t, '💼', `Changed careers to start as ${p.occupation}`)
    hear(t, '💼', `${givenOf(p)} changed careers`, `${p.name} left ${pronouns(p).their} old line of work to start as ${p.occupation}.`, 1)
  } else {
    note(t, '💼', `Started work as ${p.occupation}`)
    hear(t, '💼', `${givenOf(p)} found work`, `${p.name} started work as ${p.occupation}.`, 1)
  }
  cheer(t, 2)
}

function loseJob(t: Turn, laidOff: boolean) {
  const p = t.p
  const title = p.occupation
  Object.assign(p, {career: null, status: 'looking'})
  note(t, '📦', laidOff ? `Laid off as ${title}` : `Let go as ${title}`)
  hear(t, '📦', `${givenOf(p)} lost a job`, laidOff ? `${p.name} was laid off as ${title} in the downturn.` : `${p.name} was let go as ${title}.`, 2)
  t.mood -= roll(6, 10)
  t.strain += 10
  if (chance(0.4)) p.wealth = Math.max(0, p.wealth - 1)
}

/** A year in a job: layoffs and firings, a move toward the dream, staying home, promotion. */
function holdJob(t: Turn, track: Track) {
  const {p, l, steer} = t
  const level = p.career!.level
  const top = track.ranks.length - 1
  // An owner (a level past the top rank) can't be let go.
  if (level <= top && inDownturn(l) && chance(0.06 * (track.layoff ?? 1) * knobs(l).setbacks)) return loseJob(t, true)
  if (level <= top && chance(0.01 + Math.max(0, 40 - p.stats.discipline) / 600)) return loseJob(t, false)
  const dreams = dreamsOf(steer)
  if (dreams.length && !dreams.includes(track)) {
    const open = dreams.filter(d => qualifies(p, d))
    if (open.length && chance(0.15 + drive(p) / 300)) return startWork(t, pick(open), true)
    const gap = open.length ? '' : dreams.map(d => schoolGap(p, d)).find(Boolean)
    if (gap && chance(0.1 * drive(p) / 60)) return enroll(t, gap)
  }
  if (p.love.status === 'married' && p.children.length && p.age <= 45 && chance(steer.children ? 0.04 : 0.02)) {
    Object.assign(p, {status: 'homemaker', career: null})
    note(t, '🏠', 'Stayed home to raise the family')
    return
  }
  const talent = p.skills[track.talent] ?? 0
  if (level < top) {
    // Drive counts for a little, and so does a boost or a blow from the player.
    const lift = (0.4 + drive(p) / 100) * (p.memories?.includes('boosted') ? 1.5 : 1) * (p.memories?.includes('sabotaged') ? 0.4 : 1)
    const odds = (0.1 + p.stats.discipline / 600 + talent / 800) / (track.climb ?? 1) * (level >= top / 2 ? 0.6 : 1) * lift
    if (talent < talentNeeded({track: track.name, level}) || !chance(odds)) return
    giveCareer(p, track.name, level + 1)
    note(t, '📈', `Promoted to ${p.occupation}`)
    hear(t, '📈', `${givenOf(p)} moved up`, `${p.name} was promoted to ${p.occupation}.`, 1)
    cheer(t, 3)
    t.strain += 2
  } else if (level === top && aimOf(p)?.id === 'own-business' && chance(0.12)) {
    // Past the top rank is the owner of the business.
    giveCareer(p, track.name, top + 1)
    note(t, '🏪', `Opened a business of ${pronouns(p).their} own`)
    hear(t, '🏪', `${givenOf(p)} opened a business`, `${p.name} opened a business of ${pronouns(p).their} own.`, 1)
    cheer(t, 6)
  }
}

/** Wealth drifts toward what their work pays, less for big spenders and more for savers. Retirees keep what they have. */
function wealthYear(t: Turn) {
  const p = t.p
  if (p.status === 'child' || p.status === 'retired') return
  let base = p.status === 'homemaker' ? 2 : 1
  const track = p.career ? trackByName.get(p.career.track) : undefined
  if (p.career && track) base = 1 + Math.round(rankPay(track, Math.min(p.career.level, track.ranks.length - 1)) / 45000)
  const spend = t.steer.spend ?? 40
  const target = clamp(base + (spend <= 20 ? 1 : spend >= 60 ? -1 : 0), 0, 5)
  if (target !== p.wealth && chance(0.3)) p.wealth += Math.sign(target - p.wealth)
}

// ── Love ────────────────────────────────────────────────────────────────

const householdRoles: Role[] = [...parentRoles, 'Stepparent']

/**
 * Love that follows the real family. A partner's follows the relationship with the player. The
 * player's parents are married while together. Anyone with a partner who is in the family (a
 * stepparent and the parent they wed in householdYear, grandparents after an heir takes over) stays
 * with them until one dies, which leaves the other widowed (partnerDied). A separated parent stays
 * apart while the player is young (householdYear decides). Null when their love life is their own.
 */
/** Two people the player introduced who are still together. */
const matchedPair = (p: Person, q: Person) => !!p.memories?.includes('matched') && !!q.memories?.includes('matched') && q.love.partner === p.name

function followedLove(l: Life, p: Person): Person['love'] | null {
  if (p.role === 'Spouse') return {status: 'married', partner: l.name}
  if (p.role === 'Partner') return {status: 'dating', partner: l.name}
  const parent = parentRoles.includes(p.role)
  const other = parent && l.parentsTogether ? l.family.find(f => f !== p && parentRoles.includes(f.role)) : undefined
  if (other) return other.alive ? {status: 'married', partner: other.name} : {status: 'widowed'}
  const partner = p.love.partner ? l.family.find(f => f !== p && f.name === p.love.partner) : undefined
  if (partner) {
    if (!partner.alive) return {status: p.love.status === 'married' ? 'widowed' : 'single'}
    // Separated parents are no longer together.
    if (parent && parentRoles.includes(partner.role)) return {status: 'divorced'}
    // A couple the player matched live one love life: the lower id rolls it (loveYear) and the other copies the result.
    return matchedPair(p, partner) && p.id < partner.id ? null : p.love
  }
  const together = p.love.status === 'married' || p.love.status === 'dating'
  // A stepparent whose partner is gone outlived the parent they wed.
  if (p.role === 'Stepparent') return together ? {status: 'widowed'} : p.love
  if (parent && l.age < 18) return together ? {status: 'divorced'} : p.love
  return null
}

/**
 * Children who are real people in the player's life join the sheet: the player's for a spouse,
 * the player and siblings for a parent. householdYear adds half-siblings and stepsiblings as they
 * arrive. Names are only added, so the list keeps those who have died.
 */
function syncChildren(l: Life, p: Person) {
  const real = p.role === 'Spouse' ? l.family.filter(f => f.role === 'Child').map(f => f.name)
    : parentRoles.includes(p.role) ? [l.name, ...l.family.filter(f => f.role === 'Sibling').map(f => f.name)]
    : []
  for (const name of real) if (!p.children.includes(name)) p.children.push(name)
}

/** Bring love and children into step with the real family for everyone whose love follows the player's life (a new life, an heir, an upgraded save). */
export function settleHousehold(l: Life) {
  for (const p of l.family) {
    if (!p.alive) continue
    syncChildren(l, p)
    const followed = followedLove(l, p)
    if (followed) p.love = followed
  }
}

/**
 * Someone in the player's life dies, of old age or in a fight: the year is noted, their timeline
 * closes, and whoever was with them is widowed. Callers tell the journal and handle any inheritance.
 */
export function passAway(l: Life, p: Person, how = 'Passed away') {
  p.alive = false
  p.died = l.birthYear + l.age
  addTimeline(p, {age: p.age, emoji: '🕊️', text: how, milestone: true})
  partnerDied(l, p)
}

/** Whoever was with someone who has just died is widowed (or single, if they were dating). */
function partnerDied(l: Life, dead: Person) {
  for (const f of l.family) {
    if (!f.alive || f.love.partner !== dead.name || (f.love.status !== 'married' && f.love.status !== 'dating')) continue
    f.love = {status: f.love.status === 'married' ? 'widowed' : 'single'}
    addTimeline(f, {age: f.age, emoji: '🕊️', text: `Lost ${pronouns(f).their} partner, ${dead.name}`, milestone: true})
  }
}

/** A made-up partner, never sharing a name with anyone the player knows. */
function someone(l: Life, p: Person) {
  const taken = takenNames(l)
  const draw = () => randomName(p.naming ?? l.naming, pick(['Female', 'Male'])).name
  let name = draw()
  for (let tries = 0; tries < 10 && taken.includes(name); tries++) name = draw()
  return name
}

/** Dating, marriage, splitting up, losing a partner and babies, shaped by the agenda's wishes and the person's looks and trait. */
function loveYear(t: Turn) {
  const {p, l, steer} = t
  syncChildren(l, p)
  const followed = followedLove(l, p)
  if (followed) {
    p.love = followed
    return
  }
  // A former partner of the player moves on.
  if (p.love.partner === l.name) p.love = {status: p.love.status === 'married' ? 'divorced' : 'single'}
  if (p.age < 18) return
  if ((p.love.status === 'dating' || p.love.status === 'married') && !p.love.partner) p.love.partner = someone(l, p)
  const partner = p.love.partner ?? ''
  // The other half of a couple the player matched: what happens to one happens to both.
  const mate = l.family.find(f => f !== p && f.alive && matchedPair(p, f))
  const both = (emoji: string, text: string, mateText: string, milestone = false) => {
    note(t, emoji, text, milestone)
    if (mate) addTimeline(mate, milestone ? {age: mate.age, emoji, text: mateText, milestone} : {age: mate.age, emoji, text: mateText})
  }
  const {their} = pronouns(p)
  const keen = (steer.marryBy && p.age <= steer.marryBy + 5 ? 1.5 : 1) * (p.trait === 'Outgoing' ? 1.3 : p.trait === 'Introverted' ? 0.7 : 1)
  if (p.love.status === 'dating') {
    if (chance(p.trait === 'Impulsive' ? 0.2 : 0.12)) {
      p.love = {status: 'single'}
      if (mate) mate.love = {status: 'single'}
      both('💔', `Broke up with ${partner}`, `Broke up with ${p.name}`)
      t.mood -= 4
    } else if (p.age >= 20 && (!mate || mate.age >= 20) && chance(0.15 * keen * (steer.marryBy && p.age >= steer.marryBy - 3 ? 1.5 : 1))) {
      p.love = {status: 'married', partner}
      if (mate) {
        mate.love = {status: 'married', partner: p.name}
        mate.news = t.year
      }
      both('💍', `Married ${partner}`, `Married ${p.name}`, true)
      hear(t, '💍', `${givenOf(p)} got married`, `${p.name} married ${partner}.`, 2)
      cheer(t, 6)
    }
  } else if (p.love.status === 'married') {
    // A matched pair are both real people, so one cannot be widowed by chance: only by a death (partnerDied).
    if (!mate && chance(p.age > 60 ? (p.age - 55) * 0.004 : 0.002)) {
      p.love = {status: 'widowed'}
      note(t, '🕊️', `Lost ${their} partner, ${partner}`, true)
      hear(t, '🕊️', `A loss for ${givenOf(p)}`, `${p.name} lost ${their} partner, ${partner}.`, 2)
      t.mood -= 14
      t.strain += 12
    } else if (chance(0.015 + (p.stats.happiness < 35 ? 0.03 : 0))) {
      p.love = {status: 'divorced'}
      if (mate) mate.love = {status: 'divorced'}
      both('💔', `Divorced ${partner}`, `Divorced ${p.name}`)
      hear(t, '💔', `${givenOf(p)} divorced`, `${p.name} and ${partner} divorced.`, 1)
      t.mood -= 8
      t.strain += 8
    }
  } else if (chance((0.12 + p.stats.looks / 600) * keen * (p.age > 60 ? 0.4 : 1))) {
    p.love = {status: 'dating', partner: someone(l, p)}
    note(t, '💞', `Started seeing ${p.love.partner}`)
    t.mood += 3
  }
  // Babies in the player's family are real people: grandchildren (familyYear), siblings and half-siblings (householdYear).
  if (p.role === 'Child' || householdRoles.includes(p.role) || !chance(babyChance(p))) return
  const baby = childName(p.naming ?? l.naming, pick(['Female', 'Male']), [p]).name
  p.children.push(baby)
  if (mate) mate.children.push(baby)
  both('👶', `Welcomed a baby, ${baby}`, `Welcomed a baby, ${baby}`, true)
  hear(t, '👶', `A baby for ${givenOf(p)}`, `${p.name} welcomed a baby, ${baby}.`, 2)
  cheer(t, 5)
  t.strain += 4
}

// ── Skills and life events ──────────────────────────────────────────────

/** Children practise what they like; adults practise what the agenda needs. Work trains the job's talent (workYear). */
function skillsYear(t: Turn) {
  const {p, steer} = t
  if (p.age < 5) return
  const held = Object.keys(p.skills) as Skill[]
  if (!held.length) return learn(p, pick(skillNames), roll(5, 12))
  if (p.age < 18) return learn(p, pick(held), roll(0, 2))
  const wanted = steer.skills ?? []
  const owned = wanted.filter(s => p.skills[s] !== undefined)
  if (wanted.length) learn(p, owned.length ? pick(owned) : wanted[0], roll(0, 2))
}

/** Illness, a windfall or a loss (likelier for risk takers), and moving away. */
function eventsYear(t: Turn) {
  const p = t.p
  if (chance(p.age > 60 ? 0.05 : p.age >= 18 ? 0.02 : 0.012)) {
    bump(p, 'health', -roll(6, 14))
    note(t, '🤒', 'Fell seriously ill')
    hear(t, '🤒', `${givenOf(p)} is unwell`, `${p.name} has been seriously ill this year.`, 1)
    t.mood -= 4
    t.strain += 6
  }
  if (p.age < 18) return
  const luck = 0.015 + (t.steer.risk ?? 30) / 3000
  if (chance(luck)) {
    p.wealth = Math.min(5, p.wealth + 1)
    note(t, '🍀', 'Came into some unexpected money')
    cheer(t, 5)
  } else if (chance(luck)) {
    p.wealth = Math.max(0, p.wealth - 1)
    note(t, '📉', `Lost a large part of ${pronouns(p).their} savings`)
    t.mood -= 5
    t.strain += 6
  }
  // They keep in touch, but live elsewhere. People the player sees at school or work, and partners, stay.
  if (p.age <= 60 && !partnerRoles.includes(p.role) && !p.groups?.length && chance(0.01)) note(t, '🚚', 'Moved to another city')
}

// ── The agenda ──────────────────────────────────────────────────────────

/** What each family of aims leans on, besides luck, drive, and work and skills that serve the aim. */
const leansOn: Partial<Record<AimFamily, (p: Person, steer: Steer) => number>> = {
  money: p => (p.wealth - 2) * 1.5,
  place: p => p.wealth - 2 + (p.skills.languages ?? 0) / 40,
  cause: p => (p.stats.karma - 50) / 12,
  learning: p => (p.stats.smarts - 50) / 12 + (p.status === 'student' ? 2 : 0),
  fame: p => (p.career?.level ?? 0) + (p.stats.looks - 50) / 20,
  family: p => p.love.status === 'dating' || p.love.status === 'married' ? 2 : 0,
  lifestyle: (p, steer) => (steer.spend ?? 40) >= 60 ? p.wealth - 2 : (40 - p.stats.stress) / 10,
}

/** How far a year moves their aim's progress (0–100). Risk takers have more bad years; teenagers move at half speed. */
function progressGain(t: Turn, aim: Aim): number {
  const {p, steer} = t
  const serves = !!p.career && !!steer.tracks?.includes(p.career.track)
  const skill = Math.max(0, ...(steer.skills ?? []).map(s => p.skills[s] ?? 0))
  let gain = roll(0, 3) + drive(p) / 30 + (serves ? 1.5 : 0) + skill / 50 + (leansOn[aim.family]?.(p, steer) ?? 0)
  if (p.memories?.includes('boosted')) gain += 4
  if (p.memories?.includes('sabotaged')) gain -= 8
  if (chance(0.1 + (steer.risk ?? 30) / 800)) gain -= roll(4, 10)
  return Math.round(p.age < 18 ? gain / 2 : gain)
}

/** Timeline lines for reaching each stage. They never name the aim: the agenda stays hidden until confirmed. */
const stageNotes = ['Took a first real step toward a long-held dream', 'Came within sight of a long-held dream', 'Reached a long-held dream']

function reach(t: Turn, aim: Aim, stage: number) {
  const p = t.p
  const text = stageNotes[stage - 1]
  // Each stage counts once per agenda, even after slipping back and climbing again.
  if (p.timeline.some(e => e.milestone && e.text === text && e.age >= p.agenda!.since)) return
  note(t, stage === 3 ? '🌟' : '⭐', text, true)
  cheer(t, stage === 3 ? roll(8, 12) : roll(5, 8))
  if (aim.id === 'live-abroad' && stage === 2 && p.agenda!.place) note(t, '✈️', `Moved to ${p.agenda!.place}`)
  if (stage < 3) return
  hear(t, '🌟', `${givenOf(p)} made it`, `After years of trying, ${p.name} got what ${pronouns(p).they} wanted most.`, 3)
  if (aim.id === 'early-retirement' && p.status === 'working' && !p.groups?.includes('work')) retire(t)
}

/**
 * The agenda's year: progress moves, a new stage is celebrated, a deadline may pass, and a dream
 * that has gone nowhere for years (or can never open up) may be given up for a new one.
 */
function agendaYear(t: Turn, before: number) {
  const {p, l, steer} = t
  const agenda = p.agenda
  const aim = aimOf(p)
  if (!agenda || !aim) return
  agenda.progress = clamp(agenda.progress + progressGain(t, aim))
  // A move abroad waits for adulthood, and for the player when they are partners (it shows up as pressure instead).
  if (steer.abroad && (partnerRoles.includes(p.role) || p.age < 18)) agenda.progress = Math.min(agenda.progress, 54)
  const stage = agendaStage(p, l)
  if (stage > before) reach(t, aim, stage)
  // Most of the way there is a quiet contentment.
  else if (stage >= 2) t.mood += 1
  if (agenda.deadline !== undefined && p.age >= agenda.deadline) {
    delete agenda.deadline
    if (stage < 3) {
      note(t, '⌛', `Turned ${p.age} still short of a long-held hope`)
      t.mood -= roll(10, 16)
      t.strain += 8
      if (chance(0.35 * (1.2 - agenda.drive / 100))) return redraw(l, p, 'The deadline came and went.')
    }
  }
  // Giving up is for a dream that never got going, and a career dream ends with work itself.
  if (stage > 0 || p.age < 18 || p.status === 'student' || (aim.family === 'career' && p.status === 'retired')) return
  if (p.timeline.some(e => e.milestone && stageNotes.includes(e.text) && e.age >= agenda.since)) return
  const years = p.age - Math.max(agenda.since, 18)
  // A career that no school can open (it needs more smarts than they have) is given up sooner.
  const dreams = aim.family === 'career' ? dreamsOf(steer) : []
  const blocked = dreams.length > 0 && !dreams.some(d => qualifies(p, d) || schoolGap(p, d))
  if ((blocked && years >= 3 && chance(0.3)) || (years >= 6 && chance(0.12 * (1.2 - agenda.drive / 100)))) {
    redraw(l, p, blocked ? 'It was never going to open up.' : 'It stopped feeling possible.')
    t.mood -= 3
  } else if (years >= 6) t.mood -= 2
}

// ── Stat drift ──────────────────────────────────────────────────────────

/** Where stress settles: higher in senior or dangerous jobs and while looking for work. */
function stressTarget(p: Person): number {
  if (p.career) return 30 + 4 * Math.min(p.career.level, 4) + (trackByName.get(p.career.track)?.danger ? 6 : 0)
  return {child: p.age < 12 ? 10 : 20, student: 32, looking: 42, homemaker: 28, retired: 15, working: 30}[p.status]
}

/**
 * Health fades past 60 and recovers when young; happiness settles near 56, moved by what happened
 * (progress, setbacks) and how life is going (the dream, love, wealth, work, stress, health); stress follows the
 * job; karma follows what they do; looks fade slowly past 40.
 */
function drift(t: Turn) {
  const p = t.p
  const s = p.stats
  bump(p, 'health', p.age > 60 ? -roll(0, 2) : roll(-1, 1) + (s.health < 70 ? roll(1, 3) : 0))
  if (t.health < 50 && s.health >= 50) note(t, '💪', `Back on ${pronouns(p).their} feet after a hard spell`)
  const love = p.love.status === 'divorced' || p.love.status === 'widowed' ? -1 : 0
  const hardship = (p.status === 'looking' ? -3 : 0) + (s.stress > 60 ? -2 : 0) + (s.health < 40 ? -2 : 0)
  bump(p, 'happiness', roll(-3, 3) + Math.round((56 - s.happiness) / 12) + Math.round((p.wealth - 2) * 0.7) + love + hardship + t.mood)
  bump(p, 'stress', roll(-2, 2) + Math.round((stressTarget(p) - s.stress) / 5) + t.strain)
  bump(p, 'karma', Math.round((50 - s.karma) / 25) + (p.career?.track === 'Underworld' ? -2 : 0) + (aimOf(p)?.family === 'cause' ? 1 : 0))
  bump(p, 'discipline', roll(-1, 1))
  if (p.age > 40 && chance(p.age > 65 ? 0.5 : 0.25)) bump(p, 'looks', -1)
  if (p.age > 75 && chance(0.2)) bump(p, 'smarts', -1)
}
