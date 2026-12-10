import assert from 'node:assert/strict'
import test from 'node:test'
import {charges} from '../src/data/charges.ts'
import {findClub} from '../src/data/clubs.ts'
import {available, findAction} from '../src/sim/actions/index.ts'
import {interactions} from '../src/sim/actions/relationships.ts'
import {takeBars} from '../src/sim/bars.ts'
import {bringCharge} from '../src/sim/charges.ts'
import {
  arrestAtFull, arrestChance, arrestFrom, childTarget, deathChance, fight, frailAge, lethalBand, lethalFrom, physicalChance,
  physicalFrom, scuffleCap, squabble, type FightResult,
} from '../src/sim/fights.ts'
import {createLife} from '../src/sim/life.ts'
import {catchUp} from '../src/sim/growingUp.ts'
import {migrate} from '../src/sim/migrate.ts'
import {isStudent} from '../src/sim/queries.ts'
import {joinClub, schoolStage} from '../src/sim/school.ts'
import {inGroup, newcomer} from '../src/sim/people.ts'
import type {Life, Person, Role, Save} from '../src/sim/types.ts'
import {validSave} from '../src/sim/validation.ts'
import {boss, leaveJob, startJob, team} from '../src/sim/work.ts'
import {advance} from '../src/sim/year.ts'

function withRandom<T>(value: number, run: () => T): T {
  const original = Math.random
  Math.random = () => value
  try {
    return run()
  } finally {
    Math.random = original
  }
}

/** A player and one other person, with the stats that fights read pinned to calm, ordinary values. */
function arena(age = 30, targetAge = 30, role: Role = 'Friend') {
  const l = createLife('Test Fighter', 'Female', 'United States', 'Portland')
  l.age = age
  l.trait = 'Patient'
  l.skills = {}
  Object.assign(l.stats, {stress: 20, karma: 60, health: 80})
  const p = newcomer(l, role, targetAge)
  p.trait = 'Patient'
  p.bond = 60
  Object.assign(p.stats, {stress: 30, health: 80})
  l.family.push(p)
  return {l, p}
}

/** Makes the player as quick to fight as the rules allow short of the cap. */
function hothead(l: Life) {
  l.trait = 'Impulsive'
  l.stats.stress = 85
}

/** Runs the same fight or squabble `n` times, each from the same starting point. */
function rerun(n: number, l: Life, p: Person, run: () => FightResult) {
  const stats = {...l.stats}
  const self = structuredClone(p)
  const grade = l.grade
  const out: FightResult[] = []
  for (let i = 0; i < n; i++) {
    Object.assign(l.stats, stats)
    Object.assign(p, structuredClone(self))
    delete p.died
    Object.assign(l, {charge: null, entries: [], thisYear: [], grade})
    out.push(run())
  }
  return out
}

const rate = (results: FightResult[], key: 'physical' | 'died' | 'arrested') => results.filter(r => r[key]).length / results.length

test('squabbles mostly stay arguments', () => {
  const calm = arena()
  const calmResults = rerun(2000, calm.l, calm.p, () => squabble(calm.l, calm.p))
  const hot = arena()
  hothead(hot.l)
  const hotResults = rerun(2000, hot.l, hot.p, () => squabble(hot.l, hot.p))
  const calmRate = rate(calmResults, 'physical')
  const hotRate = rate(hotResults, 'physical')
  assert.ok(calmRate < 0.3, `calm ${calmRate}`)
  assert.ok(hotRate > calmRate + 0.1, `stressed and impulsive ${hotRate} vs calm ${calmRate}`)
  // Even at its worst a squabble turns physical in a minority of cases.
  const worst = arena()
  hothead(worst.l)
  worst.l.stats.stress = 100
  worst.l.stats.karma = 0
  worst.p.trait = 'Impulsive'
  worst.p.stats.stress = 100
  assert.ok(physicalChance(worst.l, worst.p) < 0.5)
  // The argument itself eases the player's stress.
  const {l, p} = arena()
  withRandom(0.99, () => squabble(l, p))
  assert.ok(l.stats.stress < 20)
})

test('adults never fight children; children scuffle softly', () => {
  assert.equal(physicalFrom, 8)
  assert.equal(childTarget, 14)
  assert.equal(scuffleCap, 40)
  const physicalIn = (age: number, targetAge: number) => {
    const {l, p} = arena(age, targetAge)
    hothead(l)
    return {chance: physicalChance(l, p), count: rerun(500, l, p, () => squabble(l, p)).filter(r => r.physical).length}
  }
  // An adult against a 13-year-old: never; against a 14-year-old: sometimes.
  assert.deepEqual(physicalIn(30, 13), {chance: 0, count: 0})
  assert.ok(physicalIn(30, 14).count > 0)
  assert.ok(physicalIn(18, 14).count > 0)
  assert.deepEqual(physicalIn(18, 13), {chance: 0, count: 0})
  // A 7-year-old never comes to blows; an 8-year-old can.
  assert.deepEqual(physicalIn(7, 10), {chance: 0, count: 0})
  assert.ok(physicalIn(8, 10).count > 0)
  // No one fights a child under 8, even another child.
  assert.deepEqual(physicalIn(12, 7), {chance: 0, count: 0})
  // Two children: never more than school-yard damage, even with every edge on the player's side.
  const {l, p} = arena(12, 10)
  l.skills.athletics = 100
  l.stats.health = 100
  p.stats.health = 1
  const scuffles = rerun(2000, l, p, () => fight(l, p))
  assert.ok(scuffles.every(r => r.physical && r.damage <= scuffleCap), `max ${Math.max(...scuffles.map(r => r.damage))}`)
  assert.ok(scuffles.some(r => r.damage > 30))
  assert.ok(fight(l, p, 100).damage <= scuffleCap)
  // A player under 14 deals only school-yard damage, even to an adult; from 14 the full range.
  const thirteen = arena(13, 30)
  thirteen.l.skills.athletics = 100
  thirteen.l.stats.health = 100
  thirteen.p.stats.health = 1
  assert.ok(rerun(2000, thirteen.l, thirteen.p, () => fight(thirteen.l, thirteen.p)).every(r => r.damage <= scuffleCap))
  assert.ok(fight(thirteen.l, thirteen.p, 100).damage <= scuffleCap)
  const fourteen = arena(14, 30)
  assert.equal(fight(fourteen.l, fourteen.p, 100).damage, 100)
  // A 17-year-old is still a child; at 18 the adult rule applies.
  const seventeen = arena(17, 15)
  assert.ok(fight(seventeen.l, seventeen.p, 100).damage <= scuffleCap)
  const eighteen = arena(18, 15)
  assert.equal(fight(eighteen.l, eighteen.p, 100).damage, 100)
})

test('death only at the top, never young', () => {
  assert.equal(lethalBand, 95)
  assert.equal(lethalFrom, 16)
  assert.equal(deathChance, 0.3)
  const adult = arena()
  const results = rerun(5000, adult.l, adult.p, () => fight(adult.l, adult.p))
  const deaths = results.filter(r => r.died)
  assert.ok(deaths.length > 0, 'some fights at the top are fatal')
  assert.ok(deaths.every(r => r.damage >= lethalBand))
  assert.ok(results.some(r => r.damage >= 90 && r.damage < lethalBand && !r.died))
  const fifteen = arena(15, 30)
  assert.equal(rerun(5000, fifteen.l, fifteen.p, () => fight(fifteen.l, fifteen.p, 100)).filter(r => r.died).length, 0)
  const sixteen = arena(16, 30)
  const at16 = rate(rerun(5000, sixteen.l, sixteen.p, () => fight(sixteen.l, sixteen.p, 100)), 'died')
  assert.ok(at16 > 0.25 && at16 < 0.35, `deaths at 16 ${at16}`)
  // One below the band is never fatal.
  assert.equal(rerun(2000, sixteen.l, sixteen.p, () => fight(sixteen.l, sixteen.p, lethalBand - 1)).filter(r => r.died).length, 0)
})

test('a death in a fight leaves the same record as any other death, and no inheritance', () => {
  const {l, p} = arena(30, 55, 'Mother')
  p.bond = 90
  const widow = newcomer(l, 'Friend', 55)
  widow.love = {status: 'married', partner: p.name}
  l.family.push(widow)
  const result = withRandom(0.1, () => fight(l, p, 100))
  assert.equal(result.died, true)
  assert.equal(p.alive, false)
  assert.equal(p.died, l.birthYear + l.age)
  assert.ok(p.timeline.at(-1)?.milestone)
  assert.equal(widow.love.status, 'widowed')
  assert.ok(l.entries.some(e => e.title === 'Remembering ' + p.name))
  assert.ok(!l.ledger.some(e => e.label === 'Family inheritance'))
  assert.equal(result.arrested, true)
  assert.equal(l.charge, 'manslaughter')
  assert.equal(interactions(l, p).length, 0)
})

test('arrests grow with damage', () => {
  assert.equal(arrestFrom, 14)
  assert.equal(arrestAtFull, 0.2)
  const {l, p} = arena()
  const light = rate(rerun(5000, l, p, () => fight(l, p, 20)), 'arrested')
  const heavy = rate(rerun(20000, l, p, () => fight(l, p, 90)), 'arrested')
  assert.ok(heavy > light, `${heavy} vs ${light}`)
  assert.ok(heavy <= 0.2 * 0.9 + 0.02, `heavy ${heavy}`)
  assert.ok(Math.abs(light - 0.04) < 0.02, `light ${light}`)
  // A death is investigated.
  const sixteen = arena(16, 30)
  const fatal = rerun(10000, sixteen.l, sixteen.p, () => fight(sixteen.l, sixteen.p, 100)).filter(r => r.died)
  assert.ok(rate(fatal, 'arrested') >= 0.6, `after a death ${rate(fatal, 'arrested')}`)
  // Never under 14: a child gets detention and lower grades instead; at 14 the police can come.
  const thirteen = arena(13, 30)
  const detentions = thirteen.l.detentions
  const young = rerun(2000, thirteen.l, thirteen.p, () => fight(thirteen.l, thirteen.p, 100))
  assert.equal(young.filter(r => r.arrested).length, 0)
  assert.equal(thirteen.l.charge, null)
  assert.ok(thirteen.l.detentions > detentions)
  const grade = thirteen.l.grade
  const caught = withRandom(0.01, () => fight(thirteen.l, thirteen.p, 100))
  assert.equal(caught.arrested, false)
  assert.ok(/detention/.test(caught.text), caught.text)
  assert.equal(thirteen.l.grade, grade - 5)
  const fourteen = arena(14, 30)
  assert.ok(rerun(2000, fourteen.l, fourteen.p, () => fight(fourteen.l, fourteen.p, 100)).some(r => r.arrested))
  // The charge follows the damage.
  const charged = (raw: number) => {
    const a = arena()
    withRandom(0.01, () => fight(a.l, a.p, raw))
    return a.l.charge
  }
  assert.equal(charged(69), 'assault')
  assert.equal(charged(70), 'aggravated')
})

test('a partner fight weighs more', () => {
  const friend = arena()
  const spouse = arena(30, 30, 'Spouse')
  const friendRate = rate(rerun(10000, friend.l, friend.p, () => fight(friend.l, friend.p, 80)), 'arrested')
  let left = 0
  const spouseResults = rerun(10000, spouse.l, spouse.p, () => {
    const r = fight(spouse.l, spouse.p, 80)
    if (spouse.p.role === 'Former partner') left++
    return r
  })
  const ratio = rate(spouseResults, 'arrested') / friendRate
  assert.ok(ratio > 1.6 && ratio < 2.4, `ratio ${ratio}`)
  assert.ok(Math.abs(left / 10000 - 0.6) < 0.05, `left ${left / 10000}`)
  // The rule itself, on people who haven't fought yet.
  const fresh = arena(30, 30, 'Spouse')
  assert.equal(arrestChance(fresh.p, 50, false), 0.2)
  assert.equal(arrestChance(arena().p, 50, false), 0.1)
  assert.equal(arrestChance(fresh.p, 100, true), 0.7)
  // A spouse who leaves is no longer married to the player.
  withRandom(0.01, () => fight(fresh.l, fresh.p, 80))
  assert.equal(fresh.p.role, 'Former partner')
  assert.equal(fresh.p.love.status, 'divorced')
})

test('a partner who works with the player: partner rules, and the team stays whole', () => {
  const {l, p} = arena(30, 30, 'Partner')
  startJob(l, 'Technology')
  p.groups = ['work']
  const crew = team(l).map(c => c.id)
  const manager = boss(l)!.id
  assert.equal(arrestChance(p, 50, false), 0.2)
  withRandom(0.01, () => fight(l, p, 80))
  assert.equal(p.role, 'Former partner')
  assert.equal(p.love.status, 'single')
  assert.deepEqual(team(l).map(c => c.id), crew)
  assert.equal(boss(l)!.id, manager)
  assert.ok(inGroup(l, 'work').includes(p))
  leaveJob(l)
  assert.ok(l.family.includes(p))
  assert.ok(!p.groups?.includes('work'))
})

test('frail targets take more', () => {
  assert.equal(frailAge, 75)
  const loss = (age: number) => {
    const {l, p} = arena(30, age)
    const before = p.stats.health
    const result = withRandom(0.5, () => fight(l, p, 50))
    return {loss: before - p.stats.health, damage: result.damage}
  }
  const at75 = loss(75)
  const at76 = loss(76)
  assert.equal(at75.damage, 50)
  assert.equal(at76.damage, 75)
  assert.ok(at76.loss > at75.loss, `${at76.loss} vs ${at75.loss}`)
})

test('a fight is remembered, hurts the player too and cools the family', () => {
  const {l, p} = arena()
  const mother = l.family.find(f => f.role === 'Mother')!
  mother.bond = 70
  const health = l.stats.health
  withRandom(0.5, () => fight(l, p, 40))
  assert.ok(p.memories?.includes('fought'))
  assert.ok(l.stats.health < health)
  assert.equal(mother.bond, 70)
  withRandom(0.5, () => fight(l, p, 50))
  assert.equal(mother.bond, 65)
  // The target is not counted twice: a fight with a parent cools the other relatives, not them again.
  const family = arena(30, 55, 'Father')
  const mom = family.l.family.find(f => f.role === 'Mother')!
  mom.bond = 70
  family.p.bond = 70
  withRandom(0.5, () => fight(family.l, family.p, 50))
  assert.equal(mom.bond, 65)
  // The father loses only the fight's own bond (10 + damage / 5), not the relatives' 5 on top.
  assert.equal(family.p.bond, 70 - 10 - 10)
  // An argument leaves no memory.
  const words = arena()
  withRandom(0.99, () => squabble(words.l, words.p))
  assert.ok(!words.p.memories?.includes('fought'))
})

test('squabble is an interaction from age 5, and its card shows a damage bar', () => {
  const ids = (age: number) => {
    const {l, p} = arena(age, age)
    return interactions(l, p).map(a => a.id)
  }
  assert.ok(!ids(4).includes('squabble'))
  assert.ok(ids(5).includes('squabble'))
  assert.ok(ids(5).includes('argue'))
  const {l, p} = arena()
  const action = () => interactions(l, p).find(a => a.id === 'squabble')!
  assert.equal(action().emoji, '🥊')
  const bond = p.bond
  withRandom(0.99, () => action().perform())
  assert.ok(p.bond < bond - 12, 'harsher on the bond than Argue')
  assert.deepEqual(takeBars(), [])
  l.thisYear = []
  withRandom(0.01, () => action().perform())
  const bars = takeBars()
  assert.deepEqual(bars.map(b => [b.label, b.tone]), [['Damage', 'harm']])
  assert.equal(typeof bars[0].value, 'number')
  assert.deepEqual(takeBars(), [], 'cleared on read')
  const direct = fight(l, p, 50)
  assert.equal(takeBars()[0].value, direct.damage)
})

test("charges set the court's range", () => {
  assert.deepEqual(Object.fromEntries(Object.entries(charges).map(([id, c]) => [id, [c.maxYears, c.settles]])), {
    assault: [2, true], aggravated: [5, false], manslaughter: [12, false], fraud: [2, true], organized: [2, false],
  })
  const sentence = (crime: keyof typeof charges, option: string, roll: number) => {
    const l = createLife('Test Person', 'Female', 'United States', 'Portland')
    l.age = 30
    l.money = 5000
    bringCharge(l, crime)
    assert.equal(advance(l), false, 'a pending charge blocks the year')
    withRandom(roll, () => findAction(l, option)!.perform())
    assert.equal(l.charge, null)
    assert.equal(l.record, 1)
    return l.sentence
  }
  assert.equal(sentence('manslaughter', 'legal-aid', 0.999), 12)
  assert.equal(sentence('manslaughter', 'legal-aid', 0), 0)
  assert.equal(sentence('manslaughter', 'counsel', 0.999), 6)
  assert.equal(sentence('aggravated', 'counsel', 0.999), 3)
  assert.equal(sentence('fraud', 'legal-aid', 0.999), 2)
  assert.equal(sentence('fraud', 'counsel', 0.999), 1)
  assert.equal(sentence('assault', 'restitution', 0.999), 0)
  const l = createLife('Test Person', 'Female', 'United States', 'Portland')
  l.age = 30
  bringCharge(l, 'manslaughter')
  assert.equal(findAction(l, 'restitution'), undefined)
  assert.match(findAction(l, 'legal-aid')!.description, /12 years/)
  // A lighter charge never replaces a heavier one that is still pending.
  bringCharge(l, 'assault')
  assert.equal(l.charge, 'manslaughter')
  const light = createLife('Test Person', 'Female', 'United States', 'Portland')
  light.age = 30
  bringCharge(light, 'assault')
  assert.ok(findAction(light, 'restitution'))
  bringCharge(light, 'aggravated')
  assert.equal(light.charge, 'aggravated')
})

/** A 15-year-old in high school with a class, a club, a part-time job and an allowance. */
function teenager() {
  const l = createLife('Test Teen', 'Female', 'United States', 'Portland')
  l.age = 15
  l.family.forEach(p => (p.age += 15))
  catchUp(l)
  joinClub(l, findClub('photography')!)
  l.partTime = {id: 'grocery', since: 15}
  l.allowance = 100
  return l
}

const sentence = (l: Life, crime: keyof typeof charges, years: number) => {
  bringCharge(l, crime)
  // The highest roll gives the charge's most years with legal aid.
  withRandom(0.999, () => findAction(l, 'legal-aid')!.perform())
  assert.equal(l.sentence, years)
}

/** Age up through a year in custody (no story comes up while serving a sentence). */
function serve(l: Life) {
  assert.ok(advance(l))
  assert.equal(l.pending, null)
}

test('a sentenced teenager leaves school life and pay behind, and goes back to school on release', () => {
  const l = teenager()
  assert.ok(Object.keys(l.subjects).length && inGroup(l, 'class').length && l.clubs.length)
  const popularity = l.popularity
  sentence(l, 'assault', 2)
  assert.equal(l.partTime, null)
  assert.deepEqual(l.clubs, [])
  assert.deepEqual(l.subjects, {})
  assert.equal(inGroup(l, 'class').length, 0)
  assert.equal(schoolStage(l), undefined)
  assert.equal(isStudent(l), false)
  // A year inside: no part-time wages, no allowance, no school-life strain or popularity drift. A relative
  // who dies that year may still leave an inheritance, which is not pay.
  serve(l)
  assert.equal(l.sentence, 1)
  const income = l.ledger.filter(e => e.age === 16 && e.amount > 0 && e.label !== 'Family inheritance')
  assert.deepEqual(income, [], JSON.stringify(l.ledger.filter(e => e.age === 16)))
  assert.equal(l.popularity, popularity)
  assert.ok(!l.entries.some(e => e.title === 'A packed week'))
  // Released at 17: back in high school with subjects and a new class, and on to graduation.
  serve(l)
  assert.equal(l.sentence, 0)
  assert.equal(schoolStage(l)?.name, 'High school')
  assert.ok(Object.keys(l.subjects).length > 0)
  assert.ok(inGroup(l, 'class').length > 0)
  assert.ok(l.entries.some(e => e.title === 'Back to school'))
  assert.ok(available(l, 'Career').some(a => a.id === 'study'))
  assert.ok(advance(l))
  assert.ok(l.entries.some(e => e.title === 'High school graduation'))
})

test('a teenager released as an adult takes the adult path with no school left over', () => {
  const l = teenager()
  sentence(l, 'aggravated', 5)
  while (l.sentence) serve(l)
  assert.equal(l.age, 20)
  assert.equal(schoolStage(l), undefined)
  assert.equal(isStudent(l), false)
  assert.deepEqual(l.subjects, {})
  assert.deepEqual(l.clubs, [])
  assert.equal(inGroup(l, 'class').length, 0)
  assert.equal(l.partTime, null)
  assert.ok(!l.entries.some(e => e.title === 'Back to school'))
  assert.ok(available(l, 'Career').some(a => a.id.startsWith('degree-')), 'further study is open')
})

test('ending a sentence early with rehabilitation also sends a teenager back to school', () => {
  const l = teenager()
  sentence(l, 'assault', 2)
  assert.deepEqual(l.subjects, {})
  for (let year = 0; year < 2 && l.sentence; year++) {
    l.thisYear = []
    findAction(l, 'rehab')!.perform()
  }
  assert.equal(l.sentence, 0)
  assert.ok(Object.keys(l.subjects).length > 0)
  assert.ok(inGroup(l, 'class').length > 0)
})

test('old summonses become fraud charges', () => {
  const upgrade = (trial: boolean) => {
    const l = createLife('Test Person', 'Female', 'United States', 'Portland')
    l.age = 30
    const {charge: _charge, ...old} = l as Life & {charge?: unknown}
    const save = migrate({version: 11, active: l.id, earned: ['birth'], lives: [{...old, trial}]}) as Save
    assert.ok(validSave(save))
    return save.lives[0]
  }
  const summoned = upgrade(true)
  assert.equal(summoned.charge, 'fraud')
  assert.ok(!('trial' in summoned))
  assert.equal(upgrade(false).charge, null)
})
