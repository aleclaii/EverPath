import {useGame} from '../../app/GameContext.tsx'
import {offersLeft, sellHolding} from '../../sim/ownership.ts'
import {formatMoney} from '../../sim/queries.ts'
import {Label} from '../components.tsx'
import {Modal} from '../Modal.tsx'
import {changes} from '../outcome.ts'

/** A buyer's offer for a home or vehicle: accept it, or wait for a better one. */
export function OfferDialog({holdingId, amount}: {holdingId: string; amount: number}) {
  const {life: l, update, show, close} = useGame()
  const h = l.assets.find(a => a.id === holdingId)
  if (!h) return null
  const owed = h.mortgage?.balance ?? 0
  const name = h.home?.address ?? h.name
  const accept = () => {
    let text = ''
    const next = update(life => { text = sellHolding(life, holdingId, amount) })
    show({tag: 'Your assets', emoji: '💰', title: `Sold ${name}`, lines: [{text}], changes: changes(l, next)}, true)
  }
  const left = offersLeft(l, holdingId)
  return (
    <Modal title="An offer">
      <div className="action-detail">
        <span className="square green"><span aria-hidden="true">💰</span></span>
        <p>A buyer offers {formatMoney(l, amount)} for {name}.</p>
        <dl>
          <dt><Label text="Offer" /></dt><dd>{formatMoney(l, amount)}</dd>
          <dt><Label text="Value" /></dt><dd>{formatMoney(l, h.value)}</dd>
          {owed > 0 && <><dt><Label text="Mortgage" /></dt><dd>{formatMoney(l, owed)} left</dd></>}
        </dl>
        {owed > amount && <p className="notice"><span aria-hidden="true">⚠️</span> You would still owe {formatMoney(l, owed - amount)}, added to your debt.</p>}
        <p className="profile-details">{left ? `You can ask for ${left} more ${left === 1 ? 'offer' : 'offers'} this year.` : 'No more offers this year.'}</p>
        <div className="button-row">
          <button className="btn primary" onClick={accept}>Accept</button>
          <button className="btn secondary" onClick={close}>Wait</button>
        </div>
      </div>
    </Modal>
  )
}
