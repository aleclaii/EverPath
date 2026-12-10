import {raiseTension, release} from './director.ts'
import {log, transfer} from './effects.ts'
import {findTrack, formatMoney, jobTitle, salary} from './queries.ts'
import {chance, roll} from './random.ts'
import {knobs} from './tone.ts'
import type {Life} from './types.ts'
import {remember} from './cast.ts'
import {giveCareer} from './sheet.ts'
import {boss, leaveJob, letGo, pointsNeeded, talentNeeded, team} from './work.ts'

/** Whether a recession is on. */
export const inDownturn = (l: Life) => l.economy.downturn > 0

/** Whether the journal has an entry with this title from the last `years` years. */
export const recently = (l: Life, title: string, years = 2) => l.entries.some(e => e.title === title && e.age > l.age - years)

/**
 * This year's chance of being laid off: only in a downturn, by how exposed the career is
 * (`layoff` in data/careers.ts), halved for someone the boss rates highly, times the tone.
 */
export function layoffChance(l: Life) {
  if (!l.job || !inDownturn(l)) return 0
  const exposure = findTrack(l.job.track).layoff ?? 1
  return 0.1 * exposure * knobs(l).setbacks * ((boss(l)?.bond ?? 50) >= 70 ? 0.5 : 1)
}

/** Lose the job in a downturn, with a quarter of a year's salary as severance. */
export function layOff(l: Life) {
  const pay = Math.round(salary(l) * 0.25)
  const title = jobTitle(l)
  const company = l.job!.company
  transfer(l, pay, 'Severance')
  leaveJob(l)
  log(l, 'Career', 'Laid off', `${company} cut jobs and let you go as ${title}, with ${formatMoney(l, pay)} in severance.`)
  release(l)
}

/** The economy's year: a recession may start or end, and in one, jobs may be cut. */
export function economyYear(l: Life) {
  if (inDownturn(l)) {
    l.economy.downturn--
    if (!inDownturn(l)) log(l, 'Finances', 'The economy recovers', 'The recession is over. Hiring picks up and bonuses return to normal.')
  } else if (chance(0.08 * knobs(l).setbacks)) {
    l.economy.downturn = roll(1, 3)
    log(l, 'Finances', 'A downturn', 'A recession has begun. Companies are cutting costs, and some jobs are at risk.')
    raiseTension(l, 20)
  }
  if (l.job && !l.sentence && !l.retired && chance(layoffChance(l))) layOff(l)
}

/** The promotion goes to a coworker: the player keeps 60% of the points needed, and the coworker becomes a rival. */
export function passOver(l: Life) {
  const job = l.job!
  const winner = [...team(l)].sort((a, b) => a.bond - b.bond)[0]
  job.points = Math.round(pointsNeeded(job) * 0.6)
  remember(winner, 'rival')
  giveCareer(winner, job.track, job.level + 1)
  log(l, 'Career', 'Passed over', `${boss(l)?.name ?? 'Management'} gave the promotion to ${winner.name} instead of you. Getting on better with your boss would help next time.`)
  raiseTension(l, 20)
}

/**
 * The yearly review: a job held for at least a year with no project finished since the last
 * review, under a boss who rates the player below 35, brings a warning, then the sack.
 */
export function reviewYear(l: Life) {
  const job = l.job
  if (!job || l.sentence) return
  const due = job.years >= 1 && job.finished === job.reviewed && (boss(l)?.bond ?? 50) < 35
  job.reviewed = job.finished
  if (!due || !chance(Math.min(1, knobs(l).setbacks))) return
  if (job.warned) {
    // A deadline warning given this same year still promises the player one more year.
    if (l.entries.some(e => e.age === l.age && e.title === 'A final warning')) return
    return letGo(l, 'After another year with nothing finished')
  }
  job.warned = true
  log(l, 'Career', 'A poor review', `${boss(l)?.name ?? 'Your boss'} gave you a poor review: nothing finished this year. Another year like it and you're out.`)
  raiseTension(l, 15)
}

/** The work panel's notice after either kind of warning: both a missed deadline and an empty year end the job. */
export function finalWarning(l: Life) {
  return l.job?.warned ? 'Final warning: miss another deadline, or go a year without finishing a project, and you could be let go.' : null
}

/** Lines for the work panel that explain the setbacks the player faces now. */
export function setbackNotes(l: Life) {
  const notes: {emoji: string; text: string}[] = []
  const job = l.job
  if (job && (boss(l)?.bond ?? 50) < 40) notes.push({emoji: '👔', text: 'Your boss rates you poorly, so a promotion may go to someone else'})
  if (job && job.level < findTrack(job.track).ranks.length - 1) {
    const talent = findTrack(job.track).talent
    const needed = talentNeeded(job)
    if ((l.skills[talent] ?? 0) < needed) notes.push({emoji: '🧱', text: `Next rank needs ${talent} ${needed}`})
  }
  if (inDownturn(l)) notes.push({emoji: '📉', text: `Downturn: ${l.economy.downturn} more ${l.economy.downturn === 1 ? 'year' : 'years'}. Layoffs are likelier and bonuses smaller`})
  return notes
}
