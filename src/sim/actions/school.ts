import {colleges} from '../../data/school.ts'
import {findPartTimeJob, partTimeJobs} from '../../data/jobs.ts'
import {findClub} from '../../data/clubs.ts'
import {applyEffects, trainAll} from '../effects.ts'
import {parents} from '../people.ts'
import {formatMoney, isAdult, isStudent, nextSchool} from '../queries.ts'
import {chance, clamp} from '../random.ts'
import {scheduleBlocker} from '../schedule.ts'
import {clubOffer, joinClub, leaveClub, leaveSchoolLife, memberOf, schoolStage, shiftGrades, startClass} from '../school.ts'
import type {Life} from '../types.ts'
import {bind, inGroup, unlimited, usesThisYear, type Action, type ActionSource, type ActionSpec} from './action.ts'

const school = inGroup('Education')
const clubs = inGroup('Clubs', 'Education')
const partTime = inGroup('Part-time work', 'Career')

export const schoolActions: ActionSource = l => {
  const out: ActionSpec[] = []
  if (isStudent(l)) {
    out.push(
      school({
        id: 'study', emoji: '📚', name: 'Study harder', description: 'Improve grades and build discipline.', icon: 'book',
        run: () => {
          shiftGrades(l, 8)
          applyEffects(l, {smarts: 3, discipline: 3, stress: 2})
          return `Focused study raised your academic performance to ${l.grade}%.`
        },
      }),
      school({
        id: 'skip', emoji: '🙈', name: 'Skip a class', description: 'Trade academic performance for a free afternoon. You might get caught.', icon: 'sun',
        run: () => {
          shiftGrades(l, -7)
          applyEffects(l, {happiness: 3, discipline: -3, popularity: 1})
          if (!schoolStage(l) || !chance(0.3)) return 'A free afternoon felt good, but your grades slipped.'
          l.detentions++
          l.thisYear.push('detention')
          if (usesThisYear(l, 'detention') >= 3) {
            shiftGrades(l, -6)
            applyEffects(l, {stress: 8, happiness: -5})
            for (const p of parents(l)) p.bond = clamp(p.bond - 6)
            return 'You were caught skipping again and suspended for three days. Your parents were not impressed.'
          }
          applyEffects(l, {stress: 3})
          return 'A teacher spotted you leaving. You spent Friday afternoon in detention.'
        },
      }),
    )
    if (l.age >= 16) out.push(school({
      id: 'drop', emoji: '🚪', name: 'Leave school', description: 'End your current enrollment.', icon: 'door', limit: unlimited,
      run: () => {
        if (!l.enrolled) l.dropped = true
        Object.assign(l, {enrolled: '', yearsLeft: 0})
        leaveSchoolLife(l, 'Leaving school meant leaving your clubs too.')
        return 'You left school to choose a different path.'
      },
    }))
  }

  if (isAdult(l) && l.dropped && !l.enrolled) out.push(school({
    id: 'diploma', emoji: '📜', name: 'Finish a school equivalency', description: 'Earn access to higher education.', icon: 'grad', cost: 120, limit: unlimited,
    run: () => {
      l.dropped = false
      l.grade = Math.max(60, l.grade)
      return 'You completed your equivalency qualification.'
    },
  }))

  if ((l.age === 17 || l.age === 18) && !l.dropped && !l.enrolled && !l.degree) out.push(school({
    id: 'apply', emoji: '📝', name: 'Apply to colleges', description: 'Grades, clubs, skills and reputation all count.', icon: 'grad', limit: 1,
    run: () => {
      const score = collegeScore(l)
      const accepted = colleges.filter(c => score >= c.minScore)
      l.college = accepted[0].name
      applyEffects(l, {stress: 3})
      return `Admissions letters arrived. Accepted: ${accepted.map(c => c.name.toLowerCase()).join(', ')}. You'll attend ${l.college.toLowerCase()} if you enroll.`
    },
  }))

  const next = nextSchool(l)
  if (isAdult(l) && !l.enrolled && !l.dropped && !l.job && next) {
    const college = next.stage === 'University' ? colleges.find(c => c.name === l.college) : undefined
    for (const major of next.majors) out.push(school({
      id: 'degree-' + major, name: 'Study ' + major, icon: 'grad', emoji: majorEmoji[major] ?? '🎓', limit: unlimited,
      description: `${college?.name ?? next.stage} · ${next.years} years`,
      locked: l.grade < 50 ? 'Requires 50% academic performance.' : '',
      run: () => {
        Object.assign(l, {enrolled: next.stage, major, yearsLeft: next.years})
        startClass(l, 'Professor')
        const fee = next.scholarship && l.scholarship ? 0 : Math.round(next.tuition * (college?.tuition ?? 1))
        l.debt += fee
        if (college) applyEffects(l, {smarts: college.smarts})
        return `You enrolled in ${(college?.name ?? next.stage).toLowerCase()} to study ${major}. ` +
          (fee ? `Tuition added ${formatMoney(l, fee)} in student loans.` : 'Your scholarship covered tuition.')
      },
    }))
  }
  return out
}

/** Admissions score out of about 100. */
export function collegeScore(l: Life) {
  const clubPoints = Math.min(15, l.clubs.length * 4 + l.clubs.filter(c => c.captain).length * 4)
  const skillPoints = Math.min(10, Object.values(l.skills).reduce((sum, v) => sum + (v ?? 0), 0) / 25)
  return Math.round(l.grade * 0.7 + clubPoints + skillPoints + l.popularity * 0.05)
}

/** The "Join a club" tile, which opens the club picker, and a "Leave" action per club. */
export const clubActions: ActionSource = l => {
  if (!isStudent(l) || l.age < 5) return []
  const out: ActionSpec[] = [clubs({
    id: 'club', emoji: '🏅', name: 'Join a club', description: 'Pick from this year’s clubs and teams.', icon: 'people', limit: unlimited, opens: 'clubs',
    run: () => '',
  })]
  for (const membership of l.clubs) {
    const club = findClub(membership.id)
    if (club) out.push(clubs({
      id: 'leave-' + club.id, emoji: '👋', name: 'Leave ' + club.name, description: `Free up ${club.hours} hours a week.`, icon: 'door', limit: unlimited,
      run: () => {
        leaveClub(l, club.id)
        return `You left ${club.name} and freed up ${club.hours} hours a week.`
      },
    }))
  }
  return out
}

/** This year's club offer, as actions for the club picker. */
export function clubChoices(l: Life): Action[] {
  if (!isStudent(l) || l.age < 5) return []
  return clubOffer(l).map(club => bind(l, clubs({
    id: 'join-' + club.id, name: club.name, icon: 'people', emoji: club.emoji, limit: unlimited,
    description: `${club.category} · ${club.hours} h/week`,
    locked: memberOf(l, club.id) ? 'You are already a member.' : scheduleBlocker(l, club.hours),
    run: () => {
      const members = joinClub(l, club)
      return `You joined ${club.name}. ${members.slice(0, 2).map(p => p.name).join(' and ')} showed you the ropes.`
    },
  })))
}

/** Degree subjects; others fall back to a mortarboard. */
const majorEmoji: Record<string, string> = {Arts: '🎭', Science: '🔬', Business: '📈'}

export const partTimeActions: ActionSource = l => {
  if (l.age < 11 || l.job || l.sentence) return []
  if (l.partTime) {
    const job = findPartTimeJob(l.partTime.id)
    return [partTime({
      id: 'quit-part-time', emoji: '🚪', name: 'Quit your job as ' + job.name.toLowerCase(), description: `Free up ${job.hours} hours a week.`, icon: 'door', limit: unlimited,
      run: () => {
        l.partTime = null
        return `You handed in your notice as ${job.name.toLowerCase()}.`
      },
    })]
  }
  return partTimeJobs.filter(j => l.age >= j.minAge - 1).map(job => partTime({
    id: 'part-time-' + job.id, name: job.name, icon: 'briefcase', emoji: job.emoji, limit: unlimited,
    description: `${job.hours} h/week · ${formatMoney(l, job.pay)}/hour`,
    locked: l.age < job.minAge ? `Opens at age ${job.minAge}.`
      : job.smarts && l.stats.smarts < job.smarts ? `Requires ${job.smarts} smarts.`
      : job.skill && (l.skills[job.skill[0]] ?? 0) < job.skill[1] ? `Requires ${job.skill[1]} ${job.skill[0]}.`
      : scheduleBlocker(l, job.hours),
    run: () => {
      l.partTime = {id: job.id, since: l.age}
      applyEffects(l, {discipline: 2})
      if (job.id === 'counselor') trainAll(l, {leadership: 3})
      return `You were hired as a ${job.name.toLowerCase()}, working ${job.hours} hours a week.`
    },
  }))
}

