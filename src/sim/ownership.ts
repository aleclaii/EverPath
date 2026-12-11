import {countries} from '../data/countries.ts'
import {homeIssues, vehicleIssues} from '../data/issues.ts'
import {appreciation} from '../data/stores.ts'
import {bind, unlimited, type Action, type ActionSpec} from './actions/action.ts'
import {log, transfer} from './effects.ts'
import {formatMoney} from './queries.ts'
import {chance, clamp, pick, roll} from './random.ts'
import type {Holding, Life} from './types.ts'
import {inBoom, worldCost} from './world.ts'

/** The four asset pages under Assets → Your assets. */
export type AssetCategory = 'Items' | 'Valuables' | 'Properties' | 'Vehicles'
export const assetCategories: AssetCategory[] = ['Items', 'Valuables', 'Properties', 'Vehicles']

const categoryByKind: Record<string, AssetCategory> = {
  Home: 'Properties',
  Car: 'Vehicles', Motorcycle: 'Vehicles', Boat: 'Vehicles', Aircraft: 'Vehicles', Bike: 'Vehicles',
  Luxury: 'Valuables', Art: 'Valuables', Collectible: 'Valuables', Stocks: 'Valuables', Bonds: 'Valuables',
}
/** Which page a kind of holding is shown on; anything unlisted is an item. */
export const categoryOf = (kind: string): AssetCategory => categoryByKind[kind] ?? 'Items'

/** Homes and vehicles have a condition that wears; everything else keeps a simple value. */
export const wears = (h: Holding) => categoryOf(h.kind) === 'Properties' || categoryOf(h.kind) === 'Vehicles'

/** What condition does to a home's or vehicle's value: 55% when ruined, 100% when perfect. */
export const conditionFactor = (condition: number) => 0.55 + 0.45 * condition / 100

const rate = 0.04
const years = 25
/** A 25-year mortgage at 4% on `principal`, paid once a year. */
export function mortgageFor(principal: number) {
  return {balance: principal, payment: Math.round(principal * rate / (1 - (1 + rate) ** -years))}
}

/** The home the player lives in, if they own one. */
export const livedIn = (l: Life) => l.assets.find(a => a.use === 'home')

const issueCost = (h: Holding, share: number) => Math.max(150, Math.round(h.value * share))
const place = (h: Holding) => h.home?.address ?? `your ${h.name}`

/** A year in the life of each home and vehicle: wear (faster when old, broken or driven hard), mileage, value,
 * new problems once condition drops below 45, and rent from tenants, who are sometimes trouble. */
export function ownershipYear(l: Life) {
  const year = l.birthYear + l.age
  const growthShift = (inBoom(l) ? 0.03 : 0) - (worldCost(l) > 1 ? 0.03 : 0)
  for (const h of l.assets) {
    if (!wears(h)) continue
    const before = h.condition ?? 100
    const base = h.value / conditionFactor(before)
    const home = categoryOf(h.kind) === 'Properties'
    let wear = home ? roll(1, 3) : roll(3, 7)
    if (home && h.home) wear += (year - h.home.built >= 40 ? 1 : 0) + (year - h.home.built >= 100 ? 1 : 0)
    if (!home && (h.vehicle?.mileage ?? 0) >= 150_000) wear += 2
    if (h.issue) wear *= 2
    if (h.use === 'rented') {
      if (chance(0.08)) {
        wear += roll(4, 10)
        log(l, 'Finances', 'A bad tenant', `The tenants at ${place(h)} stopped paying and left the place a mess.`)
      } else {
        const rent = Math.round(h.value * (5 + Math.random()) / 100 * (1 - countries[l.country].tax))
        if (rent > 0) transfer(l, rent, `Rent from ${place(h)}`)
      }
    }
    if (h.vehicle && (h.kind === 'Car' || h.kind === 'Motorcycle')) h.vehicle.mileage += roll(8000, 15000)
    h.condition = clamp(before - wear)
    const growth = (home ? 1.025 : appreciation[h.kind] ?? 0.9) + growthShift
    h.value = Math.max(5, Math.round(base * growth * conditionFactor(h.condition)))
    if (!h.issue && h.condition < 45 && chance((45 - h.condition) / 90)) {
      const issue = pick(home ? homeIssues : vehicleIssues)
      h.issue = {text: issue.text, cost: issueCost(h, issue.cost)}
      log(l, 'Finances', home ? 'Trouble at home' : 'Car trouble', `${issue.text} at ${place(h)}. Fixing it will cost ${formatMoney(l, h.issue.cost)}.`)
    }
  }
}

/** Renovating a home costs 8% of its value; servicing a vehicle 4% (at least 150). */
export const upkeepCost = (h: Holding) => categoryOf(h.kind) === 'Properties' ? Math.round(h.value * 0.08) : Math.max(150, Math.round(h.value * 0.04))
const upkeepGain = (h: Holding) => categoryOf(h.kind) === 'Properties' ? 25 : 20
const keptKey = (h: Holding) => 'kept:' + h.id

/** Raises a holding's condition (and its value with it). */
function improve(h: Holding, by: number) {
  const before = h.condition ?? 100
  h.condition = clamp(before + by)
  h.value = Math.max(5, Math.round(h.value / conditionFactor(before) * conditionFactor(h.condition)))
}

/** Why the player can't deal with what they own right now, or ''. Actions check life and the yearly decision themselves;
 * offers and sales check all three here. */
export function ownershipBlocker(l: Life) {
  if (!l.alive) return 'This life has ended.'
  if (l.pending) return 'Resolve your yearly decision first.'
  if (l.sentence) return 'Not while you\'re in custody.'
  return ''
}

const ownership = (l: Life, spec: Omit<ActionSpec, 'group' | 'category' | 'limit'>): ActionSpec =>
  ({...spec, group: 'Upkeep', category: 'Finances', limit: unlimited, locked: (l.sentence ? ownershipBlocker(l) : '') || spec.locked})

/** What can be done with one holding: fix it, renovate or service it (once a year), move in, rent it out or stop, and,
 * for things that don't wear, sell it straight away. Homes and vehicles sell through offers instead (askOffer). */
export function holdingActions(l: Life, h: Holding): Action[] {
  const out: ActionSpec[] = []
  const category = categoryOf(h.kind)
  if (h.issue) {
    const issue = h.issue
    out.push(ownership(l, {
      id: `fix-${h.id}`, emoji: '🧰', name: 'Fix the problem', description: `${issue.text}. ${formatMoney(l, issue.cost)}.`, icon: 'coins', cost: issue.cost,
      run: () => {
        delete h.issue
        return `You paid to fix ${place(h)}: ${issue.text.charAt(0).toLowerCase() + issue.text.slice(1)}. It's sorted.`
      },
    }))
  }
  if (wears(h)) {
    const home = category === 'Properties'
    out.push(ownership(l, {
      id: `${home ? 'renovate' : 'service'}-${h.id}`, emoji: home ? '🛠️' : '🔧', name: home ? 'Renovate' : 'Service',
      description: `${formatMoney(l, upkeepCost(h))} · condition +${upkeepGain(h)}`, icon: 'coins', cost: upkeepCost(h),
      locked: l.thisYear.includes(keptKey(h)) ? 'Done this year.' : (h.condition ?? 100) >= 100 ? 'Already in perfect condition.' : '',
      run: () => {
        improve(h, upkeepGain(h))
        l.thisYear.push(keptKey(h))
        return home ? `You renovated ${place(h)}. It looks years younger.` : `Your ${h.name} came back from the shop running smoothly.`
      },
    }))
  }
  if (category === 'Properties') {
    if (h.use !== 'home') out.push(ownership(l, {
      id: `movein-${h.id}`, emoji: '📦', name: 'Move in', description: 'Make this your home.', icon: 'home',
      locked: h.city && h.city !== l.city ? `This home is in ${h.city}.` : '',
      run: () => {
        const old = livedIn(l)
        if (old) old.use = 'empty'
        h.use = 'home'
        return `You moved into ${place(h)}.`
      },
    }))
    if (h.use === 'empty') out.push(ownership(l, {
      id: `rent-${h.id}`, emoji: '🔑', name: 'Rent it out', description: 'Tenants pay about 5% of its value a year, before tax.', icon: 'coins',
      run: () => {
        h.use = 'rented'
        return `You found tenants for ${place(h)}.`
      },
    }))
    if (h.use === 'rented') out.push(ownership(l, {
      id: `unrent-${h.id}`, emoji: '🚪', name: 'Stop renting it out', description: 'The tenants move out at the end of their lease.', icon: 'home',
      run: () => {
        h.use = 'empty'
        return `The tenants moved out of ${place(h)}.`
      },
    }))
  }
  if (!wears(h)) out.push(ownership(l, {
    id: `sell-${h.id}`, emoji: '💰', name: 'Sell', description: 'Market value ' + formatMoney(l, h.value), icon: 'coins',
    run: () => {
      transfer(l, h.value, 'Asset sale')
      l.assets = l.assets.filter(other => other.id !== h.id)
      return `You sold ${h.name} for ${formatMoney(l, h.value)}.`
    },
  }))
  return out.map(spec => bind(l, spec))
}

/** "Renovate all" or "Service all": with three or more homes or vehicles, fixes and keeps up every one that isn't
 * perfect or has a problem and hasn't been done this year, all at once. */
export function bulkUpkeep(l: Life, category: 'Properties' | 'Vehicles'): Action | null {
  const owned = l.assets.filter(h => wears(h) && categoryOf(h.kind) === category)
  if (owned.length < 3) return null
  const due = owned.filter(h => ((h.condition ?? 100) < 100 || h.issue) && !l.thisYear.includes(keptKey(h)))
  const cost = due.reduce((sum, h) => sum + upkeepCost(h) + (h.issue?.cost ?? 0), 0)
  const home = category === 'Properties'
  return bind(l, ownership(l, {
    id: `keep-all-${category}`, emoji: home ? '🛠️' : '🔧', name: home ? 'Renovate all' : 'Service all',
    description: due.length ? `${due.length} ${home ? 'homes' : 'vehicles'} · ${formatMoney(l, cost)}` : 'Everything is in shape.', icon: 'coins', cost,
    locked: due.length ? '' : 'All done this year.',
    run: () => {
      for (const h of due) {
        delete h.issue
        improve(h, upkeepGain(h))
        l.thisYear.push(keptKey(h))
      }
      return home ? `You had ${due.length} homes renovated in one go.` : `You had ${due.length} vehicles serviced in one go.`
    },
  }))
}

/** Every holding action and bulk action, so findAction can reach them. */
export const allHoldingActions = (l: Life): Action[] => [
  ...l.assets.flatMap(h => holdingActions(l, h)),
  ...(['Properties', 'Vehicles'] as const).flatMap(c => bulkUpkeep(l, c) ?? []),
]

/** How many more times this year the player can ask buyers for an offer on a holding. */
export const offersLeft = (l: Life, id: string) => Math.max(0, 3 - l.thisYear.filter(k => k === 'ask:' + id).length)

/** A buyer's offer for a home or vehicle: 85–108% of its value, less the cost of any problem. Three asks a year. */
export function askOffer(l: Life, id: string): number | null {
  const h = l.assets.find(a => a.id === id)
  const key = 'ask:' + id
  if (!h || ownershipBlocker(l) || l.thisYear.filter(k => k === key).length >= 3) return null
  l.thisYear.push(key)
  return Math.max(0, Math.round((h.value * (0.85 + Math.random() * 0.23) - (h.issue?.cost ?? 0)) / 100) * 100)
}

/** Sells a holding for `price`: the mortgage is repaid from it, and any shortfall becomes debt. */
export function sellHolding(l: Life, id: string, price: number): string {
  const h = l.assets.find(a => a.id === id)
  if (!h || ownershipBlocker(l)) return ''
  l.assets = l.assets.filter(a => a.id !== id)
  const owed = h.mortgage?.balance ?? 0
  if (price >= owed) transfer(l, price - owed, `Sale of ${place(h)}`)
  else l.debt += owed - price
  const rest = owed > price ? ` It didn't cover the mortgage, so ${formatMoney(l, owed - price)} was added to your debt.` : owed ? ` The mortgage was paid off from it.` : ''
  const text = `You sold ${place(h)} for ${formatMoney(l, price)}.${rest}`
  log(l, 'Finances', 'A sale', text)
  return text
}
