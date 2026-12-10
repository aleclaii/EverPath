import {useGame} from '../../app/GameContext.tsx'
import {gigChoices, partTimeChoices} from '../../sim/actions/index.ts'
import {freeHours} from '../../sim/schedule.ts'
import type {Action} from '../../sim/actions/index.ts'
import {ActionList, Label} from '../components.tsx'
import {Modal} from '../Modal.tsx'

/** Ways to earn money in one scrolling list: part-time jobs, then freelance gigs. */
export function EarnDialog() {
  const {life: l, open} = useGame()
  const jobs = partTimeChoices(l)
  const gigs = gigChoices(l)
  const choose = (a: Action) => open({kind: 'action', actionId: a.id})
  // Jobs and gigs you can take come first; locked ones follow with their reason.
  const sorted = (list: Action[]) => [...list].sort((a, b) => Number(!!a.reason) - Number(!!b.reason))
  return (
    <Modal title="Earn money">
      <p className="profile-details">
        A part-time job pays every year for a few hours a week. A freelance gig pays once, each time you take it.
        {l.age >= 5 && <> You have {freeHours(l)} free hours a week.</>}
      </p>
      {jobs.length > 0 && (
        <section className="action-section">
          <h2><Label text="Part-time jobs" /></h2>
          <ActionList items={sorted(jobs)} choose={choose} />
        </section>
      )}
      {gigs.length > 0 && (
        <section className="action-section">
          <h2><Label text="Freelance gigs" /></h2>
          <ActionList items={sorted(gigs)} choose={choose} />
        </section>
      )}
    </Modal>
  )
}
