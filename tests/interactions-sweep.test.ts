import assert from 'node:assert/strict'
import test from 'node:test'
import {takeBars} from '../src/sim/bars.ts'
import {catalogActions} from '../src/sim/interact.ts'
import {createLife} from '../src/sim/life.ts'
import {newcomer} from '../src/sim/people.ts'
import {startJob} from '../src/sim/work.ts'
import type {Role} from '../src/sim/types.ts'

const roles: Role[] = ['Mother', 'Father', 'Parent', 'Grandparent', 'Great-grandparent', 'Aunt', 'Cousin', 'Sibling', 'Niece or nephew',
  'Partner', 'Spouse', 'Former partner', 'Child', 'Grandchild', 'Friend', 'Colleague', 'Boss', 'Stepparent', 'Stepsibling', 'Half-sibling',
  'Uncle', 'Classmate', 'Clubmate', 'Teacher']

function withRandom<T>(value: number, run: () => T): T {
  const original = Math.random
  Math.random = () => value
  try {
    return run()
  } finally {
    Math.random = original
  }
}

test('every interaction gives readable text and sane bars for every role', () => {
  let pressed = 0
  for (const age of [9, 30]) {
    for (const role of roles) {
      for (const personAge of [3, 16, 40, 80]) {
        const l = createLife('Test Sweep', 'Female', 'United States', 'Portland')
        l.age = age
        l.money = 100000
        if (age >= 18) startJob(l, 'Entertainment')
        const p = newcomer(l, role, personAge)
        if (role === 'Colleague' || role === 'Boss') p.groups = ['work']
        if (role === 'Classmate' || role === 'Teacher') p.groups = ['class']
        l.family.push(p)
        // Someone else to talk about and introduce.
        l.family.push(newcomer(l, 'Friend', personAge))
        for (const random of [0.02, 0.5, 0.98]) {
          l.thisYear = []
          l.money = 100000
          for (const a of catalogActions(l, p).filter(a => !a.opens && !a.reason)) {
            l.thisYear = []
            l.money = 100000
            const where = `${age} ${role} ${personAge} ${a.id} at ${random}`
            const text = withRandom(random, () => a.perform())
            pressed++
            assert.ok(text.trim().length > 0, where)
            assert.ok(!/[{}]/.test(text), `${where}: ${text}`)
            for (const bar of takeBars()) assert.ok(Number.isInteger(bar.value) && bar.value >= 0 && bar.value <= 100, `${where}: ${bar.value}`)
          }
        }
      }
    }
  }
  assert.ok(pressed > 500, `${pressed}`)
})
