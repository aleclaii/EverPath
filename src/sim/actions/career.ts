import {countries} from '../../data/countries.ts'
import {schools, tracks, type Track} from '../../data/careers.ts'
import {applyEffects, train} from '../effects.ts'
import {findKit} from '../../data/workProjects.ts'
import {boss, leaveJob, startJob, team, workOn, workUnits} from '../work.ts'
import {currentTrack, degreeRank, formatMoney, hasLicense, isAdult, jobTitle, salary} from '../queries.ts'
import {clamp} from '../random.ts'
import {inGroup, unlimited, type ActionSource} from './action.ts'

const work = inGroup('Work', 'Career')
const yourJob = inGroup('Your job', 'Career')

/** What sets a career apart on the job board. */
const traits = (track: Track) => [
  track.star ? ' · 🌟 pay grows with fame' : '',
  track.climb && track.climb > 1 ? ' · 🧗 hard to climb' : '',
  track.danger ? ' · ⚠️ dangerous' : '',
  track.legalRisk ? ' · ⚖️ legal risk' : '',
  track.pension ? ' · 🏛️ strong pension' : '',
  ` · uses ${track.talent}`,
].join('')

export const careerActions: ActionSource = l => {
  const job = l.job
  if (job) {
    const kit = findKit(job.track)!
    const out = [
      work({
        id: 'work', name: `Work on the ${kit.noun}`, description: `Push ${job.project.name} toward its next milestone.`, icon: 'briefcase', emoji: job.project.emoji,
        run: () => {
          const units = workUnits(l)
          applyEffects(l, {discipline: 2, stress: 3})
          train(l, currentTrack(l)!.talent, 2)
          if (!units) return 'You were too burned out to get anything done. Rest, or your stress will keep getting in the way.'
          return workOn(l, units)
        },
      }),
      work({
        id: 'work-special', name: kit.special.name, description: kit.special.description, icon: 'briefcase', emoji: kit.special.emoji,
        run: () => {
          applyEffects(l, kit.special.effects ?? {})
          if (kit.special.team) for (const p of team(l)) p.bond = clamp(p.bond + 2)
          return workOn(l, 1)
        },
      }),
      yourJob({
        id: 'resign', emoji: '📤', name: 'Resign from your job', description: `Leave ${job.company}.`, icon: 'door', limit: unlimited,
        run: () => {
          const title = jobTitle(l)
          const company = job.company
          leaveJob(l)
          return `You resigned as ${title} at ${company}.`
        },
      }),
    ]
    if (l.age >= 60) out.push(yourJob({
      id: 'retire', emoji: '🏖️', name: 'Retire', description: 'Receive an annual pension.', icon: 'sun', limit: unlimited,
      run: () => {
        l.pension = Math.round(salary(l) * (currentTrack(l)!.pension ?? 0.4))
        leaveJob(l)
        l.retired = true
        return `You retired with an annual pension of ${formatMoney(l, l.pension)}.`
      },
    }))
    return out
  }

  if (!isAdult(l) || l.enrolled) return []
  return tracks.map(track => {
    const required = schools.find(s => s.stage === track.degree)
    const locked =
      required && degreeRank(l.degree) < degreeRank(required.stage) ? `Requires ${required.label}.`
      : l.stats.smarts < track.skill ? `Requires ${track.skill} smarts.`
      : l.record && track.cleanRecord ? 'Requires a clear legal record.'
      : track.license && !hasLicense(l, track.license) ? `Requires a ${track.license} license.`
      : ''
    return work({
      id: 'job-' + track.name, name: track.ranks[0], icon: 'briefcase', emoji: findKit(track.name)?.emoji[0], locked, limit: unlimited,
      description: `${track.name} · ${formatMoney(l, track.salary * countries[l.country].wages)} to ${formatMoney(l, track.top * countries[l.country].wages)}/yr${traits(track)}`,
      run: () => {
        startJob(l, track.name)
        l.careers.push(jobTitle(l))
        return `You started as ${jobTitle(l)} at ${l.job!.company}. Your boss is ${boss(l)!.name}, and your first ${findKit(track.name)!.noun} is ${l.job!.project.emoji} ${l.job!.project.name}.`
      },
    })
  })
}
