import assert from 'node:assert/strict'
import test from 'node:test'
import {toneKnobs, tones, type Tone} from '../src/data/tones.ts'
import {continueLife, createLife, starter} from '../src/sim/life.ts'
import {migrate} from '../src/sim/migrate.ts'
import {newcomer} from '../src/sim/people.ts'
import {directorWeight, karmaTilt, storyTraits, tensionYear} from '../src/sim/director.ts'
import {log} from '../src/sim/effects.ts'
import {familyYear} from '../src/sim/year.ts'
import {decide, findStory, isSecondStory, selectStory, stories} from '../src/sim/stories.ts'
import type {Life, Save, Story} from '../src/sim/types.ts'
import {setTone} from '../src/sim/tone.ts'
import {validSave} from '../src/sim/validation.ts'
import {findAction} from '../src/sim/actions/index.ts'
import {startJob} from '../src/sim/work.ts'

function withRandom<T>(value: number, run: () => T): T {
  const original = Math.random
  Math.random = () => value
  try {
    return run()
  } finally {
    Math.random = original
  }
}

/** An adult with a calm, empty recent history. */
function adult(tone: Tone = 'Standard'): Life {
  const l = createLife('Sam Rivera', 'Female', 'United States', 'Austin', tone)
  Object.assign(l, {age: 30, entries: [], seen: [], tension: 50})
  l.stats.karma = 50
  return l
}

const storyWhere = (f: (s: Story) => boolean) => stories.find(f)!

const pickKnobs = (tone: Tone) => {
  const {setbacks, mood, swing, second} = toneKnobs[tone]
  return {setbacks, mood, swing, second}
}

test('tones carry their knobs, and new lives start Standard with calm tension', () => {
  assert.deepEqual([...tones], ['Standard', 'Gentle', 'Harsh', 'Eventful', 'Quiet'])
  assert.deepEqual(pickKnobs('Harsh'), {setbacks: 1.6, mood: 0.6, swing: 1.2, second: 0.1})
  assert.deepEqual(pickKnobs('Eventful'), {setbacks: 1.2, mood: 1, swing: 1.6, second: 0.45})
  assert.equal(toneKnobs.Quiet.personal, 2)
  assert.equal(toneKnobs.Standard.personal, 1)
  assert.equal(toneKnobs.Gentle.description, 'Fewer setbacks, more hopeful moments')
  const l = createLife('Sam Rivera', 'Female', 'United States', 'Austin')
  assert.deepEqual({tone: l.tone, tension: l.tension, economy: l.economy}, {tone: 'Standard', tension: 30, economy: {downturn: 0}})
  assert.equal(createLife('Sam Rivera', 'Female', 'United States', 'Austin', 'Gentle').tone, 'Gentle')
})

test('a version 8 save upgrades to version 9 with tone, tension, economy and reviews', () => {
  const save = starter() as unknown as {version: number; lives: Record<string, unknown>[]}
  const life = save.lives[0] as unknown as Parameters<typeof startJob>[0]
  life.age = 30
  startJob(life, 'Business')
  life.job!.finished = 3
  const raw = life as unknown as Record<string, unknown>
  delete raw.tone
  delete raw.tension
  delete raw.economy
  delete (raw.job as Record<string, unknown>).reviewed
  save.version = 8
  const up = migrate(structuredClone(save)) as Save
  assert.equal(up.version, 11)
  assert.ok(validSave(up))
  const l = up.lives[0]
  assert.deepEqual({tone: l.tone, tension: l.tension, economy: l.economy, reviewed: l.job!.reviewed}, {tone: 'Standard', tension: 30, economy: {downturn: 0}, reviewed: 3})
  assert.equal(validSave({...up, lives: [{...l, tone: 'Spicy'}]}), false)
})

test('an heir keeps the family tone and economy, with tension reset', () => {
  const parent = createLife('Sam Rivera', 'Female', 'United States', 'Austin', 'Harsh')
  parent.age = 70
  const child = newcomer(parent, 'Child', 40)
  parent.family.push(child)
  Object.assign(parent, {alive: false, economy: {downturn: 2}, tension: 90})
  const heir = continueLife(parent, child.id)
  assert.deepEqual({tone: heir.tone, economy: heir.economy, tension: heir.tension}, {tone: 'Harsh', economy: {downturn: 2}, tension: 30})
})

test('stories are labelled by theme, intensity and mood, with overrides', () => {
  const traits = stories.map(storyTraits)
  const share = (f: (t: ReturnType<typeof storyTraits>) => boolean) => traits.filter(f).length / traits.length
  const everyday = share(t => t.intensity === 'everyday')
  const notable = share(t => t.intensity === 'notable')
  const dramatic = share(t => t.intensity === 'dramatic')
  assert.ok(everyday >= 0.45 && everyday <= 0.65, `everyday ${everyday}`)
  assert.ok(notable >= 0.2 && notable <= 0.4, `notable ${notable}`)
  assert.ok(dramatic >= 0.08 && dramatic <= 0.22, `dramatic ${dramatic}`)
  for (const mood of ['hopeful', 'mixed', 'hard'] as const) assert.ok(share(t => t.mood === mood) >= 0.08, `${mood} ${share(t => t.mood === mood)}`)
  assert.equal(storyTraits(findStory('rain_on_the_roof')!).theme, 'Family')
  const custom = {...findStory('rain_on_the_roof')!, id: 'custom', intensity: 'dramatic', mood: 'hard', theme: 'Health'} as Story
  assert.deepEqual(storyTraits(custom), {theme: 'Health', intensity: 'dramatic', mood: 'hard'})
  for (const s of stories) {
    if (s.intensity) assert.ok(['everyday', 'notable', 'dramatic'].includes(s.intensity), s.id)
    if (s.mood) assert.ok(['hopeful', 'mixed', 'hard'].includes(s.mood), s.id)
  }
})

test('recent actions raise matching stories, capped at double', () => {
  const l = adult()
  const money = storyWhere(s => storyTraits(s).theme === 'Finances')
  const base = directorWeight(l, money)
  log(l, 'Finances', 'Bought something', '')
  assert.equal(directorWeight(l, money) / base, 1.25)
  for (let i = 0; i < 3; i++) log(l, 'Finances', 'Bought something', '')
  assert.equal(directorWeight(l, money) / base, 2)
  l.age = 33
  assert.equal(directorWeight(l, money) / base, 1, 'entries from three years ago no longer count')
})

test('activities are journaled under the theme they belong to', () => {
  const l = adult()
  l.money = 1000
  findAction(l, 'course')!.perform()
  assert.equal(l.entries[0].category, 'Education')
})

test('a theme just seen counts for half', () => {
  const l = adult()
  const work = storyWhere(s => storyTraits(s).theme === 'Career')
  const base = directorWeight(l, work)
  l.seen = [storyWhere(s => s.id !== work.id && storyTraits(s).theme === 'Career').id, storyWhere(s => storyTraits(s).theme === 'Family').id]
  assert.equal(directorWeight(l, work) / base, 0.5)
  l.seen.push(storyWhere(s => storyTraits(s).theme === 'Health').id, storyWhere(s => storyTraits(s).theme === 'Travel').id)
  assert.equal(directorWeight(l, work) / base, 1, 'only the last two count')
})

test('tension paces dramatic stories and rises over calm years', () => {
  const l = adult()
  const big = storyWhere(s => storyTraits(s).intensity === 'dramatic' && !s.about)
  const small = storyWhere(s => storyTraits(s).intensity === 'everyday' && !s.about)
  l.tension = 10
  const [calmBig, calmSmall] = [directorWeight(l, big), directorWeight(l, small)]
  l.tension = 90
  assert.ok(directorWeight(l, big) >= 4 * calmBig)
  assert.equal(directorWeight(l, small), calmSmall)
  l.tension = 30
  tensionYear(l)
  assert.equal(l.tension, 38)
  const busy = adult('Eventful')
  busy.tension = 30
  tensionYear(busy)
  assert.equal(busy.tension, 43)
  busy.tension = 98
  tensionYear(busy)
  assert.equal(busy.tension, 100)
})

test('tone mood tilts hopeful and hard stories; Quiet favours personal stories', () => {
  const ratio = (tone: Tone, s: Story) => {
    const [a, b] = [adult(tone), adult()]
    a.tension = b.tension = 100
    return directorWeight(a, s) / directorWeight(b, s)
  }
  const hopeful = storyWhere(s => storyTraits(s).mood === 'hopeful')
  const hard = storyWhere(s => storyTraits(s).mood === 'hard')
  const mixed = storyWhere(s => storyTraits(s).mood === 'mixed')
  assert.ok(Math.abs(ratio('Gentle', hopeful) - 1.6) < 1e-9)
  assert.ok(Math.abs(ratio('Gentle', hard) - 1 / 1.6) < 1e-9)
  assert.ok(Math.abs(ratio('Gentle', mixed) - 1) < 1e-9)
  const personal = storyWhere(s => !!s.about)
  const tilt = {hopeful: 1.2, mixed: 1, hard: 1 / 1.2}[storyTraits(personal).mood]
  assert.ok(Math.abs(ratio('Quiet', personal) - 2 * tilt) < 1e-9)
})

test('a dramatic story or a death in the close family releases tension', () => {
  const l = adult()
  l.tension = 80
  l.pending = storyWhere(s => storyTraits(s).intensity === 'dramatic').id
  withRandom(0.99, () => decide(l, 0))
  assert.equal(l.tension, 15)
  const mother = l.family.find(p => p.role === 'Mother')!
  mother.age = 105
  l.tension = 80
  familyYear(l)
  assert.equal(mother.alive, false)
  assert.equal(l.tension, 15)
})

test('Eventful can bring a second story once a year; never a follow-up or a repeat', () => {
  const l = adult('Eventful')
  const first = selectStory(l)!
  l.pending = first.id
  withRandom(0, () => decide(l, 0))
  assert.ok(l.pending && l.pending !== first.id, 'a second story')
  assert.ok(!l.followups.includes(l.pending!), 'not a follow-up meant for a later year')
  withRandom(0, () => decide(l, 0))
  assert.equal(l.pending, null, 'only one extra story a year')

  const quiet = adult('Quiet')
  quiet.pending = selectStory(quiet)!.id
  withRandom(0, () => decide(quiet, 0))
  assert.equal(quiet.pending, null, 'Quiet never adds one')

  const late = adult('Eventful')
  late.pending = first.id
  late.age = 200
  withRandom(0, () => decide(late, 0))
  assert.equal(late.pending, null, 'no eligible story leaves nothing pending')
})

test('changing tone keeps a pending story and is written in the journal', () => {
  const l = adult()
  const story = selectStory(l)!
  l.pending = story.id
  setTone(l, 'Eventful')
  assert.equal(l.pending, story.id)
  assert.equal(l.tone, 'Eventful')
  assert.equal(l.entries[0].title, 'A new tone')
})

test('a waiting second story is known as one, so its card shows only its own changes', () => {
  const l = adult('Eventful')
  l.pending = selectStory(l)!.id
  assert.equal(isSecondStory(l), false, 'the year\'s first story')
  withRandom(0, () => decide(l, 0))
  assert.ok(l.pending)
  assert.equal(isSecondStory(l), true)
})

test('karma tilts hopeful against hard stories', () => {
  const near = (a: number, b: number) => assert.ok(Math.abs(a - b) < 1e-9, `${a} vs ${b}`)
  near(karmaTilt(0, 'hopeful'), 0.6)
  near(karmaTilt(0, 'hard'), 1.4)
  for (const mood of ['hopeful', 'mixed', 'hard'] as const) near(karmaTilt(50, mood), 1)
  near(karmaTilt(100, 'hopeful'), 1.4)
  near(karmaTilt(100, 'hard'), 0.6)
  for (const k of [0, 13, 77, 100]) assert.equal(karmaTilt(k, 'mixed'), 1)
  const hopeful = stories.find(s => storyTraits(s).mood === 'hopeful')!
  const l = adult()
  l.stats.karma = 90
  const high = directorWeight(l, hopeful)
  l.stats.karma = 10
  const low = directorWeight(l, hopeful)
  near(high / low, (0.6 + 0.72) / (0.6 + 0.08))
})
