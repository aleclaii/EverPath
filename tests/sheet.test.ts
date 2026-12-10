import assert from 'node:assert/strict'
import test from 'node:test'
import {schools, tracks} from '../src/data/careers.ts'
import {continueLife, createLife} from '../src/sim/life.ts'
import {migrate} from '../src/sim/migrate.ts'
import {asParent, kin, newcomer} from '../src/sim/people.ts'
import {addTimeline, occupationOf, pronouns, wealthWord} from '../src/sim/sheet.ts'
import {statNames, type Life} from '../src/sim/types.ts'
import {validSave} from '../src/sim/validation.ts'
import {boss, hireCoworker, keepBossAhead, startJob, team} from '../src/sim/work.ts'
import type {Person} from '../src/sim/types.ts'

test('new people get a full sheet consistent with their age', () => {
  const l = createLife('Test Person', 'Female', 'United States', 'Portland')
  for (const age of [0, 10, 20, 35, 70]) {
    for (let i = 0; i < 20; i++) {
      const p = newcomer(l, 'Friend', age)
      for (const stat of statNames) assert.ok(p.stats[stat] >= 0 && p.stats[stat] <= 100, `${stat} at ${age}`)
      if (age < 18) assert.equal(p.status, 'child')
      if (age >= 66) assert.equal(p.status, 'retired')
      if (age === 35) assert.ok((p.career && tracks.some(t => t.name === p.career!.track)) || ['looking', 'homemaker'].includes(p.status))
      if (p.status === 'student') assert.ok(p.studying)
      assert.equal(p.occupation, occupationOf(p))
      assert.ok(Array.isArray(p.timeline))
      assert.equal(p.known, 0)
      assert.equal(p.confirmed, false)
    }
  }
})

test('wealth and pronouns read as words', () => {
  assert.equal(wealthWord(0), 'Broke')
  assert.equal(wealthWord(5), 'Rich')
  assert.equal(pronouns({gender: 'Female'}).their, 'her')
  assert.equal(pronouns({gender: 'Male'}).their, 'his')
  assert.equal(pronouns({gender: 'Nonbinary'}).their, 'their')
})

test('the timeline keeps the latest fifteen and every milestone', () => {
  const l = createLife('Test Person', 'Female', 'United States', 'Portland')
  const p = newcomer(l, 'Friend', 30)
  addTimeline(p, {age: 20, emoji: '🎓', text: 'Graduated', milestone: true})
  for (let i = 0; i < 20; i++) addTimeline(p, {age: 21 + i, emoji: '📅', text: `Year ${i}`})
  assert.equal(p.timeline.length, 16)
  assert.ok(p.timeline.some(e => e.milestone))
})

test('a version 11 person upgrades to a sheet', () => {
  const l = createLife('Test Person', 'Female', 'United States', 'Portland')
  l.age = 30
  const jobTrack = 'Technology'
  const old = (occupation: string, role: 'Friend' | 'Boss' | 'Colleague' | 'Grandparent', age: number, extra: object = {}) => {
    const p = newcomer(l, role, age) as unknown as Record<string, unknown>
    for (const key of ['stats', 'skills', 'degree', 'studying', 'career', 'status', 'wealth', 'love', 'children', 'agenda', 'interests', 'known', 'confirmed', 'timeline', 'news']) delete p[key]
    return Object.assign(p, {health: 77, occupation}, extra)
  }
  const named = ['Teacher', 'Baker', 'Mechanic', 'Nurse', 'Designer', 'Shopkeeper'].map(o => old(o, 'Friend', 40))
  const student = old('Student', 'Friend', 12)
  const retired = old('Retired', 'Friend', 70)
  const exploring = old('Exploring careers', 'Friend', 19)
  const boss = old('Director', 'Boss', 50, {groups: ['work']})
  const colleague = old('Developer', 'Colleague', 30, {groups: ['work']})
  const dead = old('Retired', 'Grandparent', 88, {alive: false})
  const save = {
    version: 11, active: l.id, earned: ['birth'],
    lives: [{...l, job: {...createJob(jobTrack)}, family: [...named, student, retired, exploring, boss, colleague, dead]}],
  }
  const up = migrate(save) as {version: number; lives: Life[]}
  assert.equal(up.version, 12)
  assert.ok(validSave(up))
  const family = up.lives[0].family
  const tracksOf = family.slice(0, 6).map(p => p.career?.track)
  assert.deepEqual(tracksOf, ['Education', 'Pastry', 'Auto repair', 'Nursing', 'Graphic design', 'Business'])
  for (const p of family) assert.equal(p.stats.health, 77)
  assert.equal(family[6].status, 'child')
  assert.equal(family[7].status, 'retired')
  assert.equal(family[8].status, 'looking')
  assert.equal(family[9].career?.track, jobTrack)
  assert.equal(family[10].career?.track, jobTrack)
  assert.equal(family[11].alive, false)
})

test('team members keep their sheet in step with their job', () => {
  const l = createLife('Test Person', 'Female', 'United States', 'Portland')
  l.age = 30
  startJob(l, 'Technology')
  for (let i = 0; i < 6; i++) hireCoworker(l)
  const need = schools.findIndex(s => s.stage === tracks.find(t => t.name === 'Technology')!.degree)
  const check = () => {
    for (const p of [boss(l)!, ...team(l)] as Person[]) {
      assert.equal(p.occupation, occupationOf(p))
      assert.ok(schools.findIndex(s => s.stage === p.degree) >= need, `${p.name} has a degree`)
    }
  }
  check()
  for (const level of [1, 2, 3]) {
    l.job!.level = level
    keepBossAhead(l)
    check()
    assert.equal(boss(l)!.career!.level, level + 1)
  }
  assert.equal(boss(l)!.occupation, 'Owner')
})

function createJob(track: string) {
  return {track, level: 1, years: 2, points: 0, misses: 0, finished: 0, reviewed: 0, warned: false, company: 'Acme', project: {name: 'P', emoji: '📁', steps: ['a'], helpers: [], step: 0, work: 0, perStep: 3, points: 5, yearsLeft: 1, bonus: null}}
}

function finishedParent() {
  const parent = createLife('Old Parent', 'Female', 'United States', 'Portland')
  parent.age = 72
  parent.alive = false
  parent.money = 40000
  parent.degree = 'University'
  parent.careers = [tracks.find(t => t.name === 'Education')!.ranks[1]]
  parent.stats.smarts = 90
  addMilestone(parent, 30, 'First home', 'You bought a small house.')
  addMilestone(parent, 31, 'Not quite yet', 'Not quite yet. A few more tries.')
  return parent
}

function addMilestone(l: Life, age: number, title: string, text: string) {
  const was = l.age
  l.age = age
  l.entries.unshift({id: 'm' + age + title, age, category: 'Milestone', title, text})
  l.age = was
}

test('continuing as a child keeps who they were', () => {
  const parent = finishedParent()
  const child = kin(parent, 'Child', 35, [asParent(parent)])
  Object.assign(child, {
    alive: true, degree: 'University', wealth: 3,
    career: {track: 'Nursing', level: 2}, status: 'working', occupation: 'Nurse',
    love: {status: 'married', partner: 'Dana Whitfield'}, children: ['Mia Whitfield', 'Leo Whitfield'],
    agenda: {aim: 'own-business', motive: 'prove-them', progress: 0, drive: 50, since: 30}, confirmed: true, known: 3,
  })
  child.stats.smarts = 80
  child.skills = {writing: 41}
  parent.family.push(child)
  const heir = continueLife(parent, child.id)
  assert.equal(heir.stats.smarts, 80)
  assert.equal(heir.skills.writing, 41)
  assert.equal(heir.degree, 'University')
  assert.equal(heir.job!.track, 'Nursing')
  assert.equal(heir.job!.level, 2)
  const spouse = heir.family.find(p => p.role === 'Spouse')!
  assert.equal(spouse.name, 'Dana Whitfield')
  assert.equal(spouse.alive, true)
  const kids = heir.family.filter(p => p.role === 'Child')
  assert.deepEqual(kids.map(p => p.name).sort(), ['Leo Whitfield', 'Mia Whitfield'])
  assert.ok(heir.money >= 25000)
  assert.ok(heir.entries.slice(-2).some(e => e.text.includes('You always wanted to run a business of your own')))
  const ancestor = heir.family.find(p => p.id === parent.id)!
  assert.equal(ancestor.alive, false)
  assert.equal(ancestor.stats.smarts, 90)
  assert.equal(ancestor.career?.track, 'Education')
  // Their life is told from its facts, in the third person.
  const lines = ancestor.timeline
  assert.ok(lines.every(e => !/^You(r)?\b/.test(e.text)), lines.map(e => e.text).join(' | '))
  assert.ok(lines.some(e => e.emoji === '🕊️' && e.age === parent.age))
  assert.ok(lines.some(e => e.text.includes('university')) && lines.some(e => e.text.includes('Started work as')))
  assert.ok(lines.filter(e => e.text.startsWith('Welcomed ')).length === 1)
  assert.ok(lines.every((e, i) => i === 0 || lines[i - 1].age <= e.age))
})

test('an heir starts clean of the previous player\'s relationships', () => {
  const parent = finishedParent()
  const child = kin(parent, 'Child', 30, [asParent(parent)])
  parent.family.push(child)
  const sibling = kin(parent, 'Child', 28, [asParent(parent)])
  const friend = newcomer(parent, 'Friend', 30)
  Object.assign(sibling, {confirmed: true, known: 3, memories: ['helped', 'owes:500', 'tuition:University', 'rival', 'madeIt']})
  Object.assign(friend, {memories: ['helped', 'madeIt', 'covered']})
  parent.family.push(sibling, friend)
  // Friends do not carry over; keep one who does (a sibling of the heir).
  const cousin = newcomer(parent, 'Sibling', 30)
  Object.assign(cousin, {confirmed: true, known: 3, memories: ['helped', 'madeIt', 'covered', 'clued']})
  parent.family.push(cousin)
  const heir = continueLife(parent, child.id)
  assert.ok(!heir.achievements.includes('confidant'))
  assert.ok(!heir.achievements.includes('patron'))
  for (const p of heir.family) {
    assert.equal(p.confirmed, false)
    assert.equal(p.known, 0)
    assert.ok(!p.memories?.some(m => ['helped', 'clued'].includes(m) || m.startsWith('owes:') || m.startsWith('tuition:')))
  }
  const kept = heir.family.find(p => p.id === cousin.id)
  assert.deepEqual(kept?.memories?.sort(), ['covered', 'madeIt'])
})

function heirOf(sheet: Partial<Person>, mutate: (parent: Life) => void = () => {}) {
  const parent = finishedParent()
  mutate(parent)
  const child = kin(parent, 'Child', 35, [asParent(parent)])
  Object.assign(child, {alive: true, wealth: 0}, sheet)
  parent.family.push(child)
  return {parent, heir: continueLife(parent, child.id)}
}

test('a retired parent becomes a person whose career is a real track', () => {
  const nursing = tracks.find(t => t.name === 'Nursing')!
  const {parent, heir} = heirOf({}, p => { p.job = null; p.retired = true; p.careers = ['Staff nurse', nursing.ranks[1]] })
  const ancestor = heir.family.find(p => p.id === parent.id)!
  assert.equal(ancestor.career?.track, 'Nursing')
  assert.equal(ancestor.career?.level, 1)
  const save = {version: 12, active: heir.id, lives: [heir], earned: []}
  assert.ok(validSave(save))
  const {heir: unknown} = heirOf({}, p => { p.job = null; p.careers = ['Staff nurse', 'Wizard of Oz'] })
  assert.equal(unknown.family.find(p => p.id === parent.id)?.career ?? null, null)
})

test('an heir with a career gets a boss above them, a fitting project and a job title in careers', () => {
  const {heir} = heirOf({career: {track: 'Nursing', level: 2}, status: 'working'})
  assert.equal(boss(heir)!.career!.level, 3)
  assert.equal(heir.careers[heir.careers.length - 1], tracks.find(t => t.name === 'Nursing')!.ranks[2])
  assert.ok(heir.job!.project.steps.length >= 3)
})

test('a career level past the top rank is clamped, and an unknown track starts no job', () => {
  const nursing = tracks.find(t => t.name === 'Nursing')!
  const {heir} = heirOf({career: {track: 'Nursing', level: nursing.ranks.length + 3}, status: 'working'})
  assert.equal(heir.job!.level, nursing.ranks.length - 1)
  assert.equal(heir.careers[heir.careers.length - 1], nursing.ranks[nursing.ranks.length - 1])
  const {heir: none} = heirOf({career: {track: 'Gone', level: 1}, status: 'working'})
  assert.equal(none.job, null)
})

test('a child who was dating keeps that partner', () => {
  const {heir} = heirOf({love: {status: 'dating', partner: 'Rory Vance'}})
  const partner = heir.family.find(p => p.name === 'Rory Vance')!
  assert.equal(partner.role, 'Partner')
  assert.equal(partner.love.status, 'dating')
  assert.equal(partner.love.partner, heir.name)
})
