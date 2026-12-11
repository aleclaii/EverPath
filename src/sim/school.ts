import {clubs, clubsOfferedPerYear, findClub, type Club} from '../data/clubs.ts'
import {classSize, letterGrade, schoolStages, subjectSkills} from '../data/school.ts'
import {applyEffects, log, train} from './effects.ts'
import {inGroup, newcomer} from './people.ts'
import {giveCareer} from './sheet.ts'
import {chance, clamp, roll, sample, seeded} from './random.ts'
import type {Life} from './types.ts'

/** The school the player attends at their age, if they are in school (not university, and not while in custody). */
export function schoolStage(l: Life) {
  if (l.dropped || l.enrolled || l.sentence) return undefined
  return schoolStages.find(s => l.age >= s.fromAge && l.age <= s.toAge)
}

// ── Grades ──────────────────────────────────────────────────────────────

/** Start the subjects of the current stage near the player's overall grade. */
export function startSubjects(l: Life) {
  const stage = schoolStage(l)
  l.subjects = {}
  for (const subject of stage?.subjects ?? []) l.subjects[subject] = clamp(l.grade + roll(-8, 8))
  syncGrade(l)
}

function syncGrade(l: Life) {
  const values = Object.values(l.subjects)
  if (values.length) l.grade = clamp(values.reduce((a, b) => a + b, 0) / values.length)
}

/** Change grades: one subject, or all of them (falling back to the overall grade outside school). */
export function shiftGrades(l: Life, delta: number, subject?: string) {
  const names = Object.keys(l.subjects)
  if (!names.length) {
    l.grade = clamp(l.grade + delta)
    return
  }
  for (const name of subject ? [subject] : names) l.subjects[name] = clamp(l.subjects[name] + delta)
  syncGrade(l)
}

export const weakestSubject = (l: Life) => Object.entries(l.subjects).sort((a, b) => a[1] - b[1])[0]?.[0]

/** Yearly grade drift for each subject, helped by discipline and related skills. */
export function gradeYear(l: Life) {
  const names = Object.keys(l.subjects)
  if (!names.length) return shiftGrades(l, roll(-3, 3) + (l.stats.discipline > 65 ? 2 : 0))
  for (const name of names) {
    const skill = l.skills[subjectSkills[name]] ?? 0
    l.subjects[name] = clamp(l.subjects[name] + roll(-4, 3) + (l.stats.discipline > 65 ? 2 : 0) + (skill >= 40 ? 2 : 0))
  }
  syncGrade(l)
}

export function reportCard(l: Life) {
  const ranked = Object.entries(l.subjects).sort((a, b) => b[1] - a[1])
  if (!ranked.length) return
  const [best, worst] = [ranked[0], ranked.at(-1)!]
  log(l, 'Education', 'Report card',
    `Your report card: overall ${letterGrade(l.grade)} (${l.grade}%). Best subject: ${best[0]} (${letterGrade(best[1])}). ` +
    (worst[1] < best[1] ? `Needs work: ${worst[0]} (${letterGrade(worst[1])}).` : 'Straight across the board.'))
}

// ── Class ───────────────────────────────────────────────────────────────

/** Leave the current class. Classmates and teachers who aren't friends and share nothing else are forgotten. */
export function leaveClass(l: Life) {
  for (const p of inGroup(l, 'class')) p.groups = p.groups!.filter(g => g !== 'class')
  l.family = l.family.filter(p => !(['Classmate', 'Teacher'].includes(p.role) && !p.groups?.length))
}

/** The name shown for the player's class: their school, or their college while enrolled. */
export function classLabel(l: Life): string | undefined {
  return schoolStage(l)?.name ?? (l.enrolled ? l.college || l.enrolled : undefined)
}

/** A new class with a teacher, for a new school stage. Friends of the same age may end up in it too. */
export function startClass(l: Life, teacherTitle?: string) {
  leaveClass(l)
  for (let i = 0; i < classSize; i++) {
    const classmate = newcomer(l, 'Classmate', l.age)
    classmate.bond = roll(35, 60)
    classmate.groups = ['class']
    l.family.push(classmate)
  }
  for (const friend of l.family.filter(p => p.role === 'Friend' && p.alive && Math.abs(p.age - l.age) <= 1)) {
    if (chance(0.5)) friend.groups = [...(friend.groups ?? []), 'class']
  }
  hireTeacher(l, teacherTitle)
}

/** A new teacher for the player's class. `title` replaces the job title (Professor at university). */
function hireTeacher(l: Life, title?: string) {
  const teacher = newcomer(l, 'Teacher', roll(26, 60))
  Object.assign(teacher, {bond: roll(45, 65), groups: ['class']})
  giveCareer(teacher, 'Education', 1)
  if (title) teacher.occupation = title
  l.family.push(teacher)
}

/** A class whose teacher has died gets a new one, a professor at university. Runs after the year's deaths. */
export function keepTeacher(l: Life) {
  const members = inGroup(l, 'class')
  if (!classLabel(l) || !members.length || members.some(p => p.role === 'Teacher')) return
  hireTeacher(l, l.enrolled ? 'Professor' : undefined)
}

// ── Clubs ───────────────────────────────────────────────────────────────

/** This year's club offer: the same 20 clubs until the player ages up. */
export function clubOffer(l: Life): Club[] {
  const open = clubs.filter(c => l.age >= c.minAge)
  return sample(open, clubsOfferedPerYear, seeded(l.id + ':' + l.age)).sort((a, b) => a.category.localeCompare(b.category) || a.name.localeCompare(b.name))
}

export const memberOf = (l: Life, clubId: string) => l.clubs.some(c => c.id === clubId)

/** Join a club with a few classmates and some new faces. */
export function joinClub(l: Life, club: Club) {
  l.clubs.push({id: club.id, since: l.age, captain: false})
  const group = 'club:' + club.id
  for (const classmate of sample(inGroup(l, 'class').filter(p => p.role !== 'Teacher'), roll(1, 2))) classmate.groups!.push(group)
  for (let i = roll(3, 5); i > 0; i--) {
    const member = newcomer(l, 'Clubmate', Math.max(5, l.age + roll(-1, 1)))
    member.bond = roll(40, 60)
    member.groups = [group]
    l.family.push(member)
  }
  return inGroup(l, group)
}

export function leaveClub(l: Life, clubId: string) {
  l.clubs = l.clubs.filter(c => c.id !== clubId)
  const group = 'club:' + clubId
  for (const p of inGroup(l, group)) p.groups = p.groups!.filter(g => g !== group)
  l.family = l.family.filter(p => !(p.role === 'Clubmate' && !p.groups?.length))
}

export function leaveAllClubs(l: Life) {
  for (const c of [...l.clubs]) leaveClub(l, c.id)
}

const competitive = ['Sports', 'Academic', 'Performing arts', 'Writing & debate', 'Technology', 'Music']

/** A year of club life: effects, practice, captaincies and competitions. */
export function clubYear(l: Life) {
  for (const membership of l.clubs) {
    const club = findClub(membership.id)
    if (!club) continue
    applyEffects(l, club.effects)
    train(l, club.skill, roll(4, 9) + (l.stats.discipline > 60 ? 2 : 0))
    if (club.category === 'Academic') shiftGrades(l, 1)
    const skill = l.skills[club.skill] ?? 0
    if (!membership.captain && l.age - membership.since >= 2 && skill >= 55 && chance(0.5)) {
      membership.captain = true
      applyEffects(l, {popularity: 5, happiness: 4})
      log(l, 'Education', 'Named captain', `Your ${club.name.toLowerCase()} group chose you as its captain.`)
    } else if (competitive.includes(club.category) && chance(0.1 + skill / 400)) {
      applyEffects(l, {popularity: 4, happiness: 4})
      log(l, 'Education', 'A big win', `${club.name} took first place at the regional competition. You played your part.`)
    }
  }
}

/** Clubs and class end when the player leaves school. */
export function leaveSchoolLife(l: Life, reason: string) {
  if (l.clubs.length) log(l, 'Education', 'Hanging up the jersey', reason)
  leaveAllClubs(l)
  leaveClass(l)
  l.subjects = {}
}
