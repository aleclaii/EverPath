import {stores, storeWords, streets, type HomeType, type Make, type Model} from '../data/stores.ts'
import {namingOf, randomName} from './naming.ts'
import {conditionFactor} from './ownership.ts'
import {clamp, drawWeighted, pick, roll, uid} from './random.ts'
import type {Life, Listing, Stock} from './types.ts'

/** The calendar year the player is living in. */
export const calendarYear = (l: Life) => l.birthYear + l.age

const round = (value: number, step: number) => Math.max(step, Math.round(value / step) * step)

/** A local family name (or given name, where names have no family part) for store name patterns. */
function surname(l: Life) {
  const n = randomName(namingOf(l.country), 'Male')
  return n.familyName || n.name.split(' ')[0]
}

function storeName(l: Life, patterns: string[], taken: Set<string>) {
  let name = ''
  for (let tries = 0; tries < 30 && (!name || taken.has(name)); tries++) {
    name = pick(patterns).replace(/\{(\w+)\}/g, (_, word: string) =>
      word === 'surname' ? surname(l) : word === 'street' ? pick(streets) : pick(storeWords[word]))
  }
  taken.add(name)
  return name
}

const takenAddresses = (l: Life) => new Set(l.assets.flatMap(a => a.home ? [a.home.address] : []))

/** One home for sale: a unique address, size and age within its type, a condition and a price to match. */
export function homeListing(l: Life, type: HomeType, taken: Set<string>): Listing {
  const flat = type.id === 'studio' || type.id === 'condo'
  let address = ''
  for (let tries = 0; tries < 50 && (!address || taken.has(address)); tries++) {
    address = `${roll(1, 999)} ${pick(streets)}${flat ? `, Apt ${roll(1, 40)}${pick(['A', 'B', 'C', 'D'])}` : ''}`
  }
  taken.add(address)
  const sqft = round(roll(type.sqft[0], type.sqft[1]), 10)
  const size = type.sqft[1] > type.sqft[0] ? (Math.min(type.sqft[1], Math.max(type.sqft[0], sqft)) - type.sqft[0]) / (type.sqft[1] - type.sqft[0]) : 0.5
  const age = roll(type.age[0], type.age[1])
  const condition = clamp(100 - roll(0, 45) - Math.min(30, age / 5))
  const base = type.price[0] + size * (type.price[1] - type.price[0])
  const price = round(base * (1 - Math.min(0.25, age / 400)) * conditionFactor(condition), 1000)
  const middle = (type.price[0] + type.price[1]) / 2
  return {
    id: uid(), item: type.id, name: type.name, emoji: type.emoji, kind: 'Home', price, condition,
    upkeep: round(type.upkeep * price / middle, 10),
    home: {address, type: type.name, beds: roll(type.beds[0], type.beds[1]), baths: roll(type.baths[0], type.baths[1]), sqft: Math.min(type.sqft[1], Math.max(type.sqft[0], sqft)), built: calendarYear(l) - age},
  }
}

/** One vehicle for sale: its year, mileage and condition, priced down from new by age and wear. */
export function vehicleListing(l: Life, make: Make, model: Model): Listing {
  const age = roll(0, 15)
  const condition = clamp(100 - age * 4 - roll(0, 20))
  const mileage = age === 0 ? roll(5, 60) : round(age * roll(6000, 14000), 100)
  const price = round(model.price * Math.max(0.15, 0.85 ** age) * conditionFactor(condition), 100)
  return {
    id: uid(), item: model.id, name: `${make.name} ${model.name}`, emoji: model.emoji, kind: make.kind, price, condition, upkeep: model.upkeep,
    vehicle: {make: make.name, model: model.name, year: calendarYear(l) - age, mileage},
  }
}

/** Draws every store's stock for the player's city: up to ten different everyday items, or ten homes or vehicles. */
export function drawMarket(l: Life) {
  const names = new Set<string>()
  const addresses = takenAddresses(l)
  const out: Record<string, Stock> = {}
  for (const s of stores) {
    const size = s.size ?? 10
    let listings: Listing[] = []
    if (s.pool) listings = drawWeighted(s.pool, Math.min(size, s.pool.length), true).map(i => ({
      id: uid(), item: i.id, name: i.name, emoji: i.emoji, kind: i.kind ?? '', price: i.price, upkeep: i.upkeep ?? 0,
    }))
    else if (s.homes) listings = drawWeighted(s.homes, size, false).map(t => homeListing(l, t, addresses))
    else if (s.makes) listings = drawWeighted(s.makes, size, false).map(m => vehicleListing(l, m, pick(m.models)))
    out[s.id] = {name: storeName(l, s.names, names), listings}
  }
  l.market = {city: l.city, age: l.age, stores: out}
}

/** The action id that buys a listing: everyday items by their item id (a store lists each once), homes and vehicles by listing. */
export const buyId = (storeId: string, x: Listing) => `buy-${storeId}-${x.home || x.vehicle ? x.id : x.item}`

export const stockOf = (l: Life, storeId: string): Stock | undefined => l.market?.stores[storeId]
