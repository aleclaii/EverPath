import assert from 'node:assert/strict'
import test from 'node:test'
import {findStore, storeItem, storeWords, stores, streets} from '../src/data/stores.ts'

const real = ['honda', 'toyota', 'ford', 'chevrolet', 'chevy', 'corvette', 'bmw', 'mercedes', 'ferrari', 'porsche', 'tesla', 'lamborghini', 'audi', 'nissan', 'hyundai', 'kia', 'volkswagen', 'jeep', 'subaru', 'mazda', 'lexus', 'bentley', 'rolls-royce', 'bugatti', 'harley', 'yamaha', 'kawasaki', 'ducati', 'boeing', 'cessna', 'airbus', 'gulfstream', 'learjet', 'beneteau', 'sea-doo']
const dealers = ['cars', 'motorcycles', 'boats', 'aircraft']
const realModels = ['civic', 'accord', 'tahoe', 'silverado', 'corvette', 'outback', 'forester', 'model x', 'model 3', 'cybertruck', 's-class', 'g-wagon', '911', 'cayenne', 'testarossa', 'countach', 'huracan', 'aventador', 'ninja', 'sportster', 'road king', 'panigale', 'monster', 'skyhawk', 'skylane', 'otter', 'beaver', '407', 'jetranger', 'g550', 'g650', 'montauk', 'sonata', 'elantra', 'vespa', 'feadship', 'gulfstream']
/** Edits (insert, delete, substitute) to turn one name into another. */
function distance(a: string, b: string) {
  const row = Array.from({length: b.length + 1}, (_, i) => i)
  for (let i = 1; i <= a.length; i++) {
    let prev = row[0]
    row[0] = i
    for (let j = 1; j <= b.length; j++) {
      const here = row[j]
      row[j] = Math.min(row[j] + 1, row[j - 1] + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1))
      prev = here
    }
  }
  return row[b.length]
}
const ranged = (r: [number, number]) => r[0] <= r[1]

test('every everyday store pool has at least 12 distinct items', () => {
  for (const s of stores.filter(s => s.pool)) {
    assert.ok(new Set(s.pool!.map(i => i.id)).size >= 12, `${s.id} has ${s.pool!.length} items`)
    for (const i of s.pool!) assert.ok((i.weight ?? 1) > 0, i.id)
  }
})

test('homes and vehicles have pools with sane ranges', () => {
  const homes = findStore('realestate')!.homes!
  assert.ok(homes.length >= 8)
  for (const id of ['trailer', 'cottage', 'mansion', 'castle']) assert.ok(homes.some(h => h.id === id), id)
  for (const h of homes) {
    for (const r of [h.price, h.beds, h.baths, h.sqft, h.age]) assert.ok(ranged(r), h.id)
    assert.ok(h.weight > 0, h.id)
  }
  for (const id of dealers) {
    const makes = findStore(id)!.makes!
    assert.ok(makes.length >= 4, id)
    for (const m of makes) {
      assert.ok(m.models.length >= 2, m.name)
      assert.ok(m.weight > 0, m.name)
    }
  }
  const cars = findStore('cars')!.makes!
  assert.ok(cars.length >= 8)
  for (const tier of ['economy', 'mid', 'luxury', 'exotic']) assert.ok(cars.some(m => m.tier === tier), tier)
})

test('satirical makes never use a real brand name', () => {
  for (const id of dealers) for (const make of findStore(id)!.makes!) {
    for (const name of [make.name, ...make.models.map(m => m.name)]) {
      const lower = name.toLowerCase()
      for (const brand of real) assert.ok(!lower.includes(brand), `${name} contains ${brand}`)
    }
  }
})

test('makes and models are never a real name, contain one, or respell one by a letter', () => {
  for (const id of dealers) for (const make of findStore(id)!.makes!) {
    for (const name of [make.name, ...make.models.map(m => m.name)]) {
      const lower = name.toLowerCase()
      for (const known of [...real, ...realModels]) {
        assert.ok(distance(lower, known) > 1, `${name} is one letter from ${known}`)
        if (realModels.includes(known)) assert.ok(!lower.includes(known), `${name} contains ${known}`)
      }
    }
  }
})

test('tiers order prices', () => {
  const cars = findStore('cars')!.makes!
  const mean = (tier: string) => {
    const prices = cars.filter(m => m.tier === tier).flatMap(m => m.models.map(x => x.price))
    return prices.reduce((a, b) => a + b, 0) / prices.length
  }
  assert.ok(mean('economy') < mean('mid'))
  assert.ok(mean('mid') < mean('luxury'))
  assert.ok(mean('luxury') < mean('exotic'))
})

test('every store has name patterns and a type emoji', () => {
  assert.ok(streets.length >= 40)
  for (const s of stores) {
    assert.ok(s.emoji, s.id)
    assert.ok(s.names.length >= 3, s.id)
    for (const pattern of s.names) for (const [, word] of pattern.matchAll(/\{(\w+)\}/g)) {
      assert.ok(word === 'surname' || word === 'street' || word in storeWords, `${s.id}: {${word}}`)
    }
  }
})

test('old item ids still resolve, so old holdings match', () => {
  assert.equal(storeItem('realestate', 'house')?.name, 'Family house')
  assert.equal(storeItem('cars', 'hatchback')?.kind, 'Car')
  assert.equal(storeItem('toys', 'teddy')?.kind, 'Toy')
})
