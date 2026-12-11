import {findStore, investmentKinds, storeItem, stores, type Store, type StoreItem} from '../../data/stores.ts'
import {buyId, stockOf} from '../market.ts'
import {livedIn, mortgageFor, wears} from '../ownership.ts'
import {applyEffects, trainAll} from '../effects.ts'
import {formatMoney, hasLicense} from '../queries.ts'
import {chance, pick, roll, uid} from '../random.ts'
import type {Holding, License, Life, Listing} from '../types.ts'
import {bind, inGroup, unlimited, type Action, type ActionSource, type ActionSpec} from './action.ts'

export const licenseNames: Record<License, string> = {car: 'driving', motorcycle: 'motorcycle', boat: 'boating', pilot: 'pilot'}

/** Why the player can't shop at a store yet, or '' if they can. */
export function storeBlocker(l: Life, store: Store) {
  if (l.age < store.minAge) return `Opens to you at age ${store.minAge}.`
  if (store.license && !hasLicense(l, store.license)) return `Requires a ${licenseNames[store.license]} license.`
  if (store.needsPet && !l.pets.some(p => p.alive)) return 'You need a pet first.'
  return ''
}

/** The "Visit the marketplace" tile, which opens the list of stores. */
export const marketplaceActions: ActionSource = l => l.age < 3 ? [] : [inGroup('Marketplace', 'Finances')({
  id: 'market', name: 'Visit the marketplace', description: `${stores.length} stores, from candy to private jets.`, icon: 'bag', emoji: '🏪',
  limit: unlimited, opens: 'market', run: () => '',
})]

/** Everyday items: used up, or kept at 75% of the price (investments at full value). Their listing stays in the stock. */
function buyItem(l: Life, item: StoreItem) {
  const keep = (name: string, value: number, kind = item.kind!) => {
    const h: Holding = {id: uid(), name, kind, value: investmentKinds.includes(kind) ? value : Math.round(value * 0.75), upkeep: item.upkeep ?? 0}
    if (name === item.name) h.item = item.id
    if (wears(h)) Object.assign(h, {condition: 100, bought: l.age, paid: item.price, country: l.country, city: l.city})
    l.assets.push(h)
  }
  if (item.mystery) {
    // Worth a little less than the price on average, with the odd big find.
    const value = Math.round(item.price * pick([0.1, 0.3, 0.5, 0.7, 1, 3]))
    const prize = pick(['Antique pocket watch', 'Signed baseball', 'Retro game console', 'Vintage guitar pedal', 'Old coin collection', 'Brass telescope'])
    keep(prize, value, 'Collectible')
    applyEffects(l, {happiness: value > item.price ? 5 : -1})
    return `Inside the box: ${prize.toLowerCase()}, worth about ${formatMoney(l, value)}.`
  }
  if (item.kind) keep(item.name, item.price)
  return enjoy(l, item, item.outcome ?? `You bought ${item.kind ? 'a ' : ''}${item.name.toLowerCase()}.`)
}

/** A kept item's effects count once a year, so buying and reselling it can't farm stats. */
function enjoy(l: Life, item: StoreItem, text: string) {
  const key = 'enjoyed:' + item.id
  if (item.kind && l.thisYear.includes(key)) return `You bought another ${item.name.toLowerCase()}. ${item.kind === 'Home' ? 'It is an investment' : 'It adds to your collection'}, but the novelty has worn off for this year.`
  if (item.kind) l.thisYear.push(key)
  applyEffects(l, item.effects ?? {})
  trainAll(l, item.skills)
  if (item.petBond) for (const pet of l.pets) if (pet.alive) pet.bond = Math.min(100, pet.bond + item.petBond)
  return text
}

/** A home or vehicle: it becomes a holding with the listing's details, worth 92% of the price, and leaves the stock.
 * A home is 20% down with its own mortgage, and is lived in unless the player already lives in one of theirs. */
function buyListing(l: Life, store: Store, x: Listing) {
  const stock = stockOf(l, store.id)
  if (stock) stock.listings = stock.listings.filter(other => other.id !== x.id)
  const h: Holding = {
    id: uid(), name: x.name, kind: x.kind, value: Math.round(x.price * 0.92), upkeep: x.upkeep,
    item: x.item, bought: l.age, paid: x.price, condition: x.condition ?? 100, country: l.country, city: l.city,
  }
  if (x.home) Object.assign(h, {home: {...x.home}, use: livedIn(l) ? 'empty' : 'home', mortgage: mortgageFor(x.price - Math.round(x.price * 0.2))})
  if (x.vehicle) h.vehicle = {...x.vehicle}
  l.assets.push(h)
  const item = storeItem(store.id, x.item)
  const text = x.home ? `You bought ${x.home.address}, a ${x.home.type.toLowerCase()}, with a mortgage.` : `You bought a ${x.vehicle!.year} ${x.name}.`
  return item ? enjoy(l, item, text) : text
}

const homeLine = (x: Listing) => `${x.home!.beds ? `${x.home!.beds} bed` : 'Studio'} · ${x.home!.baths} bath · ${x.home!.sqft.toLocaleString('en-US')} sq ft · built ${x.home!.built}`

/** What a store has in stock this year, as actions. */
export function storeItems(l: Life, storeId: string): Action[] {
  const store = findStore(storeId)
  const stock = stockOf(l, storeId)
  if (!store || !stock) return []
  const locked = storeBlocker(l, store)
  return stock.listings.flatMap(x => {
    const id = buyId(store.id, x)
    if (x.home || x.vehicle) {
      const down = x.home ? Math.round(x.price * 0.2) : x.price
      return [bind(l, {
        id, name: x.name, icon: 'bag', emoji: x.emoji, group: stock.name, category: 'Finances',
        description: x.home
          ? `${homeLine(x)} · ${formatMoney(l, x.price)} · ${formatMoney(l, down)} down`
          : `${x.vehicle!.year} · ${x.vehicle!.mileage.toLocaleString('en-US')} mi · ${formatMoney(l, x.price)}`,
        cost: down, preview: storeItem(store.id, x.item)?.effects, limit: unlimited, locked,
        run: () => buyListing(l, store, x),
      })]
    }
    const item = store.pool?.find(i => i.id === x.item)
    if (!item) return []
    return [bind(l, {
      id, name: item.name, icon: 'bag', emoji: item.emoji, group: stock.name, category: 'Finances',
      description: `${formatMoney(l, item.price)}${item.upkeep ? ` · ${formatMoney(l, item.upkeep)} a year to keep` : ''}`,
      cost: item.price,
      preview: item.effects,
      // Kept items can be bought any number of times; mystery boxes and treats count three times a year.
      limit: item.kind ? unlimited : undefined,
      locked,
      run: () => buyItem(l, item),
    })]
  })
}

export const allStoreItems = (l: Life) => stores.flatMap(s => storeItems(l, s.id))

/** Courses and tests for motorcycle, boating and pilot licenses. Driving lessons are in social.ts. */
export const licenseActions: ActionSource = l => {
  const add = inGroup('Licenses', 'Lifestyle')
  const out: ActionSpec[] = []
  const test = (license: License, pass: number, passed: string, failed: string) => () => {
    if (!chance(pass)) {
      applyEffects(l, {stress: 4})
      return failed
    }
    l.licenses.push(license)
    applyEffects(l, {happiness: 6, discipline: 2})
    return passed
  }
  if (l.age >= 16 && !hasLicense(l, 'boat')) out.push(add({
    id: 'boat-license', name: 'Take a boating course', description: 'A weekend of knots, buoys and right-of-way.', icon: 'travel', emoji: '⚓',
    cost: 180, limit: unlimited,
    run: test('boat', 0.6 + l.stats.smarts / 400, 'You passed the boating exam. The boat dealer will see you now.', 'You mixed up port and starboard on the exam. Try again.'),
  }))
  if (l.age >= 16 && !hasLicense(l, 'motorcycle')) out.push(add({
    id: 'motorcycle-license', name: 'Take a motorcycle test', description: 'Cones, balance and a road test.', icon: 'travel', emoji: '🪖',
    cost: 120, limit: unlimited,
    run: test('motorcycle', 0.45 + l.stats.discipline / 300, 'You passed your motorcycle test.', 'You put a foot down in the slow-ride section and failed.'),
  }))
  if (l.age >= 17 && !hasLicense(l, 'pilot')) out.push(add({
    id: 'pilot-license', name: 'Earn a pilot license', description: 'Flight school, logbook hours and a check ride.', icon: 'travel', emoji: '🛫',
    cost: 9000, limit: unlimited,
    locked: l.stats.smarts < 45 ? 'Flight school requires 45% smarts.' : '',
    run: test('pilot', 0.5 + l.stats.smarts / 250, 'You passed your check ride. You are a licensed pilot.', `Your check ride was cut short by a shaky landing. ${roll(0, 1) ? 'The instructor' : 'Your examiner'} wants more practice.`),
  }))
  return out
}
