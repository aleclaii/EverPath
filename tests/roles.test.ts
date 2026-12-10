import assert from 'node:assert/strict'
import test from 'node:test'
import {available, interactions} from '../src/sim/actions/index.ts'
import {createLife} from '../src/sim/life.ts'
import {inGroup, newcomer} from '../src/sim/people.ts'
import {classLabel} from '../src/sim/school.ts'
import {salary} from '../src/sim/queries.ts'
import {statNames, type Life, type Person, type Role} from '../src/sim/types.ts'
import {boss, startJob, team} from '../src/sim/work.ts'
import {romanceOk} from '../src/sim/romance.ts'
import {educationYear} from '../src/sim/year.ts'

function withRandom<T>(value: number, run: () => T): T {
  const original = Math.random
  Math.random = () => value
  try {
    return run()
  } finally {
    Math.random = original
  }
}

/** A life at `age` with every stat at 50, and one person in `role` with bond and mood at 50. */
function setup(age: number, role: Role, groups: string[]) {
  const l = createLife('Test Person', 'Female', 'United States', 'Portland')
  Object.assign(l, {age, trait: 'Curious', money: 10000, popularity: 40})
  for (const s of statNames) l.stats[s] = 50
  const p = newcomer(l, role, 40)
  Object.assign(p, {bond: 50, trait: 'Patient', memories: [], groups, love: {status: 'single'}})
  p.stats.happiness = 50
  l.family.push(p)
  return {l, p}
}

function schoolSetup() {
  const s = setup(10, 'Teacher', ['class'])
  s.l.subjects = {Math: 70, Reading: 70}
  s.l.grade = 70
  return s
}

/** A job with the boss and one colleague at 50, bond and mood 50. */
function workSetup() {
  const s = setup(30, 'Colleague', ['work'])
  startJob(s.l, 'Technology')
  s.l.family = s.l.family.filter(p => p === s.p || !p.groups?.includes('work'))
  const b = newcomer(s.l, 'Boss', 45)
  Object.assign(b, {bond: 50, trait: 'Patient', memories: [], groups: ['work'], love: {status: 'single'}})
  b.stats.happiness = 50
  s.l.family.push(b)
  return {...s, b}
}

function press(l: Life, p: Person, id: string, random = 0.5) {
  l.thisYear = []
  const a = interactions(l, p).find(x => x.id === id)
  assert.ok(a, `${id} is offered`)
  assert.equal(a.reason, '', `${id} is open`)
  return withRandom(random, () => a.perform())
}

test('clowning around wins classmates and costs the teacher\'s goodwill and your grade', () => {
  // Hostile, score 50: strength 2/3. Bond -8 -> -5 (rounded), popularity 4 -> 3, grades -3 -> -2.
  const {l, p} = schoolSetup()
  press(l, p, 'clown')
  assert.equal(p.bond, 45)
  assert.equal(l.popularity, 43)
  assert.deepEqual(l.subjects, {Math: 68, Reading: 68})
  // Not offered before age 5.
  const small = setup(4, 'Teacher', ['class'])
  small.l.subjects = {Math: 70}
  assert.equal(interactions(small.l, small.p).find(a => a.id === 'clown'), undefined)
})

test('buttering up a teacher can nudge a grade', () => {
  // Score 50 (middle): the grade stays. Bond, mood, calm and smarts all maxed give 90 (high): +2.
  const mid = schoolSetup()
  press(mid.l, mid.p, 'butter-up')
  assert.deepEqual(mid.l.subjects, {Math: 70, Reading: 70})
  assert.equal(mid.p.bond, 54)
  const high = schoolSetup()
  Object.assign(high.l.stats, {smarts: 100, stress: 0})
  Object.assign(high.p, {bond: 100})
  high.p.stats.happiness = 100
  press(high.l, high.p, 'butter-up')
  assert.deepEqual(high.l.subjects, {Math: 72, Reading: 72})
})

test('enrolling at university starts a class with a professor, and graduating ends it', () => {
  const l = createLife('Test Person', 'Female', 'United States', 'Portland')
  Object.assign(l, {age: 18, grade: 70, dropped: false, enrolled: '', job: null, subjects: {}})
  assert.equal(classLabel(l), undefined)
  available(l, 'Career').find(a => a.id === 'degree-Arts')!.perform()
  assert.ok(l.enrolled)
  assert.equal(classLabel(l), l.college || l.enrolled)
  const members = inGroup(l, 'class')
  assert.equal(members.filter(p => p.role === 'Teacher').length, 1)
  assert.equal(members.find(p => p.role === 'Teacher')!.occupation, 'Professor')
  assert.ok(members.some(p => p.role === 'Classmate'))
  l.age = 21
  l.yearsLeft = 1
  educationYear(l)
  assert.equal(l.enrolled, '')
  assert.equal(inGroup(l, 'class').length, 0)
  assert.equal(classLabel(l), undefined)
})

test('an adult student can flirt with a professor near their age; a school teacher never', () => {
  const offered = (l: Life, p: Person) => interactions(l, p).map(a => a.id).filter(id => id === 'flirt' || id === 'seduce')
  const prof = setup(22, 'Teacher', ['class'])
  prof.l.enrolled = 'University'
  Object.assign(prof.p, {age: 26, occupation: 'Professor'})
  assert.deepEqual(offered(prof.l, prof.p), ['flirt', 'seduce'])
  // A former school teacher who stayed on as a friend is still a Teacher, but never on the table.
  const old = setup(22, 'Teacher', ['friends'])
  old.l.enrolled = 'University'
  Object.assign(old.p, {age: 26, occupation: 'Teacher'})
  assert.deepEqual(offered(old.l, old.p), [])
  assert.equal(romanceOk(old.l, old.p), false)
  // A teacher at school, whatever the ages.
  const school = setup(15, 'Teacher', ['class'])
  Object.assign(school.p, {age: 26, occupation: 'Teacher'})
  assert.deepEqual(offered(school.l, school.p), [])
  // A professor is off the table while the player is not enrolled.
  const left = setup(22, 'Teacher', ['class'])
  Object.assign(left.p, {age: 26, occupation: 'Professor'})
  assert.equal(romanceOk(left.l, left.p), false)
})

test('asking for a raise pays a bonus on a yes and costs goodwill on a no', () => {
  // Score = 50 + 25 * (bond - 50) / 50 + 10 * (discipline - 50) / 50.
  // Bond 100 and discipline 100 give 85: bonus = salary * (0.05 + 0.05 * 10 / 25) = 7% of salary.
  const yes = workSetup()
  Object.assign(yes.b, {bond: 100})
  yes.l.stats.discipline = 100
  const pay = salary(yes.l)
  const before = yes.l.money
  press(yes.l, yes.b, 'raise')
  assert.equal(yes.l.money - before, Math.round(pay * 0.07))
  assert.ok(yes.l.money - before >= pay * 0.05 && yes.l.money - before <= pay * 0.1)
  assert.equal(yes.l.ledger[0].label, 'Bonus')
  assert.equal(yes.b.bond, 100)

  // Score 50: no money, 3 points.
  const mid = workSetup()
  mid.l.job!.points = 4
  press(mid.l, mid.b, 'raise')
  assert.equal(mid.l.money, 10000)
  assert.equal(mid.l.job!.points, 7)
  assert.equal(mid.b.bond, 50)

  // Bond 20 gives 35 (low): their bond drops 6 and the points drop 3, never below 0.
  const no = workSetup()
  Object.assign(no.b, {bond: 20})
  no.l.job!.points = 5
  press(no.l, no.b, 'raise')
  assert.equal(no.b.bond, 14)
  assert.equal(no.l.job!.points, 2)
  assert.equal(no.l.money, 10000)
  const low = workSetup()
  Object.assign(low.b, {bond: 20})
  low.l.job!.points = 1
  press(low.l, low.b, 'raise')
  assert.equal(low.l.job!.points, 0)
})

test('venting can get back to the boss', () => {
  // Score = 50 + 10 * (mood - 50) / 50 - 10 * (stress - 50) / 50: mood 0 and stress 100 give 30 (low).
  const low = workSetup()
  low.p.stats.happiness = 0
  low.l.stats.stress = 100
  assert.ok(boss(low.l) === low.b && team(low.l).includes(low.p))
  press(low.l, low.p, 'vent')
  assert.equal(low.b.bond, 45)
  // Score 50 is middle: word does not get back.
  const mid = workSetup()
  press(mid.l, mid.p, 'vent')
  assert.equal(mid.b.bond, 50)
  assert.equal(mid.l.stats.stress, 46)
})
