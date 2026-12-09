import assert from 'node:assert/strict'
import test from 'node:test'
import {countries, countryNames} from '../src/data/countries.ts'
import {namingRegions} from '../src/data/naming/index.ts'
import {storyTemplates} from '../src/data/storyTemplates.ts'
import {storyTraits} from '../src/sim/director.ts'
import {generateStory} from '../src/sim/generate.ts'
import {createLife, starter} from '../src/sim/life.ts'
import {decide, pendingStory} from '../src/sim/stories.ts'
import type {Life} from '../src/sim/types.ts'
import {validSave} from '../src/sim/validation.ts'
import {advance} from '../src/sim/year.ts'

function pinned<T>(value: number, run: () => T): T {
  const random = Math.random
  Math.random = () => value
  try { return run() } finally { Math.random = random }
}

test('templates are balanced and fill every slot', () => {
  assert.ok(storyTemplates.length >= 20)
  const moods = storyTemplates.map(t => storyTraits({...t, id: t.id}).mood)
  const hopeful = moods.filter(m => m === 'hopeful').length
  const hard = moods.filter(m => m === 'hard').length
  assert.ok(Math.abs(hopeful - hard) <= 2, `${hopeful} hopeful, ${hard} hard`)
  for (const t of storyTemplates) {
    assert.equal(t.about, undefined, t.id)
    for (const c of t.choices) assert.equal(c.effects.bond, undefined, t.id)
  }
  for (const r of namingRegions.filter(r => !r.parent)) {
    const country = countryNames.find(c => countries[c].naming === r.id)
    assert.ok(country, `${r.id} has a country`)
    const l = createLife(undefined, 'Female', country!)
    l.age = 40
    for (const t of storyTemplates) {
      const s = generateStory(l, t)!
      assert.ok(s, `${t.id} in ${country}`)
      assert.equal(s.id, `gen:${t.id}:40`)
      const text = [s.title, s.description, ...s.choices.flatMap(c => [c.text, c.outcome])].join(' ')
      assert.ok(!text.includes('{'), `${t.id} in ${country}: ${text}`)
    }
  }
})

function adult(): Life {
  const save = starter()
  const l = save.lives[0]
  l.age = 30
  l.followups = []
  l.pending = null
  return l
}

test('a generated story waits, survives a reload and resolves', () => {
  const save = starter()
  const l = save.lives[0]
  Object.assign(l, {age: 30, followups: [], pending: null, tone: 'Standard'})
  // A ticket at the very end of the pool picks the last story, which is the generated one.
  pinned(0.999999, () => advance(l))
  assert.ok(l.pending?.startsWith('gen:'), `pending ${l.pending}`)
  assert.equal(l.generated?.id, l.pending)
  const parsed = JSON.parse(JSON.stringify(save))
  assert.ok(validSave(parsed))
  const again = parsed.lives[0] as Life
  assert.equal(pendingStory(again)?.title, l.generated!.title)
  assert.equal(pinned(0.99, () => decide(again, 0)), true)
  assert.equal(again.pending, null)
  assert.equal(again.generated, null)
})

test('no generated second story', () => {
  for (let i = 0; i < 30; i++) {
    const l = adult()
    l.tone = 'Eventful'
    l.generated = generateStory(l)
    l.pending = l.generated!.id
    // A random value of 0 makes the second-story chance always succeed.
    pinned(0, () => decide(l, 0))
    assert.ok(!l.pending?.startsWith('gen:'), `second story ${l.pending}`)
    assert.equal(l.generated, null)
  }
})

test('generated stories read naturally: no article clashes', () => {
  // "A Independence Day surprise", "The the Day of the Dead dinner", "a plate of a Sunday roast".
  // Letters, not \b: in a name like "Graça Oliveira", \b would treat "ç" as a break and see "a O".
  const clash = /(?<!\p{L})(?:[Aa]n?|[Tt]he|some|free) (?:the|a|an)(?!\p{L})|(?<!\p{L})[Aa] [AEIOUaeiouÁÉÍÓÚÀÈÌÒÙáéíóúàèìòù]/u
  for (const r of namingRegions.filter(r => !r.parent)) {
    const country = countryNames.find(c => countries[c].naming === r.id)!
    const l = createLife(undefined, 'Female', country)
    l.age = 40
    for (const t of storyTemplates) {
      for (let i = 0; i < 6; i++) {
        const s = generateStory(l, t)!
        for (const text of [s.title, s.description, ...s.choices.flatMap(c => [c.text, c.outcome])]) {
          assert.doesNotMatch(text, clash, `${t.id} in ${country}: ${text}`)
        }
      }
    }
  }
})
