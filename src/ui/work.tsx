import {finalWarning, setbackNotes} from '../sim/setbacks.ts'
import {findKit} from '../data/workProjects.ts'
import {available} from '../sim/actions/index.ts'
import {currentTrack, starPay} from '../sim/queries.ts'
import type {Life} from '../sim/types.ts'
import {bonusMet, boss, fameNeeded, pointsNeeded, progress, projectPoints, team, teamMood, workUnits} from '../sim/work.ts'
import {Label, Meter, type NavItem} from './components.tsx'
import {Icon} from './Icon.tsx'
import {namePreview} from './people.tsx'
import {capitalize} from './theme.ts'

const due = (years: number) => years <= 1 ? 'Due at your next birthday' : `Due in ${years} years`

/** Promotion points toward the next rank, and how the boss and team feel. */
export function PromotionPanel({l}: {l: Life}) {
  const job = l.job!
  const track = currentTrack(l)!
  const ranks = track.ranks
  const manager = boss(l)
  const top = job.level >= ranks.length - 1
  const needed = pointsNeeded(job)
  return (
    <section className="panel details-panel work-panel">
      <h2><Label text="Promotion" /></h2>
      <div className="work-meter">
        <span>{top ? 'Top of the ladder' : `Next: ${ranks[job.level + 1]}`}</span>
        <b>{top ? `${job.points} points` : `${Math.min(job.points, needed)} / ${needed} points`}</b>
      </div>
      <div className="track"><i style={{width: (top ? 100 : Math.min(100, job.points / needed * 100)) + '%'}} /></div>
      {!top && fameNeeded(job) > l.fame && <p><span aria-hidden="true">🌟</span> {ranks[job.level + 1]} also needs more fame: reach the mark on the fame bar.</p>}
      {!top && job.points >= needed && l.fame >= fameNeeded(job) && <p><span aria-hidden="true">🎉</span> Your promotion comes through at your next birthday.</p>}
      <div className="work-mood">
        <div><small><Label text="Boss" /></small>{manager ? <Meter label="Boss" value={manager.bond} tone="bond" /> : <b>—</b>}</div>
        <div><small><Label text="Team" /></small><Meter label="Team" value={teamMood(l)} tone="bond" /></div>
        <div><small><Label text="Finished" /></small><b>{job.finished}</b></div>
      </div>
      {(track.star || fameNeeded(job) > 0) && (
        <div className="work-fame"><small><Label text="Fame" /></small><Meter label="Fame" value={l.fame} tone="fame" mark={!top && fameNeeded(job) > 0 ? fameNeeded(job) : undefined} /></div>
      )}
      <WorkFactors l={l} />
      {finalWarning(l) && <p className="notice"><span aria-hidden="true">⚠️</span> {finalWarning(l)}</p>}
    </section>
  )
}

/** What shapes how much one press of work does, and how fame shapes pay. */
function WorkFactors({l}: {l: Life}) {
  const track = currentTrack(l)!
  const talent = l.skills[track.talent] ?? 0
  const units = workUnits(l)
  const fame = starPay(track, l.fame)
  return (
    <ul className="work-factors">
      <li><span aria-hidden="true">🛠️</span> {capitalize(track.talent)} skill {talent}{talent >= 60 ? ': +1 work per press' : ' (60 for +1 work per press)'}</li>
      {l.stats.stress >= 80 && <li className="bad"><span aria-hidden="true">🔥</span> Burned out: −1 work per press until your stress drops below 80</li>}
      <li><span aria-hidden="true">⚙️</span> Each press of work does {units} {units === 1 ? 'unit' : 'units'}</li>
      {track.star && <li><span aria-hidden="true">🌟</span> Fame multiplies your pay ×{fame.toFixed(1)}</li>}
      {setbackNotes(l).map(n => <li className="bad" key={n.emoji}><span aria-hidden="true">{n.emoji}</span> {n.text}</li>)}
    </ul>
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
          <span aria-hidden="true">{bonusMet(l) ? '✅' : '⭐'}</span> Bonus: {project.bonus.text}
          {project.bonus.kind === 'team' && ` (${new Set(project.helpers).size} of ${project.bonus.count ?? 2})`}
        </p>
      )}
      <p><span aria-hidden="true">📈</span> Worth about {projectPoints(l)} points if you finished it today.</p>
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
