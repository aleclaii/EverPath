import {findStore, investmentKinds, stores, type Store, type StoreItem} from '../../data/stores.ts'
import {applyEffects, trainAll} from '../effects.ts'
import {formatMoney, hasLicense} from '../queries.ts'
import {chance, pick, roll, uid} from '../random.ts'
import type {License, Life} from '../types.ts'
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

function buy(l: Life, store: Store, item: StoreItem) {
  const keep = (name: string, value: number, kind = item.kind!) => {
    l.assets.push({id: uid(), name, kind, value: investmentKinds.includes(kind) ? value : Math.round(value * 0.75), upkeep: item.upkeep ?? 0})
  }
  if (item.mystery) {
    // Worth a little less than the price on average, with the odd big find.
    const value = Math.round(item.price * pick([0.1, 0.3, 0.5, 0.7, 1, 3]))
    const prize = pick(['Antique pocket watch', 'Signed baseball', 'Retro game console', 'Vintage guitar pedal', 'Old coin collection', 'Brass telescope'])
    keep(prize, value, 'Collectible')
    applyEffects(l, {happiness: value > item.price ? 5 : -1})
    return `Inside the box: ${prize.toLowerCase()}, worth about ${formatMoney(l, value)}.`
  }
  if (store.mortgage) l.debt += item.price - Math.round(item.price * 0.2)
  if (item.kind) keep(item.name, item.price)
  // A kept item's effects count once a year, so buying and reselling it can't farm stats.
  const key = 'enjoyed:' + item.id
  if (item.kind && l.thisYear.includes(key)) return `You bought another ${item.name.toLowerCase()}. ${item.kind === 'Home' ? 'It is an investment' : 'It adds to your collection'}, but the novelty has worn off for this year.`
  if (item.kind) l.thisYear.push(key)
  applyEffects(l, item.effects ?? {})
  trainAll(l, item.skills)
  if (item.petBond) for (const pet of l.pets) if (pet.alive) pet.bond = Math.min(100, pet.bond + item.petBond)
  return item.outcome ?? `You bought ${item.kind ? 'a ' : ''}${item.name.toLowerCase()}${store.mortgage ? ' with a mortgage' : ''}.`
}

/** A store's items as actions. */
export function storeItems(l: Life, storeId: string): Action[] {
  const store = findStore(storeId)
  if (!store) return []
  const locked = storeBlocker(l, store)
  return (store.pool ?? []).map(item => bind(l, {
    id: `buy-${store.id}-${item.id}`, name: item.name, icon: 'bag', emoji: item.emoji, group: store.name, category: 'Finances',
    description: store.mortgage
      ? `${formatMoney(l, item.price)} · ${formatMoney(l, item.price * 0.2)} down`
      : `${formatMoney(l, item.price)}${item.upkeep ? ` · ${formatMoney(l, item.upkeep)} a year to keep` : ''}`,
    cost: store.mortgage ? Math.round(item.price * 0.2) : item.price,
    preview: item.effects,
    // Kept items can be bought any number of times; mystery boxes and treats count three times a year.
    limit: item.kind ? unlimited : undefined,
    locked,
    run: () => buy(l, store, item),
  }))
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
