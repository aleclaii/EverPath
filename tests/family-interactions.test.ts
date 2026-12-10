import assert from 'node:assert/strict'
import test from 'node:test'
import {interactions} from '../src/sim/actions/relationships.ts'
import {clearBars} from '../src/sim/bars.ts'
import {createLife} from '../src/sim/life.ts'
import {newcomer} from '../src/sim/people.ts'
import {statNames, type Life, type Person, type Role} from '../src/sim/types.ts'

function withRandom<T>(value: number, run: () => T): T {
  const original = Math.random
  Math.random = () => value
  try {
    return run()
  } finally {
    Math.random = original
  }
}

/** A player and one relative, every input at 50 so the numbers are known. Their personalities differ. */
function setup(role: Role, playerAge: number, personAge: number) {
  const l = createLife('Test Person', 'Female', 'United States', 'Portland')
  Object.assign(l, {age: playerAge, trait: 'Curious', money: 0, skills: {}, subjects: {}})
  for (const s of statNames) l.stats[s] = 50
  const p = newcomer(l, role, personAge)
  Object.assign(p, {bond: 50, trait: 'Patient', memories: [], skills: {}, timeline: []})
  for (const s of statNames) p.stats[s] = 50
  l.family.push(p)
  clearBars()
  return {l, p}
}

const find = (l: Life, p: Person, id: string) => interactions(l, p).find(a => a.id === id)
function press(l: Life, p: Person, id: string, random = 0.5) {
  l.thisYear = []
  const a = find(l, p, id)
  assert.ok(a, `${id} is offered`)
  assert.equal(a.reason, '', `${id} is open`)
  return withRandom(random, () => a.perform())
}

/** Every input at the top (bond and mood 100) so a warm entry lands high. */
const warmUp = (p: Person) => {
  p.bond = 100
  p.stats.happiness = 100
}

test('a bedtime story is for young children', () => {
  assert.ok(find(setup('Child', 30, 6).l, setup('Child', 30, 6).p, 'bedtime-story'))
  const old = setup('Child', 30, 8)
  assert.ok(!find(old.l, old.p, 'bedtime-story'))
  const kid = setup('Child', 12, 6)
  assert.ok(!find(kid.l, kid.p, 'bedtime-story'))
  const parent = setup('Mother', 30, 60)
  assert.ok(!find(parent.l, parent.p, 'bedtime-story'))

  // Score 50 (middle): strength 0.5 + 20 / 90, so round(8 * 0.7222) = 6 bond. Happiness 50 + 2 (mood) + 2.
  const {l, p} = setup('Grandchild', 30, 5)
  press(l, p, 'bedtime-story')
  assert.equal(p.bond, 56)
  assert.equal(l.stats.happiness, 54)
})

test('teaching passes on a little of your best skill', () => {
  // Offered only with a skill at 30 or more.
  const weak = setup('Child', 30, 10)
  weak.l.skills = {music: 29}
  assert.ok(!find(weak.l, weak.p, 'teach'))

  // Score 50: strength 0.7222, so round(6 * 0.7222) = 4 points of the best skill, music.
  const {l, p} = setup('Child', 30, 10)
  l.skills = {music: 60, art: 40}
  press(l, p, 'teach')
  assert.deepEqual(p.skills, {music: 4})
  assert.equal(p.bond, 54)
})

test('setting a rule stings now and builds discipline', () => {
  // Hostile, score 50: strength 50 / 75, so round(-6 * 0.6667) = -4 bond and round(4 * 0.6667) = 3 discipline.
  const {l, p} = setup('Child', 30, 10)
  press(l, p, 'set-rule')
  assert.equal(p.bond, 46)
  assert.equal(p.stats.discipline, 53)
  assert.equal(l.stats.happiness, 47)
  const adult = setup('Child', 30, 18)
  assert.ok(!find(adult.l, adult.p, 'set-rule'))
})

test('grandparents tell old stories from their own timeline', () => {
  const timeline = [{age: 0, emoji: '👶', text: 'Born in 1950, in Italy', milestone: true}, {age: 18, emoji: '💼', text: 'Started work as a baker'}]
  // Bond 100, mood 100 and a shared Curious streak: 50 + 10 + 10 + 8 = 78, high.
  const high = setup('Grandparent', 30, 75)
  warmUp(high.p)
  high.p.trait = 'Curious'
  high.l.trait = 'Patient'
  high.p.timeline = timeline
  const text = press(high.l, high.p, 'old-days')
  assert.match(text, /Born in 1950, in Italy/)
  assert.match(text, /told you about the old days/)

  // Middle: the card does not retell the timeline.
  const mid = setup('Grandparent', 30, 75)
  mid.p.timeline = timeline
  assert.doesNotMatch(press(mid.l, mid.p, 'old-days'), /Born in 1950/)

  const young = setup('Grandparent', 5, 75)
  assert.ok(!find(young.l, young.p, 'old-days'))
})

test('copying homework can pay off or get you caught', () => {
  // Bond 100, mood 100 and stress 0: 50 + 10 + 10 + 10 = 80, high. Grades rise 2.
  const win = setup('Classmate', 12, 12)
  win.l.subjects = {Math: 50, English: 50}
  warmUp(win.p)
  win.l.stats.stress = 0
  press(win.l, win.p, 'copy-homework')
  assert.deepEqual(win.l.subjects, {Math: 52, English: 52})

  // Bond 0, mood 0 and stress 100: 50 - 10 - 10 - 10 = 20, low. Caught, grades fall 4.
  const caught = setup('Classmate', 12, 12)
  caught.l.subjects = {Math: 50, English: 50}
  caught.p.bond = 0
  caught.p.stats.happiness = 0
  caught.l.stats.stress = 100
  press(caught.l, caught.p, 'copy-homework')
  assert.deepEqual(caught.l.subjects, {Math: 46, English: 46})

  // Not in school: not offered.
  const out = setup('Classmate', 12, 12)
  assert.ok(!find(out.l, out.p, 'copy-homework'))
})

test('children ask for pocket money and get less', () => {
  // Score 50: round(30 * (3 + 1) * 10 / 60) = 20 for an adult, and 6 at 0.3 for a child.
  const adult = setup('Mother', 30, 60)
  adult.p.wealth = 3
  assert.equal(find(adult.l, adult.p, 'ask')!.name, 'Ask for money')
  press(adult.l, adult.p, 'ask')
  assert.equal(adult.l.money, 20)

  const kid = setup('Mother', 12, 40)
  kid.p.wealth = 3
  assert.equal(find(kid.l, kid.p, 'ask')!.name, 'Ask for pocket money')
  press(kid.l, kid.p, 'ask')
  assert.equal(kid.l.money, 6)
})

test('everyday family talk: a parent’s advice calms you, siblings tease and keep secrets', () => {
  // Bond 100, mood 100 and a Patient parent: 50 + 10 + 10 + 8 = 78, high. Stress 50 falls 4.
  const {l, p} = setup('Father', 30, 60)
  warmUp(p)
  assert.equal(find(l, p, 'ask-advice')!.name, 'Ask for advice')
  press(l, p, 'ask-advice')
  assert.equal(l.stats.stress, 46)

  // Younger players do not ask for advice, tell their day to a parent only from 5.
  const small = setup('Mother', 4, 35)
  assert.ok(!find(small.l, small.p, 'my-day'))
  assert.ok(!find(small.l, small.p, 'ask-advice'))
  const ok = setup('Mother', 6, 35)
  assert.ok(find(ok.l, ok.p, 'my-day'))
  assert.equal(find(ok.l, ok.p, 'chores')!.name, 'Help around the house')
  const gran = setup('Grandparent', 9, 70)
  assert.equal(find(gran.l, gran.p, 'chores')!.name, 'Help with chores')

  // A secret that lands badly gets around: bond 0, mood 0 and stress 100 give 20, low.
  const sib = setup('Sibling', 12, 10)
  sib.p.bond = 0
  sib.p.stats.happiness = 0
  sib.l.stats.stress = 100
  press(sib.l, sib.p, 'share-secret')
  assert.ok(sib.p.memories!.includes('leaked'))

  // Teasing is hostile: it makes the player laugh (happiness 3, scaled) and costs the bond.
  const tease = setup('Sibling', 12, 10)
  press(tease.l, tease.p, 'tease')
  assert.equal(tease.p.bond, 47)
})
