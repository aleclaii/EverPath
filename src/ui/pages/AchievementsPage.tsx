import {useGame} from '../../app/GameContext.tsx'
import {achievements} from '../../data/achievements.ts'
import {Label, Metrics} from '../components.tsx'
import {Icon} from '../Icon.tsx'

export function AchievementsPage() {
  const {save, life} = useGame()
  return (
    <>
      <Metrics items={[['Unlocked', save.earned.length + ' / ' + achievements.length], ['This life', life.achievements.length], ['Lives lived', save.lives.length]]} />
      <div className="section-heading"><h2><Label text="Milestones across your lives" /></h2></div>
      <div className="achievements">
        {achievements.map(a => {
          const earned = save.earned.includes(a.id)
          return (
            <div key={a.id} className={'achievement ' + (earned ? 'earned' : '')}>
              <span className={'square ' + (earned ? 'gold' : 'muted')}><span aria-hidden="true">{earned ? a.emoji : '🔒'}</span></span>
              <div><b>{a.name}</b><small>{a.description}</small></div>
              {earned && <Icon name="check" size={16} />}
            </div>
          )
        })}
      </div>
    </>
  )
}
