import {useGame} from '../app/GameContext.tsx'
import {stores} from '../data/stores.ts'
import {formatMoney} from '../sim/queries.ts'
import {askOffer, assetCategories, bulkUpkeep, categoryOf, holdingActions, offersLeft, ownershipBlocker, wears, type AssetCategory} from '../sim/ownership.ts'
import type {Holding, Life} from '../sim/types.ts'
import {ActionList, Label, Meter, NavSection, PageFrame} from './components.tsx'
import {Icon} from './Icon.tsx'
import {changes} from './outcome.ts'

const kindEmoji: Record<string, string> = {Home: '🏠', Car: '🚗', Motorcycle: '🏍️', Boat: '⛵', Aircraft: '✈️', Bike: '🚲', Luxury: '💎', Art: '🖼️', Collectible: '🏺', Stocks: '📈', Bonds: '🏛️', Toy: '🧸', Instrument: '🎸'}
const categoryEmoji: Record<AssetCategory, string> = {Items: '📦', Valuables: '💎', Properties: '🏡', Vehicles: '🚗'}
const plural: Record<AssetCategory, [string, string]> = {Items: ['item', 'items'], Valuables: ['valuable', 'valuables'], Properties: ['home', 'homes'], Vehicles: ['vehicle', 'vehicles']}

/** A holding's emoji: the store item it was bought as, else one for its kind. */
export function holdingEmoji(h: Holding) {
  for (const s of stores) {
    const found = s.pool?.find(i => i.id === h.item || i.name === h.name) ?? s.homes?.find(t => t.id === h.item) ?? s.makes?.flatMap(m => m.models).find(m => m.id === h.item)
    if (found) return found.emoji
  }
  return kindEmoji[h.kind] ?? '📦'
}

const useLine: Record<string, string> = {home: 'You live here', rented: 'Rented out', empty: 'Standing empty'}
const ofCategory = (l: Life, c: AssetCategory) => l.assets.filter(h => categoryOf(h.kind) === c)

/** Assets → Your assets: one button per kind of thing the player owns, hidden until they own one. */
export function YourAssets() {
  const {life: l} = useGame()
  const items = assetCategories.flatMap(c => {
    const owned = ofCategory(l, c)
    if (!owned.length) return []
    const total = owned.reduce((sum, h) => sum + h.value, 0)
    return [{emoji: categoryEmoji[c], title: c, detail: `${owned.length} ${plural[c][owned.length === 1 ? 0 : 1]} · ${formatMoney(l, total)}`, page: {kind: 'assets', category: c} as const}]
  })
  return <NavSection title="Your assets" items={items} />
}

/** One kind of holding, each opening its own page; homes and vehicles show their condition. With three or more of them,
 * a wide blue button fixes and keeps up everything at once. */
export function AssetCategoryPage({category}: {category: AssetCategory}) {
  const {life: l, go, update, show} = useGame()
  const owned = ofCategory(l, category)
  const kept = category === 'Properties' || category === 'Vehicles' ? category : null
  const bulk = kept ? bulkUpkeep(l, kept) : null
  const runBulk = () => {
    if (!bulk || !kept) return
    let text = ''
    const next = update(life => { text = bulkUpkeep(life, kept)?.perform() ?? '' })
    show({tag: 'Your assets', emoji: bulk.emoji ?? '🛠️', title: bulk.name, lines: [{text}], changes: changes(l, next)}, true)
  }
  return (
    <PageFrame title={category}>
      {!owned.length && <p className="notice"><span aria-hidden="true">📭</span> You don't own any {plural[category][1]} right now.</p>}
      <section className="action-section">
        <div className="actions-grid">
          {owned.map(h => (
            <button key={h.id} className="action-tile holding-row" onClick={() => go({kind: 'holding', holdingId: h.id})}>
              <span className="square sand"><span aria-hidden="true">{holdingEmoji(h)}</span></span>
              <span className="tile-content">
                <b>{h.home?.address ?? h.name}</b>
                <small>{[h.home ? h.home.type : '', formatMoney(l, h.value), h.issue ? h.issue.text : h.use ? useLine[h.use] : ''].filter(Boolean).join(' · ')}</small>
                {wears(h) && <Meter label="Condition" value={h.condition ?? 100} tone="good" inButton />}
              </span>
              <Icon name="right" size={15} />
            </button>
          ))}
        </div>
      </section>
      {bulk && (
        <div className="bulk-upkeep">
          <button className="btn blue-wide" disabled={!!bulk.reason} onClick={runBulk}><span aria-hidden="true">{bulk.emoji}</span> {bulk.name}{bulk.cost ? ` · ${formatMoney(l, bulk.cost)}` : ''}</button>
          {bulk.reason && <small className="row-reason">{bulk.reason}</small>}
        </div>
      )}
    </PageFrame>
  )
}

/** One holding: its details, condition, money and what can be done with it. */
export function HoldingPage({holdingId}: {holdingId: string}) {
  const {life: l, open, update} = useGame()
  const h = l.assets.find(a => a.id === holdingId)
  if (!h) return <PageFrame title="Gone"><p className="notice"><span aria-hidden="true">🍂</span> You no longer own this.</p></PageFrame>
  const blocked = ownershipBlocker(l)
  const left = blocked ? 0 : offersLeft(l, h.id)
  const ask = () => {
    let amount: number | null = null
    update(life => { amount = askOffer(life, h.id) })
    if (amount !== null) open({kind: 'offer', holdingId: h.id, amount})
  }
  const actions = holdingActions(l, h)
  return (
    <PageFrame title={h.home?.address ?? h.name}>
      <div className="panel details-panel">
        <h2><Label emoji={holdingEmoji(h)} text={h.home ? h.home.type : h.name} /></h2>
        <dl>
          {wears(h) && <><dt><Label text="Condition" /></dt><dd><Meter label="Condition" value={h.condition ?? 100} tone="good" number /></dd></>}
          {h.home && <>
            <dt><Label text="Bedrooms" /></dt><dd>{h.home.beds || 'Studio'}</dd>
            <dt><Label text="Bathrooms" /></dt><dd>{h.home.baths}</dd>
            <dt><Label text="Size" /></dt><dd>{h.home.sqft.toLocaleString('en-US')} sq ft</dd>
            <dt><Label text="Built" /></dt><dd>{h.home.built}</dd>
            <dt><Label text="Where" /></dt><dd>{h.city}{h.country && h.country !== l.country ? `, ${h.country}` : ''}</dd>
            <dt><Label text="Use" /></dt><dd>{useLine[h.use ?? 'empty']}</dd>
          </>}
          {h.vehicle && <>
            <dt><Label text="Make" /></dt><dd>{h.vehicle.make} {h.vehicle.model}</dd>
            <dt><Label text="Year" /></dt><dd>{h.vehicle.year}</dd>
            <dt><Label text="Mileage" /></dt><dd>{h.vehicle.mileage.toLocaleString('en-US')} mi</dd>
          </>}
          <dt><Label text="Value" /></dt><dd>{formatMoney(l, h.value)}</dd>
          {h.paid !== undefined && <><dt><Label text="Paid" /></dt><dd>{formatMoney(l, h.paid)}</dd></>}
          {h.kind === 'Home' && <><dt><Label text="Mortgage" /></dt><dd>{h.mortgage ? `${formatMoney(l, h.mortgage.balance)} left · ${formatMoney(l, Math.round(h.mortgage.payment / 12))} a month` : 'No mortgage'}</dd></>}
          {h.upkeep > 0 && <><dt><Label text="Upkeep" /></dt><dd>{formatMoney(l, h.upkeep)} a year</dd></>}
        </dl>
        {h.issue && <p className="notice"><span aria-hidden="true">⚠️</span> {h.issue.text}. Fixing it costs {formatMoney(l, h.issue.cost)}.</p>}
      </div>
      <section className="action-section">
        <h2><Label text="What to do" /></h2>
        <ActionList items={actions} choose={a => open({kind: 'action', actionId: a.id})} />
        {wears(h) && (
          <div className="actions-grid">
            <button className={'action-tile' + (left ? '' : ' locked')} onClick={left ? ask : undefined} aria-disabled={!left}>
              <span className="square sand"><span aria-hidden="true">💰</span></span>
              <span className="tile-content"><b>Sell</b>{left ? <small>Ask buyers for an offer ({left} left this year).</small> : <small className="row-reason">{blocked || 'No more offers this year.'}</small>}</span>
              <Icon name={left ? 'more' : 'lock'} size={15} />
            </button>
          </div>
        )}
      </section>
    </PageFrame>
  )
}

