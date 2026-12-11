import assert from 'node:assert/strict'
import test from 'node:test'
import {tracks} from '../src/data/careers.ts'
import {aims, findAim, motives} from '../src/data/agendas/index.ts'
import {careerAims, careerId} from '../src/data/agendas/careers.ts'
import {agendaExtras, agendaLine, drawAgenda, fillPerson, parentTracksOf} from '../src/sim/agenda.ts'
import {createLife, wantedLine} from '../src/sim/life.ts'
import {migrate} from '../src/sim/migrate.ts'
import {kin, newcomer} from '../src/sim/people.ts'
import {giveCareer} from '../src/sim/sheet.ts'
import type {Agenda, Life, Person} from '../src/sim/types.ts'
import {validSave} from '../src/sim/validation.ts'

const fresh = () => createLife('Test Person', 'Female', 'United States', 'Portland')
const withAgenda = (p: Person, aim: string, motive: string, extra: Partial<Agenda> = {}) => {
  p.agenda = {aim, motive, progress: 0, drive: 60, since: p.age, ...extra}
  return p
}

test('there are many aims and motives, and every text slot fills', () => {
  const l = fresh()
  assert.ok(aims.length >= 64, `${aims.length} aims`)
  assert.ok(motives.length >= 25)
  assert.equal(new Set(aims.map(a => a.id)).size, aims.length)
  assert.equal(new Set(motives.map(m => m.id)).size, motives.length)
  for (const t of tracks) assert.ok(aims.some(a => a.steer.tracks?.includes(t.name)), `${t.name} has an aim`)
  const p = newcomer(l, 'Friend', 30)
  for (const aim of aims) {
    for (const motive of motives.slice(0, 5)) {
      withAgenda(p, aim.id, motive.id, {place: 'Japan'})
      const texts = [...aim.clues, aim.confirmed, ...aim.stages, agendaLine(p)].map(t => fillPerson(t, p))
      for (const text of texts) assert.ok(!text.includes('{') && !text.includes('undefined'), `${aim.id}: ${text}`)
    }
  }
  withAgenda(p, aims[0].id, motives[0].id)
  p.gender = 'Female'
  assert.ok(agendaLine(p).startsWith(aims[0].emoji))
})

test('every aim has three clues, three stages and a stage between 0 and 3', () => {
  const l = fresh()
  const p = newcomer(l, 'Friend', 30)
  for (const aim of aims) {
    assert.ok(aim.clues.length >= 3, aim.id)
    assert.equal(aim.stages.length, 3)
    withAgenda(p, aim.id, motives[0].id)
    const stage = aim.stage(p, l)
    assert.ok(Number.isInteger(stage) && stage >= 0 && stage <= 3, `${aim.id}: ${stage}`)
  }
})

test('agendas vary', () => {
  const l = fresh()
  const pairs = new Set<string>()
  const families = new Set<string>()
  let deadlines = 0, seconds = 0
  for (let i = 0; i < 500; i++) {
    const p = newcomer(l, 'Friend', 30)
    const a = drawAgenda(p)
    pairs.add(`${a.aim}/${a.motive}`)
    families.add(findAim(a.aim)!.family)
    if (a.deadline !== undefined) {
      deadlines++
      assert.ok(a.deadline >= 25 && a.deadline <= 45)
    }
    if (a.second) {
      seconds++
      assert.notEqual(findAim(a.second)!.family, findAim(a.aim)!.family)
    }
    assert.ok(a.drive >= 40 && a.drive <= 80)
  }
  assert.ok(pairs.size >= 40, `${pairs.size} pairs`)
  assert.equal(families.size, 9)
  assert.ok(deadlines >= 100 && deadlines <= 225, `${deadlines} deadlines`)
  assert.ok(seconds >= 75 && seconds <= 175, `${seconds} second wishes`)
})

test('family and trait weight the draw', () => {
  const l = fresh()
  const share = (parentTrack: string) => {
    let hits = 0
    for (let i = 0; i < 400; i++) {
      const p = newcomer(l, 'Friend', 16)
      if (drawAgenda(p, [parentTrack]).aim === 'career-healthcare') hits++
    }
    return hits
  }
  const doctors = share('Healthcare'), farmers = share('Farming')
  assert.ok(doctors > farmers * 3, `${doctors} vs ${farmers}`)
  // Through kin(): a child of the player inherits the player's trade.
  l.job = {track: 'Healthcare'} as Life['job']
  let viaKin = 0
  for (let i = 0; i < 200; i++) if (kin(l, 'Child', 16, [{name: l.name, familyName: l.familyName, gender: l.gender, naming: l.naming}]).agenda?.aim === 'career-healthcare') viaKin++
  assert.ok(viaKin > 200 * 0.02, `${viaKin} via kin`)
})

test('aims about real people read real people', () => {
  const l = fresh()
  const mother = withAgenda(newcomer(l, 'Mother', 45), 'champion-child', motives[0].id)
  l.family.push(mother)
  const aim = findAim('champion-child')!
  l.fame = 0
  assert.equal(aim.stage(mother, l), 0)
  l.fame = 60
  assert.ok(aim.stage(mother, l) >= 1)
})

test('under fourteen there is no agenda, only interests', () => {
  const l = fresh()
  const child = newcomer(l, 'Friend', 10)
  assert.equal(child.agenda, null)
  assert.ok(child.interests.length >= 1)
  for (const id of child.interests) assert.ok(findAim(id))
  assert.notEqual(newcomer(l, 'Friend', 14).agenda, null)
})

test('a career gives a steered track its stages', () => {
  const l = fresh()
  const p = withAgenda(newcomer(l, 'Friend', 40), 'career-healthcare', motives[0].id)
  p.career = null
  assert.equal(findAim('career-healthcare')!.stage(p, l), 0)
  giveCareer(p, 'Healthcare', 0)
  assert.equal(findAim('career-healthcare')!.stage(p, l), 1)
  giveCareer(p, 'Healthcare', 2)
  assert.equal(findAim('career-healthcare')!.stage(p, l), 3)
})

test('an upgraded save gives people from fourteen an agenda and younger ones interests', () => {
  const l = fresh()
  const gone = ['agenda', 'interests']
  const old = (age: number) => {
    const p = newcomer(l, 'Friend', age) as unknown as Record<string, unknown>
    for (const key of gone) delete p[key]
    p.health = 80
    return p
  }
  const up = migrate({version: 11, active: l.id, earned: ['birth'], lives: [{...l, family: [old(10), old(30)]}]}) as {lives: Life[]}
  const [young, adult] = up.lives[0].family
  assert.equal(young.agenda, null)
  assert.ok(young.interests.length >= 1)
  assert.ok(adult.agenda && findAim(adult.agenda.aim))
  assert.ok(validSave({version: 13, active: l.id, earned: ['birth'], lives: up.lives}))
})

test('no text puts a changing verb after {they}, and every motive fills for every gender', () => {
  const l = fresh()
  const fine = new Set(['could', 'would', 'will', 'can', 'cannot', 'might', 'should', 'did', 'had', 'ever', 'never', 'once', 'always', 'also', 'still', 'just', 'lost'])
  const raw = [...motives.map(m => m.text), ...aims.flatMap(a => [a.confirmed, ...a.clues, ...a.stages])]
  for (const text of raw) {
    for (const m of text.matchAll(/\{they\} (\w+)/g)) {
      // A past-tense verb that ends in -ed or -t reads the same for she, he and they; so do the allowlisted words.
      assert.ok(fine.has(m[1]) || /ed$/.test(m[1]), `"${text}": {they} ${m[1]}`)
    }
  }
  for (const gender of ['Female', 'Male', 'Nonbinary']) {
    const p = newcomer(l, 'Friend', 30)
    p.gender = gender
    for (const aim of aims) {
      for (const motive of motives) {
        withAgenda(p, aim.id, motive.id, {place: 'Japan'})
        for (const text of [...aim.clues, aim.confirmed, agendaLine(p)].map(t => fillPerson(t, p))) assert.ok(!text.includes('{') && !text.includes('undefined'), text)
      }
    }
  }
})

test('a career clue hints and never names the career', () => {
  for (const aim of aims.filter(a => a.family === 'career')) {
    const track = aim.steer.tracks![0].toLowerCase()
    for (const clue of aim.clues) assert.ok(!clue.toLowerCase().includes(track), `${aim.id}: ${clue}`)
  }
})

test('parents who are people in the life lend their trade', () => {
  const l = fresh()
  const mother = newcomer(l, 'Mother', 45)
  giveCareer(mother, 'Farming', 1)
  l.family.push(mother)
  assert.deepEqual(parentTracksOf(l, [{name: mother.name}]), ['Farming'])
  assert.deepEqual(parentTracksOf(l, [{name: 'Nobody Here'}]), [])
})

test('no career dream reads a job title as a field ("a career in paramedic")', () => {
  for (const t of tracks) {
    const aim = careerAims.find(a => a.id === careerId(t.name))!
    // A track named for the job itself (it has a rank of the same name) needs a line of its own.
    if (t.ranks.some(r => r.toLowerCase() === t.name.toLowerCase())) assert.doesNotMatch(aim.confirmed, /^Set on a career in/, t.name)
  }
})

test('every clue names the person it is about', () => {
  for (const a of aims) a.clues.forEach((c, i) => assert.ok(c.includes('{first}'), `${a.id} clue ${i}: ${c}`))
})

test('the heir hears every dream as a full sentence about themselves', () => {
  const p = newcomer(fresh(), 'Child', 10)
  for (const a of aims) {
    const line = wantedLine(fillPerson(a.confirmed.replaceAll('{their}', 'your'), p))
    assert.match(line, /^You (always|were always) /, line)
    assert.ok(!line.includes('{'), line)
  }
})

test('a confirmed dream shows its deadline and second wish in plain words', () => {
  const p = newcomer(fresh(), 'Friend', 25)
  withAgenda(p, 'fortune', motives[0].id, {deadline: 35, second: 'see-the-world'})
  assert.deepEqual(agendaExtras(p), ['⌛ Hopes to get there before 35', '🧭 Also wants to see the whole world'])
  withAgenda(p, 'fortune', motives[0].id, {second: 'find-love'})
  assert.deepEqual(agendaExtras(p), [`${findAim('find-love')!.emoji} Is also looking for real love`])
  withAgenda(p, 'fortune', motives[0].id)
  assert.deepEqual(agendaExtras(p), [])
})
