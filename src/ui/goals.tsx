import {findGoal} from '../data/goals.ts'
import type {Life} from '../sim/types.ts'
import {Icon} from './Icon.tsx'

/** The player's life goal and its three stages, on the Activities page. */
export function GoalCard({l}: {l: Life}) {
  const goal = l.goal && findGoal(l.goal.id)
  if (!l.goal || !goal) return null
  const best = l.goal.best
  return (
    <section className="panel details-panel project-card goal-card">
      <div className="project-head">
        <span className="project-emoji" aria-hidden="true">{goal.emoji}</span>
        <div><small>Life goal · since age {l.goal.since}</small><h2>{goal.name}</h2></div>
      </div>
      <ol className="milestones">
        {goal.stages.map((stage, i) => (
          <li key={stage} className={i < best ? 'done' : i === best ? 'current' : ''}>
            <Icon name={i < best ? 'check' : 'right'} size={14} />
            <span>{stage}</span>
          </li>
        ))}
      </ol>
      <p>{best === 3 ? 'You made this dream come true.' : goal.detail(l)}</p>
    </section>
  )
}
