import assert from 'node:assert/strict'
import test from 'node:test'
import {hustles} from '../src/data/hustles.ts'
import {stores} from '../src/data/stores.ts'
import {available, findAction, gigChoices, partTimeChoices, storeItems} from '../src/sim/actions/index.ts'
import {createLife} from '../src/sim/life.ts'
import {migrate} from '../src/sim/migrate.ts'
import type {Life} from '../src/sim/types.ts'
import {validSave} from '../src/sim/validation.ts'
import {stocked} from './stockHelper.ts'

function lifeAt(age: number, money = 0): Life {
  const l = createLife('Robin Vale', 'Female', 'Canada', 'Halifax')
  Object.assign(l, {age, money})
  l.stats.happiness = 50
  return l
}

const item = (l: Life, store: string, id: string, price?: number) => {
  const actionId = stocked(l, store, id, price)
  return storeItems(l, store).find(a => a.id === actionId)!
}

test('the marketplace lists many stores, each with its own stock', () => {
  assert.ok(stores.length >= 15)
  for (const id of ['mall', 'bikes', 'cars', 'boats', 'aircraft', 'realestate']) assert.ok(stores.some(s => s.id === id), `${id} store`)
  const ids = stores.flatMap(s => [...s.pool ?? [], ...s.homes ?? [], ...(s.makes ?? []).flatMap(m => m.models)].map(i => `${s.id}-${i.id}`))
  assert.equal(new Set(ids).size, ids.length)
  assert.ok(available(lifeAt(8), 'Assets').some(a => a.id === 'market' && a.opens === 'market'))
})

test('vehicle stores need the matching license', () => {
  const l = lifeAt(30, 2_000_000)
  assert.equal(item(l, 'cars', 'hatchback').reason, 'Requires a driving license.')
  assert.equal(item(l, 'boats', 'kayak').reason, 'Requires a boating license.')
  assert.equal(item(l, 'aircraft', 'ultralight').reason, 'Requires a pilot license.')
  l.licenses.push('car', 'boat')
  item(l, 'cars', 'hatchback', 5500).perform()
  item(l, 'boats', 'jetski').perform()
  assert.deepEqual(l.assets.map(a => a.kind), ['Car', 'Boat'])
  assert.equal(l.assets[0].value, Math.round(5500 * 0.92), 'a vehicle is worth less than was paid')
  assert.equal(item(l, 'aircraft', 'ultralight').reason, 'Requires a pilot license.')
})

test('children shop with their own money; treats count three times a year, kept items any number of times', () => {
  const kid = lifeAt(7, 100)
  assert.equal(item(kid, 'mall', 'tshirt').reason, 'Opens to you at age 10.')
  const happy = kid.stats.happiness
  const lollipop = stocked(kid, 'candy', 'lollipop')
  for (let i = 0; i < 5; i++) findAction(kid, lollipop)!.perform()
  assert.equal(kid.money, 97)
  assert.ok(kid.stats.happiness > happy)
  for (let i = 0; i < 4; i++) item(kid, 'toys', 'teddy').perform()
  assert.equal(kid.assets.filter(a => a.name === 'Teddy bear').length, 4)
})

test('homes are bought with a mortgage, pets love supplies, and mystery boxes hold a collectible', () => {
  const l = lifeAt(30, 100_000)
  item(l, 'realestate', 'house', 390_000).perform()
  assert.equal(l.money, 100_000 - 78_000)
  assert.equal(l.assets[0].mortgage!.balance, 390_000 - 78_000)
  assert.equal(l.debt, 0, 'the mortgage belongs to the home, not general debt')
  assert.equal(l.assets[0].value, Math.round(390_000 * 0.92))

  assert.equal(item(l, 'pets', 'treats').reason, 'You need a pet first.')
  l.pets.push({id: 'p1', name: 'Biscuit', species: 'Dog', age: 2, bond: 50, alive: true})
  item(l, 'pets', 'petbed').perform()
  assert.equal(l.pets[0].bond, 58)

  item(l, 'pawn', 'mystery').perform()
  assert.equal(l.assets.at(-1)!.kind, 'Collectible')
})

test('every stage of childhood has its own ways to earn money', () => {
  for (const [first, last] of [[0, 3], [4, 8], [9, 13], [14, 17]]) {
    const own = hustles.filter(h => h.minAge >= first && h.maxAge === last)
    assert.ok(own.length >= 3, `ages ${first}–${last} have ${own.length} ways to earn`)
  }
  const kid = lifeAt(10)
  findAction(kid, 'earn-car-wash')!.perform()
  assert.ok(kid.money >= 10)
  assert.equal(kid.ledger[0].label, 'Wash neighbors’ cars')

  const adult = lifeAt(25, 50_000)
  assert.equal(findAction(adult, 'earn-rideshare')!.reason, 'Requires a driving license.')
  adult.licenses.push('car')
  assert.equal(findAction(adult, 'earn-rideshare')!.reason, 'You need your own car.')
  item(adult, 'cars', 'sedan').perform()
  assert.equal(findAction(adult, 'earn-rideshare')!.reason, '')
})

test('licenses are earned through courses and tests', () => {
  const l = lifeAt(17, 100_000)
  l.stats.smarts = 80
  while (!l.licenses.includes('boat')) findAction(l, 'boat-license')!.perform()
  while (!l.licenses.includes('pilot')) findAction(l, 'pilot-license')!.perform()
  assert.ok(!findAction(l, 'boat-license'), 'no course once licensed')
  assert.equal(item(l, 'aircraft', 'ultralight').reason, '')
})

test('version 3 saves keep their driving license', () => {
  const l = lifeAt(20) as unknown as Record<string, unknown>
  const {licenses: _licenses, ...old} = l
  const v3 = {version: 3, active: l.id, lives: [{...old, license: true}], earned: ['birth']}
  const upgraded = migrate(v3) as {version: number; lives: Life[]}
  assert.ok(validSave(upgraded))
  assert.deepEqual(upgraded.lives[0].licenses, ['car'])
})

test('part-time jobs and freelance gigs sit behind one Earn money button on the Career page', () => {
  const teen = lifeAt(15)
  const career = available(teen, 'Career')
  const earn = career.filter(a => a.group === 'Earn money')
  assert.deepEqual(earn.map(a => [a.id, a.opens]), [['earn', 'earn']])
  assert.ok(!career.some(a => a.id.startsWith('part-time-')))
  assert.ok(!available(teen, 'Assets').some(a => a.id.startsWith('earn-')))
  assert.ok(partTimeChoices(teen).some(a => a.id === 'part-time-cashier'))
  assert.ok(gigChoices(teen).length > 0)
  // Taking a part-time job swaps the list for a way to quit it.
  findAction(teen, 'part-time-cashier')!.perform()
  assert.deepEqual(partTimeChoices(teen).map(a => a.id), ['quit-part-time'])
  assert.match(available(teen, 'Career').find(a => a.id === 'earn')!.description, /Your part-time job: cashier/)
})
