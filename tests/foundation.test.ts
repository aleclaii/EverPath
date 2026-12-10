import assert from 'node:assert/strict'
import test from 'node:test'
import {applyEffects} from '../src/sim/effects.ts'
import {continueLife, createLife, starter} from '../src/sim/life.ts'
import {person} from '../src/sim/people.ts'

test('newborns have generated families, seven bounded stats and a birth record', () => {
  for (let i = 0; i < 100; i++) {
    const l = createLife()
    assert.equal(l.age, 0)
    assert.equal(Object.keys(l.stats).length, 7)
    assert.ok(l.family.length >= 4)
    assert.equal(l.entries.length, 1)
    applyEffects(l, {health: 300, stress: -900})
    assert.equal(l.stats.health, 100)
    assert.equal(l.stats.stress, 0)
  }
})

test('starter and new lives persist distinctly through serialization', () => {
  const s = starter()
  s.lives.push(createLife())
  assert.deepEqual(JSON.parse(JSON.stringify(s)), s)
  assert.notEqual(s.lives[0].id, s.lives[1].id)
})

test('estate can pass to an eligible child once', () => {
  const l = createLife()
  Object.assign(l, {alive: false, age: 90, money: 12000})
  const child = person('Child', 45, 'english-speaking')
  child.wealth = 0
  l.family.push(child)
  const heir = continueLife(l, child.id)
  assert.equal(heir.money, 12000)
  assert.equal(heir.name, child.name)
  assert.equal(heir.generation, 2)
  assert.throws(() => continueLife(l, child.id))
})
