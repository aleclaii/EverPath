import assert from 'node:assert/strict'
import test from 'node:test'
import {findNaming, namingRegions} from '../src/data/naming/index.ts'
import type {NamingRegion} from '../src/data/naming/types.ts'
import {countries} from '../src/data/countries.ts'
import {childName, flavorOf, fullName, givenOf, namingOf, pickNaming, randomName, splitName} from '../src/sim/naming.ts'
import {continueLife, createLife} from '../src/sim/life.ts'
import {migrate} from '../src/sim/migrate.ts'
import {asParent, kin, newcomer} from '../src/sim/people.ts'
import type {Life} from '../src/sim/types.ts'
import {validSave} from '../src/sim/validation.ts'
import {storyTraits} from '../src/sim/director.ts'
import {changeCharacter, randomCharacter} from '../src/ui/newLife.ts'
import {stories, storyConditions} from '../src/sim/stories.ts'

/** The content floor: 30 male, 30 female and 40 family names, single words, no repeats. */
function checkFloor(r: NamingRegion) {
  assert.ok(r.label.trim(), `${r.id} needs a label`)
  assert.ok(r.place.trim(), `${r.id} needs a place phrase`)
  assert.ok(r.male.length >= 30, `${r.id}: ${r.male.length} male names`)
  assert.ok(r.female.length >= 30, `${r.id}: ${r.female.length} female names`)
  if (!['patronymic', 'given-only'].includes(r.surnames)) assert.ok(r.family.length >= 40, `${r.id}: ${r.family.length} family names`)
  for (const [list, names] of [['male', r.male], ['female', r.female], ['family', r.family]] as const) {
    assert.equal(new Set(names).size, names.length, `${r.id} repeats a ${list} name: ${names.filter((n, i) => names.indexOf(n) !== i)}`)
    for (const n of names) assert.ok(/^\S+$/.test(n), `${r.id} ${list} name "${n}" must be one word`)
  }
}

const starting = ['english-speaking', 'hispanic', 'icelandic', 'east-slavic', 'japanese', 'horn-of-africa']

test('each starting region has names and a label', () => {
  for (const id of starting) checkFloor(findNaming(id))
  assert.throws(() => findNaming('atlantis'))
  assert.ok(namingRegions.length >= starting.length)
})

test('an Icelandic child takes the father\'s name', () => {
  const parents = [{name: 'Jón Gunnarsson', gender: 'Male'}, {name: 'Anna Sigurðardóttir', gender: 'Female'}]
  assert.match(childName('icelandic', 'Male', parents).name, / Jónsson$/)
  assert.match(childName('icelandic', 'Female', parents).name, / Jónsdóttir$/)
  assert.match(childName('icelandic', 'Male', [{name: 'Ólafur Jónsson', gender: 'Male'}]).name, / Ólafsson$/)
})

test('a Hispanic child takes both first family names', () => {
  const child = childName('hispanic', 'Female', [
    {name: 'Luis García López', familyName: 'García', gender: 'Male'},
    {name: 'Ana Ruiz Pérez', familyName: 'Ruiz', gender: 'Female'},
  ])
  assert.match(child.name, / García Ruiz$/)
  assert.equal(child.familyName, 'García')
})

test('an East Slavic daughter of Ivanov is Ivanova', () => {
  const child = childName('east-slavic', 'Female', [{name: 'Ivan Ivanov', familyName: 'Ivanov', gender: 'Male'}])
  assert.match(child.name, / Ivanova$/)
  assert.equal(child.familyName, 'Ivanov')
})

test('a Japanese name shows the family name first', () => {
  assert.equal(fullName('japanese', 'Haruto', 'Sato', 'Male'), 'Sato Haruto')
  assert.equal(givenOf({name: 'Sato Haruto', naming: 'japanese'}), 'Haruto')
  const child = childName('japanese', 'Male', [{name: 'Sato Haruto', naming: 'japanese', gender: 'Male'}])
  assert.match(child.name, /^Sato /)
  assert.equal(child.familyName, 'Sato')
})

test('a Horn of Africa child takes the father\'s given name', () => {
  for (const gender of ['Female', 'Male']) assert.match(childName('horn-of-africa', gender, [{name: 'Abebe Kebede', gender: 'Male'}]).name, / Abebe$/)
})

test('typed names split by the region\'s order, and one word works', () => {
  assert.equal(splitName('japanese', 'Sato Yui').familyName, 'Sato')
  assert.deepEqual(splitName('english-speaking', 'Madonna'), {name: 'Madonna', familyName: ''})
  assert.equal(splitName('hispanic', 'Ana Ruiz Pérez').familyName, 'Ruiz')
  assert.equal(splitName('east-slavic', 'Anna Ivanova').familyName, 'Ivanov')
  const child = childName('english-speaking', 'Female', [{name: 'Madonna', familyName: ''}])
  assert.ok(child.name.trim())
})

const base = namingRegions.filter(r => !r.parent)

test('every country names a naming region', () => {
  for (const c of Object.values(countries)) assert.doesNotThrow(() => findNaming(c.naming), c.name)
  for (const id of ['United States', 'Canada', 'Australia', 'United Kingdom', 'New Zealand', 'Germany', 'United Arab Emirates', 'Qatar', 'Kuwait', 'Bahrain']) assert.equal(countries[id].diverse, true, id)
  assert.ok(!countries.Japan.diverse)
  assert.equal(namingOf('Iceland'), 'icelandic')
  assert.equal(namingOf('Mexico'), 'hispanic')
})

test('every region meets the content floor', () => {
  for (const r of namingRegions) {
    checkFloor(r)
    if (r.parent) assert.ok(base.some(b => b.id === r.parent), `${r.id} names a missing parent ${r.parent}`)
  }
  const used = new Set(Object.values(countries).map(c => c.naming))
  for (const r of namingRegions) assert.ok(used.has(r.id), `no country uses ${r.id}`)
})

test('every group from the design exists', () => {
  assert.ok(base.length >= 30, `${base.length} base regions`)
  assert.equal(new Set(namingRegions.map(r => r.id)).size, namingRegions.length)
  assert.equal(new Set(namingRegions.map(r => r.label)).size, namingRegions.length)
})

test('gendered rules give female forms', () => {
  const female = (id: string, family: string) => fullName(id, 'X', family, 'Female').split(' ').at(-1)
  assert.equal(female('greek', 'Papadopoulos'), 'Papadopoulou')
  assert.equal(female('west-slavic-baltic', 'Kowalski'), 'Kowalska')
  assert.equal(female('west-slavic-baltic', 'Novák'), 'Nováková')
  assert.equal(splitName('west-slavic-baltic', 'Eva Nováková').familyName, 'Novák')
  for (const r of namingRegions.filter(r => r.surnames === 'gendered')) assert.ok(r.feminine, `${r.id} needs feminine`)
  for (const r of namingRegions.filter(r => r.surnames === 'patronymic')) assert.ok(r.patronym, `${r.id} needs patronym`)
})

test('Indonesia gives one name', () => {
  const n = randomName(namingOf('Indonesia'), 'Female')
  assert.equal(n.familyName, '')
  assert.ok(!n.name.includes(' '))
})

test('every region has a flavor pack', () => {
  for (const r of base) {
    assert.ok(r.flavor, `${r.id} has no flavor pack`)
    for (const [list, items] of Object.entries(r.flavor!)) {
      assert.ok(items.length >= (list === 'disasters' ? 2 : 5), `${r.id} ${list}: ${items.length}`)
      assert.equal(new Set(items).size, items.length, `${r.id} repeats a ${list} entry`)
    }
  }
  assert.deepEqual(flavorOf('southeast-asian-mononym'), findNaming('southeast-asian').flavor)
})

/** Run `body` with Math.random fixed at `value`. */
function pinned<T>(value: number, body: () => T): T {
  const random = Math.random
  Math.random = () => value
  try {
    return body()
  } finally {
    Math.random = random
  }
}

test('family gets birth-region names, newcomers get local ones', () => {
  const l = createLife(undefined, 'Female', 'Japan')
  assert.equal(l.naming, 'japanese')
  assert.ok(l.familyName)
  assert.ok(l.name.startsWith(l.familyName + ' '), l.name)
  for (const p of l.family) {
    assert.equal(p.naming, 'japanese', p.role)
    if (['Mother', 'Father', 'Sibling'].includes(p.role)) assert.ok(p.name.startsWith(l.familyName + ' ') || p.role === 'Mother', `${p.role} ${p.name}`)
  }
  l.country = 'Brazil'
  assert.equal(pinned(0.99, () => newcomer(l, 'Friend', 20)).naming, namingOf('Brazil'))
})

test('foreign names follow diverse', () => {
  const l = createLife(undefined, 'Male', 'Brazil')
  pinned(0.2, () => {
    assert.equal(pickNaming(l), 'lusophone')
    l.country = 'Canada'
    assert.notEqual(pickNaming(l), 'english-speaking')
    assert.equal(kin(l, 'Child', 0, [asParent(l)]).naming, 'lusophone')
  })
  l.country = 'Indonesia'
  for (let i = 0; i < 200; i++) assert.ok(!['southeast-asian', 'southeast-asian-mononym'].includes(pinned(0.01, () => pickNaming(l))) || false)
})

test('children follow the region rule', () => {
  const l = createLife('Jón Ólafsson', 'Male', 'Iceland')
  const partner = newcomer(l, 'Partner', 30)
  let baby = kin(l, 'Child', 0, [asParent(l), partner])
  for (let i = 0; i < 100 && baby.gender !== 'Female'; i++) baby = kin(l, 'Child', 0, [asParent(l), partner])
  assert.match(baby.name, / Jónsdóttir$/)
  assert.equal(l.familyName, 'Ólafsson')
})

test('an heir keeps their own naming and the world', () => {
  const parent = createLife(undefined, 'Female', 'Japan')
  parent.country = 'France'
  parent.city = 'Paris'
  const child = kin(parent, 'Child', 20, [asParent(parent)])
  parent.family.push(child)
  parent.alive = false
  parent.age = 60
  parent.world.events = [{id: 'w1', kind: 'war', countries: ['Fiji', 'Iceland'], started: 2080, ends: 2083}]
  const heir = continueLife(parent, child.id)
  assert.equal(heir.naming, 'japanese')
  assert.equal(heir.familyName, child.familyName)
  assert.equal(heir.world.events.length, 1)
  assert.notEqual(heir.world.events[0], parent.world.events[0])
  assert.deepEqual(heir.world.events[0], parent.world.events[0])
})

test('a version 9 save upgrades to 10', () => {
  const l = createLife(undefined, 'Female', 'Mexico') as Partial<Life> & Life
  l.country = 'France'
  l.city = 'Paris'
  l.family.push(newcomer(l, 'Friend', 20))
  l.pending = 'no_such_story'
  const old = JSON.parse(JSON.stringify(l))
  for (const k of ['naming', 'familyName', 'world', 'generated']) delete old[k]
  for (const p of old.family) delete p.naming, delete p.familyName
  const names = [old.name, ...old.family.map((p: {name: string}) => p.name)]
  const up = migrate({version: 9, active: l.id, lives: [old], earned: ['birth']}) as {version: number; lives: Life[]}
  assert.equal(up.version, 13)
  const life = up.lives[0]
  assert.equal(life.naming, 'hispanic')
  assert.equal(life.family.find(p => p.role === 'Mother')!.naming, 'hispanic')
  assert.equal(life.family.find(p => p.role === 'Friend')!.naming, namingOf('France'))
  assert.equal(life.familyName, old.name.split(' ').at(-1))
  assert.deepEqual([life.name, ...life.family.map(p => p.name)], names)
  for (const p of life.family) assert.equal(p.familyName, p.name.split(' ').at(-1))
  assert.deepEqual(life.world, {events: []})
  assert.equal(life.generated, null)
  assert.equal(life.pending, null)
  assert.ok(validSave(up))
})

test('validation rejects an unknown naming region', () => {
  const l = createLife()
  const save = {version: 13, active: l.id, lives: [l], earned: ['birth']}
  assert.ok(validSave(save))
  assert.equal(validSave({...save, lives: [{...l, naming: 'atlantis'}]}), false)
  assert.equal(validSave({...save, lives: [{...l, world: {events: [{kind: 'war'}]}}]}), false)
  assert.equal(validSave({...save, lives: [{...l, family: [{...l.family[0], naming: 'atlantis'}]}]}), false)
})

const regionKey = (id: string) => 'region_' + id.replace(/-/g, '_')

test('every region has its own stories', () => {
  for (const r of base) {
    const own = stories.filter(s => s.requires?.includes(regionKey(r.id)))
    assert.ok(own.length >= 2, `${r.id}: ${own.length} stories`)
    const moods = new Set(own.map(s => storyTraits(s).mood))
    assert.ok(moods.has('hopeful') && moods.size >= 2, `${r.id}: moods ${[...moods]}`)
    for (const s of own) assert.ok(s.id.startsWith(r.id.replace(/-/g, '_') + '_'), `${s.id} is labelled with its region`)
  }
  const indonesia = createLife(undefined, 'Female', 'Indonesia')
  const conditions = storyConditions(indonesia)
  assert.equal(conditions.region_southeast_asian, true)
  assert.equal(conditions.region_japanese, false)
  for (const r of base) assert.ok(regionKey(r.id) in conditions, `${regionKey(r.id)} is always present`)
})

test('Icelandic patronyms use the right form of the father’s name', () => {
  const patronym = findNaming('icelandic').patronym!
  const cases: [string, string, string][] = [
    ['Jón', 'Female', 'Jónsdóttir'], ['Ólafur', 'Male', 'Ólafsson'], ['Magnús', 'Male', 'Magnússon'],
    ['Árni', 'Male', 'Árnason'], ['Helgi', 'Female', 'Helgadóttir'], ['Egill', 'Male', 'Egilsson'],
    ['Þórður', 'Male', 'Þórðarson'], ['Hörður', 'Female', 'Harðardóttir'], ['Pétur', 'Male', 'Pétursson'],
    ['Sigurður', 'Male', 'Sigurðsson'], ['Sigurður', 'Female', 'Sigurðardóttir'], ['Baldur', 'Male', 'Baldursson'],
    ['Haukur', 'Female', 'Hauksdóttir'], ['Atli', 'Nonbinary', 'Atlabur'],
  ]
  for (const [father, gender, expected] of cases) assert.equal(patronym(father, gender), expected, `${father} (${gender})`)
})

test('a random name never repeats the given name as the family name', () => {
  for (const r of namingRegions) {
    const shared = [...r.male, ...r.female].filter(n => r.family.includes(n))
    if (!shared.length) continue
    for (let i = 0; i < 20000; i++) {
      const gender = i % 2 ? 'Female' : 'Male'
      const n = randomName(r.id, gender)
      assert.notEqual(givenOf({name: n.name, familyName: n.familyName, naming: r.id}), n.familyName, `${r.id}: ${n.name}`)
    }
  }
})

// Fixes from the final review.

test('a patronym typed or rolled for a new life matches the father', () => {
  const cases: [string, string][] = [['Iceland', 'icelandic'], ['Mongolia', 'mongolian'], ['Ethiopia', 'horn-of-africa']]
  for (const [country, naming] of cases) {
    for (const gender of ['Female', 'Male']) {
      for (let i = 0; i < 20; i++) {
        const typed = randomName(naming, gender).name
        const l = createLife(typed, gender, country)
        const father = l.family.find(p => p.role === 'Father')!
        assert.equal(l.name, typed)
        assert.equal(findNaming(naming).patronym!(givenOf(father), gender), l.familyName, `${typed}: father ${father.name}`)
      }
    }
  }
  assert.doesNotThrow(() => createLife('Bob Smith', 'Male', 'Iceland'))
})

test('an heir keeps the child’s gender', () => {
  for (let i = 0; i < 12; i++) {
    const parent = createLife(undefined, 'Female', 'Russia')
    const child = kin(parent, 'Child', 20, [asParent(parent)])
    parent.family.push(child)
    parent.alive = false
    parent.age = 60
    assert.equal(continueLife(parent, child.id).gender, child.gender)
  }
})

test('names from before version 10 read the right first name in family-first regions', () => {
  assert.equal(givenOf({name: 'Rowan Okada', familyName: 'Okada', naming: 'japanese'}), 'Rowan')
  assert.equal(givenOf({name: 'Okada Rowan', familyName: 'Okada', naming: 'japanese'}), 'Rowan')
  assert.equal(givenOf({name: 'Okada Rowan', naming: 'japanese'}), 'Rowan')
  const l = createLife(undefined, 'Female', 'Japan')
  const old = JSON.parse(JSON.stringify(l))
  for (const k of ['naming', 'familyName', 'world', 'generated']) delete old[k]
  old.name = 'Rowan Okada'
  old.family.forEach((p: Record<string, unknown>, i: number) => {
    delete p.naming
    delete p.familyName
    p.name = `${['Mia', 'Ken', 'Yui', 'Sora', 'Ren', 'Aoi'][i]} Okada`
  })
  // A coworker an earlier upgrade step already made with the new rules keeps them.
  old.family.push({...newcomer(l, 'Friend', 30), name: 'Sato Haruto', naming: 'japanese', familyName: 'Sato'})
  const up = migrate({version: 9, active: l.id, lives: [old], earned: ['birth']}) as {lives: Life[]}
  const life = up.lives[0]
  assert.equal(givenOf(life), 'Rowan')
  assert.equal(givenOf(life.family.find(p => p.role === 'Mother')!), 'Mia')
  const friend = life.family.find(p => p.name === 'Sato Haruto')!
  assert.equal(friend.familyName, 'Sato')
  assert.equal(givenOf(friend), 'Haruto')
  assert.ok(validSave(up))
})

test('changing gender or country re-rolls a generated name, never a typed one', () => {
  const rolled = randomName('east-slavic', 'Female').name
  const form = {...randomCharacter(), country: 'Russia', gender: 'Female', name: rolled, rolled}
  const male = changeCharacter(form, {gender: 'Male'})
  assert.ok(findNaming('east-slavic').male.includes(givenOf({name: male.name, naming: 'east-slavic'})), male.name)
  assert.equal(male.rolled, male.name)
  const japan = changeCharacter(form, {country: 'Japan'})
  assert.ok(findNaming('japanese').female.includes(givenOf({name: japan.name, naming: 'japanese'})), japan.name)
  const typed = changeCharacter({...form, name: 'Sam Rivera'}, {gender: 'Male'})
  assert.equal(typed.name, 'Sam Rivera')
  assert.equal(typed.gender, 'Male')
})

test('regional stories fit the player: a living grandparent where one is spoken to, no school for adults', () => {
  const byId = (id: string) => stories.find(s => s.id === id)!
  const withGrandparent = ['italian_sunday_lunch', 'east_slavic_maslenitsa', 'romanian_winter_wolves', 'chinese_lunar_new_year', 'korean_chuseok',
    'vietnamese_typhoon_rice', 'southeast_asian_water_festival', 'horn_of_africa_coffee_ceremony', 'caucasus_supra', 'caucasus_mountain_road']
  for (const id of withGrandparent) assert.ok(byId(id).requires!.includes('grandparent'), id)
  const l = createLife(undefined, 'Female', 'Italy')
  l.age = 30
  assert.equal(storyConditions(l).grandparent, true)
  for (const p of l.family.filter(p => p.role === 'Grandparent')) p.alive = false
  assert.equal(storyConditions(l).grandparent, false)
  for (const s of stories.filter(s => s.requires?.some(r => r.startsWith('region_')))) {
    const text = [s.description, ...s.choices.flatMap(c => [c.text, c.outcome])].join(' ')
    if (/\b(school|class|homework)\b/i.test(text)) assert.ok(s.requires!.includes('student') || (s.maxAge ?? 150) <= 18, `${s.id} sends an adult to school`)
  }
})
