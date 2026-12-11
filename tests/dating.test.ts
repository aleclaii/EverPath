import assert from 'node:assert/strict'
import test from 'node:test'
import {available} from '../src/sim/actions/index.ts'
import {interactions} from '../src/sim/actions/relationships.ts'
import {acceptCandidate, meetCandidate, passCandidate} from '../src/sim/dating.ts'
import {createLife} from '../src/sim/life.ts'
import {migrate} from '../src/sim/migrate.ts'
import {newcomer, partnerOf} from '../src/sim/people.ts'
import type {Life, Save} from '../src/sim/types.ts'
import {validSave} from '../src/sim/validation.ts'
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

/** A single adult with the stats that shape stat changes pinned. */
function adult(age = 30) {
  const l = createLife('Sam Rivera', 'Female', 'United States', 'Portland')
  Object.assign(l, {age, trait: 'Curious', money: 5000})
  Object.assign(l.stats, {happiness: 50, health: 80, stress: 30, karma: 50, discipline: 50})
  return l
}

const relationshipAction = (l: Life, id: string) => available(l, 'Activities').find(a => a.id === id)

function perform(l: Life, id: string) {
  const action = relationshipAction(l, id)
  assert.ok(action, `${id} is in Activities`)
  return action.perform()
}

test('a date shows the person first', () => {
  const l = adult()
  const people = l.family.length
  perform(l, 'date')
  assert.equal(l.candidate?.kind, 'date')
  assert.equal(l.family.length, people)
  const date = l.candidate!.person
  // A full person with their own sheet and hidden agenda, free to date.
  assert.equal(date.love.status, 'single')
  assert.ok(date.agenda)
  assert.ok(date.occupation)
  // The use is spent when they meet.
  assert.equal(relationshipAction(l, 'date')!.remaining, 2)

  const said = acceptCandidate(l)
  assert.equal(l.candidate, null)
  const partner = partnerOf(l)
  assert.equal(partner?.id, date.id)
  assert.equal(partner!.role, 'Partner')
  assert.deepEqual(partner!.love, {status: 'dating', partner: l.name})
  assert.ok(said.includes(date.name))
  assert.equal(l.family.length, people + 1)

  const m = adult()
  const before = m.family.length
  perform(m, 'date')
  const passed = m.candidate!.person
  passCandidate(m)
  assert.equal(m.candidate, null)
  assert.equal(m.family.length, before)
  assert.ok(!m.family.some(p => p.id === passed.id || p.name === passed.name))
  assert.equal(relationshipAction(m, 'date')!.remaining, 2)
})

test('a hookup isn\'t a relationship', () => {
  const l = adult()
  const people = l.family.length
  perform(l, 'hookup')
  assert.equal(l.candidate?.kind, 'hookup')
  // At random 0.5 and their looks at 50, the night scores you 50 + 0.2 * 30 + 0.2 * 20 = 60:
  // happiness + round(60 / 12) = 5, stress - round(60 / 15) = 4 (halved to 2 at stress 30).
  l.candidate!.person.stats.looks = 50
  const happiness = l.stats.happiness
  const stress = l.stats.stress
  withRandom(0.5, () => acceptCandidate(l))
  assert.equal(l.candidate, null)
  assert.equal(l.family.length, people)
  assert.equal(l.stats.happiness, happiness + 5)
  assert.equal(l.stats.stress, stress - 2)
  assert.equal(partnerOf(l), undefined)

  // With a partner it counts as an affair, which can come out.
  const m = adult()
  const partner = newcomer(m, 'Partner', 31)
  partner.bond = 80
  m.family.push(partner)
  const count = m.family.length
  perform(m, 'hookup')
  const fling = m.candidate!.person
  withRandom(0, () => acceptCandidate(m))
  assert.equal(partner.bond, 45)
  // The thrill is the night's own, so the affair adds no extra happiness: only karma moves.
  assert.equal(m.stats.karma, 50 - 4 - 4)
  assert.equal(m.family.length, count)
  assert.ok(!m.family.some(p => p.id === fling.id))
  assert.equal(partnerOf(m), partner)

  // Saying no leaves everything as it was.
  const n = adult()
  perform(n, 'hookup')
  const mood = n.stats.happiness
  passCandidate(n)
  assert.equal(n.candidate, null)
  assert.equal(n.stats.happiness, mood)
  assert.equal(relationshipAction(n, 'hookup')!.remaining, 2)
})

test('a candidate survives a reload and clears at age-up', () => {
  const l = adult()
  perform(l, 'date')
  const candidate = l.candidate!
  const save: Save = {version: 12, active: l.id, lives: [l], earned: ['birth']}
  const loaded = migrate(JSON.parse(JSON.stringify(save))) as Save
  assert.ok(validSave(loaded))
  assert.deepEqual(loaded.lives[0].candidate, candidate)
  assert.equal(validSave({...save, lives: [{...l, candidate: {kind: 'fling', person: candidate.person}}]} as unknown), false)
  assert.equal(validSave({...save, lives: [{...l, candidate: {kind: 'date', person: {name: 'Nobody'}}}]} as unknown), false)

  const back = loaded.lives[0]
  assert.equal(advance(back), true)
  assert.equal(back.candidate, null)
  assert.equal(partnerOf(back), undefined)
  assert.ok(!back.family.some(p => p.id === candidate.person.id))

  // Saves from before dates had a waiting candidate upgrade with none.
  const old = createLife('Ana Ruiz', 'Female', 'United States', 'Austin')
  const {candidate: _c, moments: _m, momentPerson: _p, charge: _ch, ...rest} = old as Life & Record<string, unknown>
  const upgraded = migrate({version: 11, active: old.id, earned: ['birth'], lives: [{...rest, trial: false}]}) as Save
  assert.ok(validSave(upgraded))
  assert.equal(upgraded.lives[0].candidate, null)
})

test('meeting people lives in Activities', () => {
  const l = adult()
  const ids = (section: string) => available(l, section).map(a => a.id)
  for (const id of ['meet', 'date', 'hookup', 'adopt']) assert.ok(ids('Activities').includes(id), `${id} is in Activities`)
  for (const id of ['meet', 'date', 'hookup', 'adopt', 'baby']) assert.ok(!ids('Relationships').includes(id), `${id} is not on Relationships`)
  assert.ok(available(l, 'Activities').filter(a => ['meet', 'date', 'hookup', 'adopt'].includes(a.id)).every(a => a.group === 'Meet people'))

  // Dates from 16 while single; hookups from 18, single or not.
  l.age = 17
  assert.ok(ids('Activities').includes('date'))
  assert.ok(!ids('Activities').includes('hookup'))
  l.age = 15
  assert.ok(!ids('Activities').includes('date'))
  l.age = 30
  l.family.push(newcomer(l, 'Partner', 30))
  assert.ok(!ids('Activities').includes('date'))
  assert.ok(ids('Activities').includes('hookup'))
  // Starting a family is a conversation on the partner's page, not a section action.
  assert.ok(!ids('Activities').includes('baby'))
  assert.ok(interactions(l, l.family.at(-1)!).some(a => a.id === 'baby'))
})

test('candidates are single and close to the player\'s age, and never an adult for a minor', () => {
  for (const age of [14, 15, 16, 17, 18, 19, 25, 40, 75]) {
    for (let i = 0; i < 40; i++) {
      const l = adult(age)
      const p = meetCandidate(l, i % 2 ? 'date' : 'hookup')
      assert.equal(l.candidate?.person, p)
      assert.equal(p.love.status, 'single')
      assert.equal(p.love.partner, undefined)
      // A minor meets someone their own age, so the pair never becomes an adult and a minor.
      if (age < 18) assert.equal(p.age, age, `a ${age}-year-old meets ${p.age}`)
      else assert.ok(p.age >= 18 && Math.abs(p.age - age) <= 5, `a ${age}-year-old meets ${p.age}`)
      assert.ok(p.name !== l.name && !l.family.some(f => f.name === p.name))
    }
  }
})

test('the school dance shows the person first', () => {
  const l = adult(15)
  const people = l.family.length
  const dance = (life: Life) => available(life, 'Activities').find(a => a.id === 'dance')!.perform()
  // A dance partner waits for an answer like any date, and is the player's age.
  const text = withRandom(0, () => dance(l))
  assert.equal(l.candidate?.kind, 'date')
  const p = l.candidate!.person
  assert.equal(p.age, 15)
  assert.ok(text.includes(p.name))
  assert.equal(l.family.length, people)
  acceptCandidate(l)
  assert.equal(partnerOf(l)?.id, p.id)

  // Without that spark, the night ends as before and nobody waits.
  const m = adult(15)
  const before = m.family.length
  assert.equal(withRandom(0.99, () => dance(m)), 'You danced with your friends until the lights came on.')
  assert.equal(m.candidate, null)
  assert.equal(m.family.length, before)
})

test('a stranger candidate without via still validates and answers as before', () => {
  const l = adult()
  perform(l, 'date')
  assert.equal(l.candidate!.via, undefined)
  const save: Save = {version: 12, active: l.id, lives: [l], earned: ['birth']}
  assert.ok(validSave(JSON.parse(JSON.stringify(save))))
  const size = l.family.length
  acceptCandidate(l)
  assert.equal(l.family.length, size + 1)
  assert.equal(l.family.at(-1)!.role, 'Partner')
})

test('validation rejects an unknown via', () => {
  const l = adult()
  perform(l, 'date')
  const c = l.candidate!
  const save = (via: unknown) => ({version: 12, active: l.id, lives: [{...l, candidate: {...c, via}}], earned: ['birth']}) as unknown
  assert.ok(validSave(save('flirt')))
  assert.ok(validSave(save('seduce')))
  assert.equal(validSave(save('stalk')), false)
})

test('meeting a new friend shows them first', () => {
  const l = adult()
  const people = l.family.length
  perform(l, 'meet')
  assert.equal(l.candidate?.kind, 'friend')
  assert.equal(l.family.length, people)
  const friend = l.candidate!.person
  assert.ok(friend.occupation)
  assert.ok(friend.gender)
  // No: they go their own way.
  assert.match(passCandidate(l), new RegExp(friend.name))
  assert.equal(l.family.length, people)
  // Yes: they join as a friend.
  perform(l, 'meet')
  const next = l.candidate!.person
  assert.match(acceptCandidate(l), new RegExp(next.name))
  const added = l.family.find(p => p.id === next.id)
  assert.equal(added?.role, 'Friend')
  assert.ok(added!.bond >= 55)
})

test('adoption shows a few children to choose from, and charges only when one is adopted', () => {
  const l = adult()
  const people = l.family.length
  perform(l, 'adopt')
  assert.equal(l.candidate?.kind, 'adopt')
  assert.equal(l.money, 5000)
  const children = [l.candidate!.person, ...(l.candidate!.others ?? [])]
  assert.equal(children.length, 5)
  assert.equal(new Set(children.map(c => c.id)).size, 5)
  for (const c of children) {
    assert.equal(c.role, 'Child')
    assert.ok(c.age >= 0 && c.age <= 10, `age ${c.age}`)
    assert.ok(c.gender)
  }
  // Passing leaves no one behind and costs nothing.
  passCandidate(l)
  assert.equal(l.family.length, people)
  assert.equal(l.money, 5000)
  // Choosing one adopts that child and no other.
  l.thisYear = []
  const fresh = adult()
  relationshipActionOf(fresh, 'adopt').perform()
  const pool = [fresh.candidate!.person, ...fresh.candidate!.others!]
  const chosen = pool[3]
  const before = fresh.family.length
  assert.match(acceptCandidate(fresh, chosen.id), new RegExp(chosen.name))
  assert.equal(fresh.family.length, before + 1)
  assert.equal(fresh.family.at(-1)!.id, chosen.id)
  assert.equal(fresh.money, 5000 - 1200)
  assert.equal(fresh.candidate, null)
})

test('adopting needs the fee in the bank', () => {
  const l = adult()
  l.money = 500
  const action = relationshipAction(l, 'adopt')!
  assert.ok(action.reason, 'locked without the fee')
})

test('a waiting friend or adoption survives a save check', () => {
  const l = adult()
  perform(l, 'adopt')
  assert.ok(validSave({version: 12, active: l.id, earned: [], lives: [l]} as unknown as Save))
  const f = adult()
  perform(f, 'meet')
  assert.ok(validSave({version: 12, active: f.id, earned: [], lives: [f]} as unknown as Save))
})

const relationshipActionOf = (l: Life, id: string) => {
  const action = relationshipAction(l, id)
  assert.ok(action, id)
  return action
}
