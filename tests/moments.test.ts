import assert from 'node:assert/strict'
import test from 'node:test'
import {toneKnobs, tones, type Tone} from '../src/data/tones.ts'
import {cast, tell} from '../src/sim/cast.ts'
import {createLife} from '../src/sim/life.ts'
import {migrate} from '../src/sim/migrate.ts'
import {drawMoments, isMoment, nextMoment} from '../src/sim/moments.ts'
import {givenOf} from '../src/sim/naming.ts'
import {activePeople, newcomer} from '../src/sim/people.ts'
import {addTimeline} from '../src/sim/sheet.ts'
import {decide, findStory, pendingStory, stories} from '../src/sim/stories.ts'
import type {Life, Person, Role, Save, Story} from '../src/sim/types.ts'
import {validSave} from '../src/sim/validation.ts'
import {startJob, team} from '../src/sim/work.ts'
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

/** Someone new in the life, with their sheet set as given. */
function add(l: Life, role: Role, set: Partial<Person> = {}, age = 30) {
  const p = newcomer(l, role, age)
  Object.assign(p, set)
  l.family.push(p)
  return p
}

/** An adult with plenty of people who could come to them: broke friends, someone helped, someone who made it, someone fought. */
function crowd(tone: Tone = 'Standard') {
  const l = createLife('Sam Rivera', 'Female', 'United States', 'Austin', tone)
  l.age = 30
  add(l, 'Friend', {wealth: 0, bond: 70})
  add(l, 'Friend', {wealth: 1, bond: 60})
  add(l, 'Friend', {wealth: 3, bond: 65, memories: ['fought']})
  add(l, 'Friend', {wealth: 3, bond: 75, memories: ['helped']})
  add(l, 'Friend', {wealth: 4, bond: 80, memories: ['helped', 'madeIt']})
  return l
}

const newTypes = ['brokeFriend', 'newlywed', 'siblingWed', 'newParent', 'stalledDreamer', 'madeIt', 'helpedOne', 'foughtOne', 'restlessPartner', 'performer', 'swampedCoworker', 'closeOne', 'closeAdult', 'closeElder', 'driftedOne', 'youngOne', 'activeAdult', 'distantOne']
const peopleStories = stories.filter(s => s.id.startsWith('people_'))

test('tones set how often people come to you', () => {
  assert.deepEqual(Object.fromEntries(tones.map(t => [t, toneKnobs[t].moments])), {Standard: 1, Gentle: 1, Harsh: 1, Eventful: 1.3, Quiet: 0.5})
})

test('about three moments every four years', () => {
  const mean = (tone: Tone) => {
    const l = crowd(tone)
    let total = 0
    for (let i = 0; i < 4000; i++) {
      l.moments = []
      drawMoments(l)
      assert.ok(l.moments.length <= 2, 'never more than two')
      if (l.moments.length === 2) assert.notEqual(l.moments[0].person, l.moments[1].person, 'two moments are about two people')
      total += l.moments.length
    }
    return total / 4000
  }
  const standard = mean('Standard')
  assert.ok(Math.abs(standard - 0.75) <= 0.05, `Standard ${standard}`)
  const quiet = mean('Quiet')
  assert.ok(Math.abs(quiet - 0.375) <= 0.05, `Quiet ${quiet}`)
})

/** Moments met per year from 18 to 64, over whole simulated lives that pick choices at random. */
function lifeRate(tone: Tone, lives: number) {
  let years = 0
  let moments = 0
  for (let i = 0; i < lives; i++) {
    const l = createLife(undefined, undefined, undefined, undefined, tone)
    while (l.alive && l.age < 65) {
      l.charge = null
      if (!advance(l)) break
      const counted = l.age >= 18
      if (counted) years++
      while (l.alive && l.pending) {
        if (counted && isMoment(l)) moments++
        decide(l, Math.floor(Math.random() * pendingStory(l)!.choices.length))
      }
    }
  }
  return moments / years
}

test('over a whole life, people come about three times every four years', () => {
  const standard = lifeRate('Standard', 40)
  assert.ok(standard >= 0.6 && standard <= 0.9, `Standard ${standard.toFixed(3)} a year from 18 to 64`)
  const quiet = lifeRate('Quiet', 30)
  assert.ok(quiet / standard >= 0.35 && quiet / standard <= 0.65, `Quiet ${quiet.toFixed(3)} against Standard ${standard.toFixed(3)}`)
})

test('a draw takes whichever moment fits, not only the first it tries', () => {
  const l = createLife('Sam Rivera', 'Female', 'United States', 'Austin')
  l.age = 30
  l.family = []
  const foe = add(l, 'Colleague', {bond: 40, memories: ['fought']})
  withRandom(0, () => drawMoments(l))
  assert.equal(l.moments.length, 1)
  assert.equal(findStory(l.moments[0].story)!.about, 'foughtOne')
  assert.equal(l.moments[0].person, foe.id)
})

test('anyone the player knows well can come to them, taking turns by year', () => {
  const l = createLife('Sam Rivera', 'Female', 'United States', 'Austin')
  l.age = 30
  l.family = []
  const people = () => activePeople(l)
  const mother = add(l, 'Mother', {bond: 70}, 58)
  const brother = add(l, 'Sibling', {bond: 55}, 27)
  const friend = add(l, 'Friend', {bond: 80}, 31)
  add(l, 'Friend', {bond: 49}, 30)
  add(l, 'Colleague', {bond: 90}, 40)
  add(l, 'Spouse', {bond: 90}, 30)
  const niece = add(l, 'Niece or nephew', {bond: 90}, 5)
  const known = [mother, brother, friend].sort((a, b) => a.id.localeCompare(b.id))
  const seen = new Set<Person | undefined>()
  for (let age = 30; age < 33; age++) {
    l.age = age
    seen.add(cast.closeAdult(l, people()))
    assert.equal(cast.closeAdult(l, people()), known[age % 3], 'the same person all year')
  }
  assert.equal(seen.size, 3, 'each takes a turn')
  assert.equal(cast.closeAdult(l, [niece]), undefined, 'a grown-up only')
  assert.equal(cast.closeOne(l, [niece]), undefined, 'not a small child')
  niece.age = 9
  assert.equal(cast.closeOne(l, [niece]), niece)
  assert.equal(cast.closeElder(l, people()), mother, 'a parent, grandparent, aunt or uncle')
  mother.bond = 40
  assert.equal(cast.closeElder(l, people()), undefined)
  assert.equal(cast.closeAdult(l, [mother]), undefined, 'bond 50 or more')
  assert.equal(cast.driftedOne(l, [mother, brother, friend]), mother, 'someone the player has drifted from')
  assert.equal(cast.driftedOne(l, people().filter(p => p.role === 'Colleague')), undefined, 'family or friends only')
})

test('broad moments come only from people they read true for', () => {
  const l = createLife('Sam Rivera', 'Female', 'United States', 'Austin')
  l.age = 40
  l.family = []
  const crowdOf = (bond: number) => [
    add(l, 'Mother', {bond}, 66), add(l, 'Grandparent', {bond}, 88), add(l, 'Aunt', {bond}, 92), add(l, 'Uncle', {bond}, 61),
    add(l, 'Sibling', {bond}, 37), add(l, 'Cousin', {bond}, 30), add(l, 'Friend', {bond}, 41), add(l, 'Child', {bond}, 19),
    add(l, 'Niece or nephew', {bond}, 12),
  ]
  const close = crowdOf(80)
  const drifted = crowdOf(30)
  /** Everyone a story's cast picks over enough years for each person to take a turn. */
  const picks = (id: string, people: Person[]) => {
    const about = findStory(id)!.about!
    const found = new Set<Person>()
    for (let age = 40; age < 40 + people.length; age++) {
      l.age = age
      const p = cast[about](l, people)
      if (p) found.add(p)
    }
    l.age = 40
    return [...found]
  }
  const elders: Role[] = ['Mother', 'Father', 'Parent', 'Stepparent', 'Grandparent', 'Great-grandparent', 'Aunt', 'Uncle']
  const quiz = picks('people_quiz_me', close)
  assert.ok(quiz.length > 0)
  assert.ok(quiz.every(p => !elders.includes(p.role) && p.age <= 25), `a study partner is young: ${quiz.map(p => `${p.role} ${p.age}`)}`)
  for (const id of ['people_night_out', 'people_paint_job']) {
    const found = picks(id, close)
    assert.ok(found.length > 0)
    assert.ok(found.every(p => p.age >= 18 && p.age <= 70), `${id}: ${found.map(p => `${p.role} ${p.age}`)}`)
  }
  const reference = picks('people_reference', drifted)
  assert.ok(reference.length > 0)
  const immediate: Role[] = ['Mother', 'Father', 'Parent', 'Stepparent', 'Grandparent', 'Great-grandparent', 'Sibling', 'Half-sibling', 'Stepsibling', 'Child', 'Grandchild']
  assert.ok(reference.every(p => !immediate.includes(p.role) && p.age <= 70), `a reference comes from further out: ${reference.map(p => `${p.role} ${p.age}`)}`)
})

test('a partner asked about moving abroad is not asked again', () => {
  const move = findStory('people_partner_abroad')!
  move.choices.forEach((_, i) => {
    const l = createLife('Sam Rivera', 'Female', 'United States', 'Austin')
    l.age = 30
    const partner = add(l, 'Partner', {bond: 70})
    partner.agenda = {aim: 'live-abroad', motive: 'prove-parents', progress: 0, drive: 60, since: 20, place: 'Portugal'}
    assert.equal(cast.restlessPartner(l, activePeople(l)), partner)
    l.pending = move.id
    l.momentPerson = partner.id
    withRandom(0.99, () => decide(l, i))
    assert.equal(cast.restlessPartner(l, activePeople(l)), undefined, move.choices[i].text)
  })
})

test('moments that cost $500 or more wait until 16', () => {
  const young = peopleStories.filter(s => s.minAge < 16 && s.choices.some(c => (c.effects.money ?? 0) <= -500)).map(s => s.id)
  assert.deepEqual(young, [])
})

test('no moments during a sentence or while a charge is pending', () => {
  const l = crowd()
  l.sentence = 2
  withRandom(0, () => drawMoments(l))
  assert.deepEqual(l.moments, [])
  l.sentence = 0
  l.charge = 'fraud'
  withRandom(0, () => drawMoments(l))
  assert.deepEqual(l.moments, [])

  // A moment queued before a charge waits for the hearing, then comes up when the player ages up.
  l.charge = null
  withRandom(0, () => drawMoments(l))
  const [first] = l.moments
  l.charge = 'fraud'
  nextMoment(l)
  assert.equal(l.pending, null)
  assert.equal(advance(l), false)
  l.charge = null
  assert.equal(advance(l), false, 'the waiting moment comes first')
  assert.equal(l.pending, first.story)
  assert.equal(l.momentPerson, first.person)
})

test('moments wait their turn', () => {
  const l = crowd()
  withRandom(0.99, () => advance(l))
  // A yearly story about no one, so deciding it leaves the queued people as they were.
  l.pending = 'rain_on_the_roof'
  l.generated = null
  assert.equal(isMoment(l), false)
  withRandom(0, () => drawMoments(l))
  assert.equal(l.moments.length, 2)
  const [first, second] = l.moments
  assert.equal(advance(l), false)

  withRandom(0.99, () => decide(l, 0))
  assert.equal(l.pending, first.story)
  assert.equal(l.momentPerson, first.person)
  assert.ok(isMoment(l))
  assert.equal(advance(l), false)

  withRandom(0.99, () => decide(l, 0))
  assert.equal(l.pending, second.story)
  assert.equal(l.momentPerson, second.person)
  assert.equal(advance(l), false)

  withRandom(0.99, () => decide(l, 0))
  assert.equal(l.pending, null)
  assert.equal(l.momentPerson, null)
  assert.deepEqual(l.moments, [])
  assert.equal(withRandom(0.99, () => advance(l)), true)
})

test('a moment about someone who has gone is skipped', () => {
  const l = crowd()
  l.pending = 'rain_on_the_roof'
  withRandom(0, () => drawMoments(l))
  const [first, second] = l.moments
  l.family.find(p => p.id === first.person)!.alive = false
  withRandom(0.99, () => decide(l, 0))
  assert.equal(l.pending, second.story)
  assert.equal(l.momentPerson, second.person)

  const gone = crowd()
  gone.pending = 'rain_on_the_roof'
  withRandom(0, () => drawMoments(gone))
  assert.equal(gone.moments.length, 2)
  gone.family.find(p => p.id === gone.moments[0].person)!.alive = false
  gone.family.find(p => p.id === gone.moments[1].person)!.contact = false
  withRandom(0.99, () => decide(gone, 0))
  assert.equal(gone.pending, null)
  assert.equal(gone.momentPerson, null)
  assert.deepEqual(gone.moments, [])
  assert.equal(withRandom(0.99, () => advance(gone)), true)
})

test('a moment that no longer fits its person is skipped', () => {
  const l = crowd()
  const story = stories.find(s => s.about === 'brokeFriend')!
  const broke = cast.brokeFriend(l, activePeople(l))!
  l.moments = [{story: story.id, person: broke.id}]
  broke.wealth = 4
  nextMoment(l)
  assert.equal(l.pending, null)
  assert.deepEqual(l.moments, [])
})

test('the moment is about the person it was drawn for', () => {
  const l = crowd()
  const story = stories.find(s => s.about === 'brokeFriend')!
  const drawn = cast.brokeFriend(l, activePeople(l))!
  drawn.name = 'Ada Lind'
  drawn.familyName = 'Lind'
  l.moments = [{story: story.id, person: drawn.id}]
  nextMoment(l)
  assert.equal(l.pending, story.id)
  assert.equal(l.momentPerson, drawn.id)
  const closer = add(l, 'Friend', {wealth: 0, bond: 99, name: 'Bea Ortiz', familyName: 'Ortiz'})
  assert.equal(cast.brokeFriend(l, activePeople(l)), closer, 'the cast would now pick someone else')
  const told = tell(l, findStory(l.pending)!)
  const text = [told.title, told.description, ...told.choices.map(c => c.text + ' ' + c.outcome)].join(' ')
  assert.ok(text.includes('Ada'), text)
  assert.ok(!text.includes('Bea'), text)
})

test('story choices can change the person', () => {
  const l = crowd()
  const broke = cast.brokeFriend(l, activePeople(l))!
  Object.assign(broke, {wealth: 0, known: 0, confirmed: false, bond: 90})
  broke.agenda!.drive = 50
  const story: Story = {
    id: 'gen:test', title: 'A test for {first}', description: '{name} needs a hand.', category: 'Relationships', minAge: 0, about: 'brokeFriend',
    choices: [
      {text: 'Help', outcome: 'You helped {first}.', effects: {}, person: {wealth: 1, clue: true, drive: 10, bond: 5}},
      {text: 'Leave it', outcome: 'You left it.', effects: {stress: -1}},
    ],
  }
  l.generated = story
  l.pending = story.id
  withRandom(0.99, () => decide(l, 0))
  assert.equal(broke.wealth, 1)
  assert.equal(broke.known, 1)
  assert.equal(broke.agenda!.drive, 60)
  assert.equal(broke.bond, 95)
  // The journal line opens with the scene, then the outcome, then the clue they let slip.
  const line = l.entries[0].text
  const outcome = line.indexOf('You helped')
  assert.ok(outcome > 0 && line.startsWith(broke.name + ' needs a hand.'), line)
  assert.ok(line.length > outcome + 'You helped Ada.'.length + 5, line)
})

test('new person types read the sheet', () => {
  const l = createLife('Sam Rivera', 'Female', 'United States', 'Austin')
  l.age = 30
  l.family = l.family.filter(p => !['Sibling', 'Half-sibling', 'Stepsibling'].includes(p.role))
  const people = () => activePeople(l)

  const sibling = add(l, 'Sibling', {bond: 50, wealth: 3})
  const friend = add(l, 'Friend', {bond: 90, wealth: 3})
  assert.equal(cast.newlywed(l, people()), undefined)
  addTimeline(friend, {age: friend.age - 1, emoji: '💍', text: 'Married Lee Park', milestone: true})
  assert.equal(cast.newlywed(l, people()), undefined, 'a wedding last year is not news')
  addTimeline(sibling, {age: sibling.age, emoji: '💍', text: 'Married Kim Lowe', milestone: true})
  assert.equal(cast.newlywed(l, people()), sibling)
  assert.equal(cast.siblingWed(l, people()), sibling)
  addTimeline(friend, {age: friend.age, emoji: '💍', text: 'Married Lee Park', milestone: true})
  assert.equal(cast.newlywed(l, people()), friend, 'the closest newlywed')
  assert.equal(cast.siblingWed(l, people()), sibling, 'only a sibling')

  assert.equal(cast.newParent(l, people()), undefined)
  addTimeline(sibling, {age: sibling.age, emoji: '👶', text: 'Welcomed a baby, Rio Lowe', milestone: true})
  assert.equal(cast.newParent(l, people()), sibling)

  assert.equal(cast.brokeFriend(l, people()), undefined)
  friend.wealth = 1
  assert.equal(cast.brokeFriend(l, people()), friend)
  friend.memories = ['owes:500']
  assert.equal(cast.brokeFriend(l, people()), undefined, 'not while they still owe you')
  friend.memories = []
  add(l, 'Friend', {wealth: 0, bond: 99}, 12)
  assert.equal(cast.brokeFriend(l, people()), friend, 'never a child')

  for (const p of people()) if (p.agenda) p.agenda.drive = 60
  assert.equal(cast.stalledDreamer(l, people()), undefined)
  friend.agenda = {aim: 'fortune', motive: friend.agenda?.motive ?? 'prove-parents', progress: 0, drive: 25, since: 20}
  assert.equal(cast.stalledDreamer(l, people()), friend)
  friend.agenda.drive = 60
  addTimeline(friend, {age: friend.age, emoji: '⌛', text: `Turned ${friend.age} still short of a long-held hope`})
  assert.equal(cast.stalledDreamer(l, people()), friend, 'a deadline that passed this year')

  friend.memories = ['helped']
  assert.equal(cast.helpedOne(l, people()), friend)
  assert.equal(cast.madeIt(l, people()), undefined)
  friend.memories.push('madeIt')
  assert.equal(cast.madeIt(l, people()), friend)
  assert.equal(cast.helpedOne(l, people()), undefined, 'someone who made it has stories of their own')

  friend.memories = ['fought']
  assert.equal(cast.foughtOne(l, people()), friend)
  friend.memories.push('mended')
  assert.equal(cast.foughtOne(l, people()), undefined, 'not once you have made peace')

  const partner = add(l, 'Partner', {bond: 70})
  partner.agenda = {aim: 'fortune', motive: friend.agenda.motive, progress: 0, drive: 60, since: 20}
  assert.equal(cast.restlessPartner(l, people()), undefined)
  partner.agenda.aim = 'live-abroad'
  partner.agenda.place = 'Portugal'
  assert.equal(cast.restlessPartner(l, people()), partner)
  const move = stories.find(s => s.about === 'restlessPartner' && s.description.includes('{place}'))!
  l.pending = move.id
  l.momentPerson = partner.id
  assert.ok(tell(l, move).description.includes('Portugal'))
  l.pending = l.momentPerson = null
  partner.agenda.aim = 'quiet-country'
  delete partner.agenda.place
  assert.equal(cast.restlessPartner(l, people()), partner, 'any place aim')

  sibling.agenda = null
  friend.agenda.aim = 'career-music'
  assert.equal(cast.performer(l, people()), friend)
  friend.agenda.aim = 'fortune'
  assert.equal(cast.performer(l, people()), undefined)
  sibling.agenda = {aim: 'fame', motive: friend.agenda.motive, progress: 0, drive: 60, since: 20}
  assert.equal(cast.performer(l, people()), sibling, 'a sibling on stage too')
  sibling.agenda = null

  assert.equal(cast.swampedCoworker(l, people()), undefined)
  startJob(l, 'Business')
  for (const p of team(l)) p.stats.stress = 20
  assert.equal(cast.swampedCoworker(l, people()), undefined)
  team(l)[0].stats.stress = 65
  assert.equal(cast.swampedCoworker(l, people()), team(l)[0])
})

test('at least twenty new stories about the new person types, each filling every slot', () => {
  assert.ok(peopleStories.length >= 20, `${peopleStories.length} stories`)
  const l = crowd()
  for (const s of peopleStories) {
    assert.ok(newTypes.includes(s.about ?? ''), `${s.id} is about ${s.about}`)
    // {they} is left out: the verb after it would change with the person ("she is", "they are").
    assert.ok(!JSON.stringify(s).includes('{they}'), `${s.id} uses {they}`)
    for (const gender of ['Female', 'Male', 'Nonbinary']) {
      const p = add(l, 'Friend', {gender})
      if (p.agenda) p.agenda.place = 'Chile'
      l.pending = s.id
      l.momentPerson = p.id
      const told = tell(l, s)
      for (const text of [told.title, told.description, ...told.choices.flatMap(c => [c.text, c.outcome])]) {
        assert.ok(!text.includes('{') && !text.includes('}'), `${s.id}: ${text}`)
      }
    }
  }
  l.pending = l.momentPerson = null
})

test('old saves upgrade with an empty queue of moments', () => {
  const l = createLife('Sam Rivera', 'Female', 'United States', 'Austin')
  const {moments: _m, momentPerson: _p, charge: _c, ...old} = l as Life & Record<string, unknown>
  const save = migrate({version: 11, active: l.id, earned: ['birth'], lives: [{...old, trial: false}]}) as Save
  assert.ok(validSave(save))
  assert.deepEqual(save.lives[0].moments, [])
  assert.equal(save.lives[0].momentPerson, null)
  assert.equal(validSave({...save, lives: [{...save.lives[0], moments: [{story: 'x'}]}]}), false)
  assert.equal(validSave({...save, lives: [{...save.lives[0], momentPerson: 4}]}), false)
})
