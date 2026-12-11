import {useGame} from '../../app/GameContext.tsx'
import {findStore} from '../../data/stores.ts'
import {findAction} from '../../sim/actions/index.ts'
import {buyId, stockOf} from '../../sim/market.ts'
import {mortgageFor} from '../../sim/ownership.ts'
import {formatMoney} from '../../sim/queries.ts'
import {Label, Meter} from '../components.tsx'
import {Modal} from '../Modal.tsx'
import {changes} from '../outcome.ts'

/** A home or vehicle for sale: every fact about it, its condition and what it costs, with Buy and Back. */
export function ListingDialog({storeId, listingId}: {storeId: string; listingId: string}) {
  const {life: l, update, show, close} = useGame()
  const store = findStore(storeId)
  const x = stockOf(l, storeId)?.listings.find(listing => listing.id === listingId)
  if (!store || !x) return null
  const action = findAction(l, buyId(storeId, x))
  const down = Math.round(x.price * 0.2)
  const loan = x.home ? mortgageFor(x.price - down) : null
  const buy = () => {
    let text = ''
    const next = update(life => { text = findAction(life, buyId(storeId, x))?.perform() ?? '' })
    show({tag: stockOf(l, storeId)!.name, emoji: x.emoji, title: x.home ? x.home.address : x.name, lines: [{text}], changes: changes(l, next)}, true)
  }
  return (
    <Modal title={x.home ? x.home.address : x.name}>
      <div className="action-detail">
        <span className="square green"><span aria-hidden="true">{x.emoji}</span></span>
        <p>{x.home ? `${x.home.type} in ${l.city}.` : `${x.vehicle!.year} ${x.name}.`}</p>
        <dl>
          <dt><Label text="Condition" /></dt><dd><Meter label="Condition" value={x.condition ?? 100} tone="good" number /></dd>
          {x.home && <>
            <dt><Label text="Address" /></dt><dd>{x.home.address}</dd>
            <dt><Label text="Bedrooms" /></dt><dd>{x.home.beds || 'Studio'}</dd>
            <dt><Label text="Bathrooms" /></dt><dd>{x.home.baths}</dd>
            <dt><Label text="Size" /></dt><dd>{x.home.sqft.toLocaleString('en-US')} sq ft</dd>
            <dt><Label text="Built" /></dt><dd>{x.home.built} ({l.birthYear + l.age - x.home.built} years old)</dd>
          </>}
          {x.vehicle && <>
            <dt><Label text="Make" /></dt><dd>{x.vehicle.make} {x.vehicle.model}</dd>
            <dt><Label text="Year" /></dt><dd>{x.vehicle.year}</dd>
            <dt><Label text="Mileage" /></dt><dd>{x.vehicle.mileage.toLocaleString('en-US')} mi</dd>
          </>}
          <dt><Label text="Price" /></dt><dd>{formatMoney(l, x.price)}</dd>
          {loan && <>
            <dt><Label text="Down payment" /></dt><dd>{formatMoney(l, down)} (20%)</dd>
            <dt><Label text="Mortgage" /></dt><dd>{formatMoney(l, Math.round(loan.payment / 12))} a month for 25 years</dd>
          </>}
          <dt><Label text="Upkeep" /></dt><dd>{x.upkeep ? `${formatMoney(l, Math.round(x.upkeep / 12))} a month` : 'None'}</dd>
        </dl>
        {action?.reason && <p className="notice"><span aria-hidden="true">🔒</span> {action.reason}</p>}
        <div className="button-row">
          <button className="btn primary" disabled={!action || !!action.reason} onClick={buy}>Buy</button>
          <button className="btn secondary" onClick={close}>Back</button>
        </div>
      </div>
    </Modal>
  )
}
