import assert from 'node:assert/strict'
import test from 'node:test'
import {continents, countries, countriesIn, countryNames, economy, regionOf} from '../src/data/countries.ts'
import {available, findAction, moveChoices} from '../src/sim/actions/index.ts'
import {createLife} from '../src/sim/life.ts'
import {formatMoney} from '../src/sim/queries.ts'
import {storyConditions} from '../src/sim/stories.ts'
import {advance} from '../src/sim/year.ts'

const all = countryNames.map(n => countries[n])

test('every country in the world is listed once, on one of six continents', () => {
  assert.equal(all.length, 197)
  for (const field of ['name', 'iso', 'tag'] as const) assert.equal(new Set(all.map(c => c[field])).size, all.length, `unique ${field}`)
  assert.deepEqual(continents.map(c => countriesIn(c).length), [54, 48, 46, 23, 12, 14])
})

test('each continent has at least ten detailed countries; the rest are scaffolds', () => {
  for (const continent of continents) {
    const detailed = countriesIn(continent).filter(c => c.detailed)
    assert.ok(detailed.length >= 10, `${continent}: ${detailed.length}`)
  }
  for (const c of all) {
    assert.equal(new Set(c.cities).size, c.cities.length, `${c.name} repeats a city`)
    if (c.name === 'Vatican City') continue
    if (c.detailed) assert.ok(c.cities.length >= 5, `${c.name} needs at least five cities`)
    else assert.ok(c.cities.length >= 5 && c.cities.length <= 10, `${c.name} scaffold has ${c.cities.length} cities`)
  }
})

test('codes, flags and economies are well formed', () => {
  for (const c of all) {
    assert.match(c.iso, /^[A-Z]{2}$/, c.name)
    assert.match(c.currency, /^[A-Z]{3}$/, c.name)
    assert.equal([...c.flag].length, 2, `${c.name} flag`)
    assert.ok(c.exchange > 0, c.name)
    assert.ok(c.wages >= 0.2 && c.wages <= 1.15, `${c.name} wages ${c.wages}`)
    assert.ok(c.cost >= 0.2 && c.cost <= 1.2, `${c.name} cost ${c.cost}`)
    assert.ok(c.tax >= 0 && c.tax <= 0.35, `${c.name} tax ${c.tax}`)
    assert.ok(c.medical >= 0 && c.medical <= 250, `${c.name} medical ${c.medical}`)
  }
  assert.deepEqual(economy(85), {wages: 1, cost: 1})
  assert.ok(economy(10).wages > economy(10).cost, 'costs fall faster than wages')
  assert.ok(economy(2).wages < economy(20).wages)
})

test('US states each get one to three cities, and old saves keep their cities', () => {
  const us = countries['United States']
  assert.equal(us.regions.length, 51, '50 states and the District of Columbia')
  for (const r of us.regions) assert.ok(r.cities.length >= 1 && r.cities.length <= 3, r.name)
  assert.equal(regionOf('United States', 'Austin'), 'Texas')
  assert.equal(regionOf('France', 'Paris'), '')
  const before: Record<string, string[]> = {
    'United States': ['Portland', 'Austin', 'Seattle', 'Boston'],
    'Canada': ['Vancouver', 'Halifax', 'Ottawa', 'Calgary'],
    'United Kingdom': ['Bristol', 'York', 'Leeds', 'Cardiff'],
    'Japan': ['Kyoto', 'Kobe', 'Sapporo', 'Sendai'],
  }
  for (const [country, cities] of Object.entries(before)) for (const city of cities) assert.ok(countries[country].cities.includes(city), `${city}, ${country}`)
  assert.deepEqual(['usa', 'canada', 'uk', 'japan'].map(tag => all.find(c => c.tag === tag)?.name), Object.keys(before))
})

test('stories can target a country or a continent, and no tag clashes with another condition', () => {
  const l = createLife('Sam Rivera', 'Female', 'Kenya', 'Nairobi')
  const conditions = storyConditions(l)
  assert.equal(conditions.kenya, true)
  assert.equal(conditions.africa, true)
  assert.equal(conditions.europe, undefined)
  const others = Object.keys(storyConditions(createLife('Sam Rivera', 'Female', 'United States', 'Austin')))
  const tags = new Set([...all.map(c => c.tag), 'africa', 'asia', 'europe', 'north_america', 'south_america', 'oceania'])
  assert.equal(tags.size, all.length + 6)
  for (const key of others) if (key !== 'usa' && key !== 'north_america') assert.ok(!tags.has(key), `${key} is both a place and a condition`)
})

test('a life can begin and age up in every country, with money in its currency', () => {
  for (const c of all) {
    const l = createLife('Sam Rivera', 'Female', c.name, c.cities[0])
    assert.ok(formatMoney(l, 1000).length > 0, c.name)
    l.age = 25
    advance(l)
    assert.equal(l.country, c.name)
  }
})

test('adults move abroad from a world page that lists each continent', () => {
  const l = createLife('Sam Rivera', 'Female', 'United States', 'Austin')
  l.age = 12
  assert.equal(findAction(l, 'move-abroad'), undefined)
  assert.equal(moveChoices(l).length, 0)
  Object.assign(l, {age: 30, money: 5000})
  const opener = available(l, 'Activities').find(a => a.id === 'move-abroad')!
  assert.equal(opener.opens, 'world')
  const europe = moveChoices(l, 'Europe')
  assert.equal(europe.length, 46)
  assert.ok(moveChoices(l, 'North America').every(a => a.id !== 'move-usa'), 'not your own country')
  findAction(l, 'move-germany')!.perform()
  assert.equal(l.country, 'Germany')
  assert.equal(regionOf('Germany', l.city) !== '', true)
  assert.equal(l.money, 3500)
})
