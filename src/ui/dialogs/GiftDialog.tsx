import {useGame} from '../../app/GameContext.tsx'
import {takeBars} from '../../sim/bars.ts'
import {giftActions} from '../../sim/gifts.ts'
import {givenOf} from '../../sim/naming.ts'
import {ActionList} from '../components.tsx'
import {Modal} from '../Modal.tsx'
import {bondChange, changes} from '../outcome.ts'

/** Six gifts for one person, from free to costly. Choosing one gives it and shows how it went. */
export function GiftDialog({personId}: {personId: string}) {
  const {life: l, update, show} = useGame()
  const p = l.family.find(x => x.id === personId)
  if (!p || !p.alive) return null
  const choices = giftActions(l, p)
  const left = choices[0]?.remaining ?? 0

  const give = (id: string) => {
    let message = ''
    // Look the gift up again on the copy of the save that update() changes.
    const next = update(life => {
      const person = life.family.find(x => x.id === personId)
      if (person) message = giftActions(life, person).find(a => a.id === id)?.perform() ?? ''
    })
    const bars = takeBars()
    const bond = bondChange(l, next, personId)
    const gift = choices.find(a => a.id === id)!
    show({tag: 'Relationships', emoji: gift.emoji ?? '🎁', title: gift.name, lines: [{text: message}], changes: [...changes(l, next), ...(bond ? [bond] : [])], bars}, true)
  }

  return (
    <Modal title="Give a gift">
      <p className="profile-details">For {givenOf(p)}. {left ? `${left} more ${left === 1 ? 'gift' : 'gifts'} will mean something this year.` : 'More gifts will not mean much until you age up.'}</p>
      <ActionList items={choices} choose={a => { if (!a.reason) give(a.id) }} />
    </Modal>
  )
}
