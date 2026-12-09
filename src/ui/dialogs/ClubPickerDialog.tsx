import {useGame} from '../../app/GameContext.tsx'
import {clubCategories, clubs, clubsOfferedPerYear} from '../../data/clubs.ts'
import {clubChoices} from '../../sim/actions/index.ts'
import {freeHours} from '../../sim/schedule.ts'
import {clubOffer} from '../../sim/school.ts'
import {ActionList, Label} from '../components.tsx'
import {Modal} from '../Modal.tsx'

/** This year's clubs, by category: a different selection of 20 from the full list each year. */
export function ClubPickerDialog() {
  const {life: l, open} = useGame()
  const choices = clubChoices(l)
  const offer = clubOffer(l)
  const categories = [...new Set(offer.map(c => c.category))]
  return (
    <Modal title="Clubs and teams">
      <p className="profile-details">
        Your school offers {clubsOfferedPerYear} of its {clubs.length} clubs this year. The list changes when you age up.
        You have {freeHours(l)} free hours a week.
      </p>
      {categories.map(category => {
        const ids = new Set(offer.filter(c => c.category === category).map(c => 'join-' + c.id))
        return (
          <section className="action-section" key={category}>
            <h2><Label emoji={clubCategories.find(c => c.name === category)?.emoji} text={category} /></h2>
            <ActionList items={choices.filter(a => ids.has(a.id))} choose={a => open({kind: 'action', actionId: a.id})} />
          </section>
        )
      })}
    </Modal>
  )
}
