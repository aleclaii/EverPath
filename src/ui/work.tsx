import {findKit} from '../data/workProjects.ts'
import {available} from '../sim/actions/index.ts'
import {currentTrack} from '../sim/queries.ts'
import type {Life} from '../sim/types.ts'
import {bonusMet, boss, pointsNeeded, progress, projectPoints, team, teamMood} from '../sim/work.ts'
import type {NavItem} from './components.tsx'
import {Icon} from './Icon.tsx'
import {namePreview} from './people.tsx'
import {capitalize} from './theme.ts'

const due = (years: number) => years <= 1 ? 'Due at your next birthday' : `Due in ${years} years`

/** Promotion points toward the next rank, and how the boss and team feel. */
export function PromotionPanel({l}: {l: Life}) {
  const job = l.job!
  const ranks = currentTrack(l)!.ranks
  const top = job.level >= ranks.length - 1
  const needed = pointsNeeded(job.level)
  return (
    <section className="panel details-panel work-panel">
      <h2>Promotion</h2>
      <div className="work-meter">
        <span>{top ? 'Top of the ladder' : `Next: ${ranks[job.level + 1]}`}</span>
        <b>{top ? `${job.points} points` : `${Math.min(job.points, needed)} / ${needed} points`}</b>
      </div>
      <div className="track"><i style={{width: (top ? 100 : Math.min(100, job.points / needed * 100)) + '%'}} /></div>
      {!top && job.points >= needed && <p>Your promotion comes through at your next birthday.</p>}
      <div className="work-mood">
        <div><small>Boss</small><b>{boss(l)?.bond ?? '—'}{boss(l) ? '%' : ''}</b></div>
        <div><small>Team</small><b>{teamMood(l)}%</b></div>
        <div><small>Finished</small><b>{job.finished}</b></div>
      </div>
      {job.warned && <p className="notice"><Icon name="alert" size={15} /> Final warning: miss one more deadline and you could be let go.</p>}
    </section>
  )
}

/** The current project: milestones, deadline, bonus objective and what it is worth. */
export function ProjectCard({l}: {l: Life}) {
  const job = l.job!
  const project = job.project
  const {done, total} = progress(project)
  const kit = findKit(job.track)!
  return (
    <section className="panel details-panel project-card">
      <div className="project-head">
        <span className="project-emoji" aria-hidden="true">{project.emoji}</span>
        <div><small>Current {kit.noun} · {due(project.yearsLeft)}</small><h2>{project.name}</h2></div>
      </div>
      <ol className="milestones">
        {project.steps.map((step, i) => (
          <li key={step} className={i < project.step ? 'done' : i === project.step ? 'current' : ''}>
            <Icon name={i < project.step ? 'check' : 'right'} size={14} />
            <span>{step}</span>
            {i === project.step && <small>{project.work} of {project.perStep}</small>}
          </li>
        ))}
      </ol>
      <div className="track"><i style={{width: done / total * 100 + '%'}} /></div>
      {project.bonus && (
        <p className={'project-bonus' + (bonusMet(l) ? ' met' : '')}>
          <Icon name={bonusMet(l) ? 'check' : 'star'} size={14} /> Bonus: {project.bonus.text}
          {project.bonus.kind === 'team' && ` (${new Set(project.helpers).size} of ${project.bonus.count ?? 2})`}
        </p>
      )}
      <p>Worth about {projectPoints(l)} points if you finished it today.</p>
    </section>
  )
}

/** The button to the team page. */
export function teamItems(l: Life): NavItem[] {
  if (!l.job) return []
  const people = [boss(l), ...team(l)].filter(p => !!p)
  return [{emoji: '👥', title: 'Your team', page: {kind: 'group', group: 'work'}, detail: `${capitalize(l.job.company)} · ${namePreview(people.map(p => p.name))}`}]
}

/** The button to the job board, while the player can look for a job. */
export function jobBoardItems(l: Life): NavItem[] {
  const jobs = available(l, 'Career').filter(a => a.id.startsWith('job-'))
  if (!jobs.length) return []
  return [{emoji: '📋', title: 'Job board', page: {kind: 'jobs'}, detail: `${jobs.filter(a => !a.reason).length} of ${jobs.length} careers open to you`}]
}
