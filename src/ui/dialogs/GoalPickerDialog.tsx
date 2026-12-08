import {useGame} from '../../app/GameContext.tsx'
import {findGoal} from '../../data/goals.ts'
import {goalChoices} from '../../sim/actions/index.ts'
import {ActionList} from '../components.tsx'
import {Modal} from '../Modal.tsx'

/** Every life goal, with where the player stands on each right now. */
export function GoalPickerDialog() {
  const {life: l, open} = useGame()
  const choices = goalChoices(l).map(a => ({...a, description: `${a.description} ${findGoal(a.id.slice(5))!.detail(l)}.`}))
  return (
    <Modal title="Choose a life goal">
      <p className="profile-details">
        A goal has three stages. Each stage you reach lifts your spirits, and the last unlocks an achievement.
        You can change your goal later, but the new one counts from where you stand.
      </p>
      <section className="action-section">
        <ActionList items={choices} choose={a => open({kind: 'action', actionId: a.id})} />
      </section>
    </Modal>
  )
}
