import {countries} from '../data/countries.ts'
import {homeIssues, vehicleIssues} from '../data/issues.ts'
import {appreciation} from '../data/stores.ts'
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
