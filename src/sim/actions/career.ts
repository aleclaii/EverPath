import {countries} from '../../data/countries.ts'
import {schools, tracks} from '../../data/careers.ts'
import {applyEffects} from '../effects.ts'
import {newcomer} from '../people.ts'
import {degreeRank, formatMoney, isAdult, jobTitle, salary} from '../queries.ts'
import {clamp} from '../random.ts'
import {inGroup, unlimited, type ActionSource} from './action.ts'

const work = inGroup('Work', 'Career')

export const careerActions: ActionSource = l => {
  const job = l.job
  if (job) {
    const out = [
      work({
        id: 'work', name: 'Work on a project', description: 'Raise your performance toward promotion.', icon: 'briefcase',
        run: () => {
          job.performance = clamp(job.performance + 12)
          applyEffects(l, {discipline: 2, stress: 4})
          return 'You completed a demanding project and raised your performance.'
        },
      }),
      work({
        id: 'resign', name: 'Resign from your job', description: 'Leave your current position.', icon: 'door', limit: unlimited,
        run: () => {
          const title = jobTitle(l)
          l.job = null
          return `You resigned as ${title}.`
        },
      }),
    ]
    if (l.age >= 60) out.push(work({
      id: 'retire', name: 'Retire', description: 'Receive an annual pension.', icon: 'sun', limit: unlimited,
      run: () => {
        l.pension = Math.round(salary(l) * 0.4)
        l.job = null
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
      : ''
    return work({
      id: 'job-' + track.name, name: track.ranks[0], icon: 'briefcase', locked, limit: unlimited,
      description: `${track.name} · ${formatMoney(l, track.salary * countries[l.country].wages)}/yr`,
      run: () => {
        l.job = {track: track.name, level: 0, years: 0, performance: 52}
        l.retired = false
        l.partTime = null
        l.careers.push(jobTitle(l))
        const colleague = newcomer(l, 'Colleague', l.age)
        l.family.push(colleague)
        return `You started as ${jobTitle(l)} and met your colleague ${colleague.name}.`
      },
    })
  })
}
