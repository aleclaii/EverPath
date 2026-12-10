import assert from 'node:assert/strict'
import test from 'node:test'
import {migrate} from '../src/sim/migrate.ts'
import {clubs, clubsOfferedPerYear} from '../src/data/clubs.ts'
import {activities} from '../src/data/activities.ts'
import {available, clubChoices, findAction, interactions} from '../src/sim/actions/index.ts'
import {createLife, starter} from '../src/sim/life.ts'
import {inGroup, newcomer} from '../src/sim/people.ts'
import {freeHours, weeklySchedule} from '../src/sim/schedule.ts'
import {clubOffer, joinClub, startClass} from '../src/sim/school.ts'
import {statNames, type Life} from '../src/sim/types.ts'
import {validSave} from '../src/sim/validation.ts'
import {advance, educationYear, finances} from '../src/sim/year.ts'
import {petsYear} from '../src/sim/growingUp.ts'
import {diedLabel} from '../src/ui/relationships.ts'

function act(l: Life, section: string, id: string) {
  const action = available(l, section).find(a => a.id === id) ?? findAction(l, id)
  assert.ok(action, `${id} is available`)
  action.perform()
}

/** A life aged up to `age` with every story resolved. */
function withRandom<T>(value: number, run: () => T): T {
  const real = Math.random
  Math.random = () => value
  try { return run() } finally { Math.random = real }
}

function grownTo(age: number) {
  const l = createLife('Sam Rivera', 'Female', 'Canada', 'Halifax')
  while (l.age < age) {
    advance(l)
    if (l.pending) l.pending = null
    l.alive = true
  }
  return l
}

test('the club catalog has 200 clubs and offers 20 age-appropriate ones each year', () => {
  assert.equal(clubs.length, 200)
  assert.equal(new Set(clubs.map(c => c.id)).size, 200)
  const l = grownTo(12)
  const offer = clubOffer(l)
  assert.equal(offer.length, clubsOfferedPerYear)
  assert.ok(offer.every(c => c.minAge <= 12))
  assert.deepEqual(clubOffer(l).map(c => c.id), offer.map(c => c.id), 'same offer until the player ages up')
  l.age++
  assert.notDeepEqual(clubOffer(l).map(c => c.id), offer.map(c => c.id))
})

test('school starts a class with a teacher, and each new stage brings a new class', () => {
  const l = grownTo(5)
  const firstClass = inGroup(l, 'class')
  assert.equal(firstClass.filter(p => p.role === 'Classmate').length, 10)
  assert.equal(firstClass.filter(p => p.role === 'Teacher').length, 1)
  assert.equal(Object.keys(l.subjects).length, 6)
  const middle = grownTo(11)
  assert.ok(middle.entries.some(e => e.title === 'Report card'))
  assert.ok(Object.keys(middle.subjects).includes('History'))
})

test('the week deducts sleep and school, clubs add hours, and a full week blocks joining', () => {
  const l = grownTo(14)
  const {items, free} = weeklySchedule(l)
  assert.equal(items.find(i => i.label === 'Sleep')!.hours, 56)
  assert.equal(items.find(i => i.label === 'High school')!.hours, 35)
  assert.equal(free, 168 - 56 - 21 - 35 - 10)

  const before = freeHours(l)
  const choice = clubChoices(l).find(a => !a.reason)!
  choice.perform()
  assert.equal(l.clubs.length, 1)
  assert.ok(freeHours(l) < before)
  const clubId = l.clubs[0].id
  assert.ok(inGroup(l, 'club:' + clubId).length >= 3, 'club has members')

  // Fill the week until no club fits.
  for (const club of clubs.filter(c => c.minAge <= 14)) {
    if (freeHours(l) - club.hours >= 7) joinClub(l, club)
  }
  assert.ok(clubChoices(l).filter(a => !l.clubs.some(c => 'join-' + c.id === a.id)).every(a => a.reason.includes('hours')))

  act(l, 'Career', 'leave-' + clubId)
  assert.equal(inGroup(l, 'club:' + clubId).length, 0)
  assert.ok(!l.family.some(p => p.role === 'Clubmate' && !p.groups?.length), 'club-only members are forgotten')
})

test('graduation ends clubs and class', () => {
  const l = grownTo(17)
  joinClub(l, clubs[0])
  l.age = 18
  educationYear(l)
  assert.equal(l.clubs.length, 0)
  assert.equal(inGroup(l, 'class').length, 0)
  assert.deepEqual(l.subjects, {})
})

test('classmates can become friends and teachers help the weakest subject', () => {
  const l = grownTo(9)
  // A fresh class, so no one in it has died or left on the way to 9.
  startClass(l)
  const classmate = inGroup(l, 'class').find(p => p.role === 'Classmate')!
  classmate.bond = 64
  // A middling talk (score 50, strength 0.72) still adds 5, enough to cross 65.
  for (const s of statNames) l.stats[s] = 50
  classmate.stats.happiness = 50
  classmate.trait = l.trait === 'Curious' ? 'Patient' : 'Curious'
  classmate.memories = []
  withRandom(0.5, () => interactions(l, classmate).find(a => a.id === 'befriend')!.perform())
  assert.equal(classmate.bond, 69)
  assert.equal(classmate.role, 'Friend')
  assert.ok(classmate.groups?.includes('class'), 'still in your class')

  const teacher = inGroup(l, 'class').find(p => p.role === 'Teacher')!
  const [weakest, before] = Object.entries(l.subjects).sort((a, b) => a[1] - b[1])[0]
  teacher.bond = 50
  teacher.stats.happiness = 50
  teacher.trait = classmate.trait
  teacher.memories = []
  withRandom(0.5, () => interactions(l, teacher).find(a => a.id === 'extra-help')!.perform())
  // Score 50 gives a strength of 0.72, so ten points of help become 7.
  assert.equal(l.subjects[weakest], before + 7)
})

test('a professor gives extra help at university, lifting the overall grade', () => {
  const l = createLife('Sam Rivera', 'Female', 'Canada', 'Halifax')
  Object.assign(l, {age: 19, enrolled: 'University', major: 'Science', yearsLeft: 4, grade: 60, trait: 'Curious', subjects: {}})
  for (const s of statNames) l.stats[s] = 50
  startClass(l, 'Professor')
  const prof = inGroup(l, 'class').find(p => p.role === 'Teacher')!
  Object.assign(prof, {bond: 50, trait: 'Patient', memories: []})
  prof.stats.happiness = 50
  const help = interactions(l, prof).find(a => a.id === 'extra-help')
  assert.ok(help, 'offered at university')
  // Score 50 gives a strength of 0.72, so ten points of help become 7.
  const text = withRandom(0.5, () => help.perform())
  assert.equal(l.grade, 67)
  assert.match(text, /Your grades are now 67%\.$/)
  assert.doesNotMatch(text, /undefined/)
})

test('a class whose teacher has died gets a new one at the next age-up', () => {
  for (const [age, title] of [[7, 'Teacher'], [19, 'Professor']] as const) {
    const l = createLife('Sam Rivera', 'Female', 'Canada', 'Halifax')
    l.age = age
    if (age === 19) Object.assign(l, {enrolled: 'University', major: 'Science', yearsLeft: 4, subjects: {}})
    startClass(l, age === 19 ? 'Professor' : undefined)
    const old = inGroup(l, 'class').find(p => p.role === 'Teacher')!
    old.alive = false
    advance(l)
    const teachers = inGroup(l, 'class').filter(p => p.role === 'Teacher')
    assert.equal(teachers.length, 1, `a living teacher at ${l.age}`)
    assert.notEqual(teachers[0].id, old.id)
    assert.equal(teachers[0].occupation, title)
  }
})

test('part-time work pays yearly and once-a-year actions are limited', () => {
  const l = grownTo(15)
  l.stats.smarts = 90
  act(l, 'Career', 'part-time-cashier')
  assert.ok(weeklySchedule(l).items.some(i => i.label === 'Cashier'))
  finances(l)
  assert.ok(l.lastIncome > 12 * 12 * 40 * 0.9 * 0.5, 'cashier wages are part of income')

  act(l, 'Activities', 'party')
  const popularity = l.popularity
  const party = available(l, 'Activities').find(a => a.id === 'party')!
  assert.equal(party.remaining, 0)
  assert.match(party.perform(), /won't make any more difference/)
  assert.equal(l.popularity, popularity, 'a second party this year changes nothing')
})

test('driving lessons lead to a license, and college applications set tuition', () => {
  const l = grownTo(16)
  l.money = 5000
  for (let i = 0; i < 2; i++) act(l, 'Activities', 'lessons')
  while (!l.licenses.includes('car')) act(l, 'Activities', 'driving-test')
  assert.ok(l.achievements.includes('licensed'))

  const student = grownTo(17)
  student.subjects = {}
  student.grade = 99
  act(student, 'Career', 'apply')
  assert.equal(student.college, 'State university', 'grades alone are not enough for an elite school')
  for (const club of clubs.slice(0, 2)) joinClub(student, club)
  student.clubs.forEach(c => (c.captain = true))
  student.thisYear = []
  act(student, 'Career', 'apply')
  assert.equal(student.college, 'Elite university')
  Object.assign(student, {age: 18, scholarship: false})
  act(student, 'Career', 'degree-Arts')
  assert.equal(student.debt, 7000)
})

test('pets join the family and eventually pass away', () => {
  const l = createLife()
  l.age = 30
  l.money = 1000
  act(l, 'Activities', 'adopt-pet')
  assert.equal(l.pets.length, 1)
  for (let i = 0; i < 50; i++) petsYear(l)
  assert.equal(l.pets[0].alive, false)
})

test('learning to ride a bike unlocks bike rides', () => {
  const l = grownTo(6)
  l.firsts = l.firsts.filter(f => f !== 'bike')
  const bike = () => available(l, 'Activities').find(a => a.id === 'bike')
  assert.equal(bike()?.reason, 'Practice riding a bike first.')
  while (!l.firsts.includes('bike')) { l.thisYear = []; act(l, 'Activities', 'learn-bike') }
  assert.equal(bike()?.reason, '')
  assert.ok(l.firsts.includes('word') && l.firsts.includes('steps'))
})

test('activities that open soon are listed greyed out with the reason, a few per group', () => {
  const l = grownTo(6)
  const list = available(l, 'Activities')
  const diary = list.find(a => a.id === 'diary')!
  assert.equal(diary.reason, 'Opens at age 7.')
  assert.throws(() => diary.perform(), /Opens at age 7/)
  for (const a of activities.filter(a => a.minAge > 9)) assert.ok(!list.some(x => x.id === a.id), `${a.id} is too far off to list`)
  const upcoming = list.filter(a => a.reason.startsWith('Opens at age'))
  assert.ok(upcoming.length > 0)
  for (const group of new Set(upcoming.map(a => a.group))) assert.ok(upcoming.filter(a => a.group === group).length <= 2, `at most two upcoming ${group} activities`)
  // Teens see moving abroad before they can do it.
  const teen = grownTo(16)
  assert.equal(available(teen, 'Activities').find(a => a.id === 'move-abroad')?.reason, 'Opens at age 18.')
})

test('people and pets who have died say how long ago', () => {
  const l = grownTo(10)
  const grandparent = newcomer(l, 'Grandparent', 84)
  grandparent.alive = false
  l.family.push(grandparent)
  assert.equal(diedLabel(l, grandparent), 'Remembered')
  l.entries.unshift({id: 'gone', age: l.age - 2, category: 'Family', title: 'Remembering ' + grandparent.name, text: ''})
  assert.equal(diedLabel(l, grandparent), 'Died 2 years ago')
  l.pets = [{id: 'p1', name: 'Biscuit', species: 'Dog', age: 40, bond: 60, alive: true}]
  petsYear(l)
  assert.equal(diedLabel(l, l.pets[0]), 'Died this year')
  l.age++
  assert.equal(diedLabel(l, l.pets[0]), 'Died 1 year ago')
})

test('version 1 saves are upgraded to the current version', () => {
  const save = starter() as unknown as Record<string, unknown>
  const life = (save.lives as Record<string, unknown>[])[0]
  for (const key of ['subjects', 'clubs', 'popularity', 'detentions', 'college', 'skills', 'firsts', 'pets', 'partTime', 'allowance', 'license', 'drivingLessons', 'parentsTogether', 'thisYear']) delete life[key]
  Object.assign(life, {club: false, milestones: []})
  life.family = (life.family as {groups?: string[]}[]).map(({groups: _groups, ...p}) => p)
  save.version = 1
  assert.equal(validSave(save), false)
  const upgraded = migrate(save)
  assert.ok(validSave(upgraded))
  const l = upgraded.lives[0]
  assert.equal(Object.keys(l.subjects).length, 6, 'a 16-year-old gets high school subjects')
  assert.ok(inGroup(l, 'class').length > 0, 'and a class')
  assert.ok(l.firsts.includes('teen'))
})

test("new people never share the player's full name", () => {
  for (let i = 0; i < 50; i++) {
    const l = createLife('Alex Morgan')
    assert.ok(l.family.every(p => p.name !== l.name))
    for (let j = 0; j < 40; j++) assert.notEqual(newcomer(l, 'Clubmate', 16, 'Morgan').name, l.name)
  }
})

test('each childhood stage has its own activities, and some stay available after it', () => {
  // [first age, last age, activities for this stage only, activities that stay available]
  const stages: [number, number, string[], string[]][] = [
    [0, 3, ['peekaboo', 'bath', 'stroller', 'sandbox', 'rhymes'], []],
    [4, 8, ['dressup', 'fort', 'tag'], ['garden', 'puzzle']],
    [9, 13, ['treehouse', 'cards', 'sleepover', 'lemonade'], ['experiment', 'chess', 'laps', 'cook']],
    [14, 17, ['cram', 'mall', 'garageband', 'gameday', 'entrance'], ['run', 'yoga', 'hike', 'haircut', 'photos', 'story', 'podcast', 'news', 'thrift', 'concert']],
  ]
  for (const [first, last, only, lasting] of stages) {
    for (const id of only) {
      const a = activities.find(a => a.id === id)!
      assert.ok(a.minAge >= first && a.maxAge === last, `${id} is only for ages ${first}–${last}`)
    }
    for (const id of lasting) assert.equal(activities.find(a => a.id === id)!.maxAge, undefined, `${id} stays available`)
    const l = grownTo(last)
    l.firsts.push('swim')
    const ids = () => available(l, 'Activities').map(a => a.id)
    for (const id of [...only, ...lasting]) assert.ok(ids().includes(id), `${id} is available at ${last}`)
    l.age = last + 1
    for (const id of only) assert.ok(!ids().includes(id), `${id} is gone at ${last + 1}`)
    for (const id of lasting) assert.ok(ids().includes(id), `${id} is still available at ${last + 1}`)
  }
})

test('action ids are unique at every age, and new activities pay and move grades', () => {
  for (let age = 0; age <= 18; age++) {
    const l = grownTo(age)
    const ids = ['Activities', 'Career', 'Relationships', 'Assets'].flatMap(section => available(l, section).map(a => a.id))
    assert.equal(new Set(ids).size, ids.length, `duplicate action id at age ${age}`)
  }
  const kid = grownTo(10)
  const money = kid.money
  act(kid, 'Activities', 'lemonade')
  assert.equal(kid.money, money + 15)
  assert.equal(kid.ledger[0].label, 'Run a lemonade stand')
  const teen = grownTo(15)
  teen.subjects = Object.fromEntries(Object.keys(teen.subjects).map(k => [k, 60]))
  act(teen, 'Activities', 'cram')
  assert.ok(Object.values(teen.subjects).every(g => g > 60))
})
