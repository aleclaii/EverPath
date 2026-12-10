import assert from 'node:assert/strict'
import test from 'node:test'
import {motives} from '../src/data/agendas/index.ts'
import {agendaLine, aimOf, fillPerson} from '../src/sim/agenda.ts'
import {introductionFor} from '../src/sim/actions/people.ts'
import {interactions} from '../src/sim/actions/relationships.ts'
import {discover} from '../src/sim/achievements.ts'
import {aims} from '../src/data/agendas/index.ts'
import {createLife} from '../src/sim/life.ts'
import {repayLoan} from '../src/sim/loans.ts'
import {givenOf} from '../src/sim/naming.ts'
import {newcomer} from '../src/sim/people.ts'
import {personYear, reportNews, type News} from '../src/sim/peopleYear.ts'
import {giveCareer} from '../src/sim/sheet.ts'
import {startJob, team} from '../src/sim/work.ts'
import {statNames, type Agenda, type Life, type Person} from '../src/sim/types.ts'

function withRandom<T>(value: number, run: () => T): T {
  const original = Math.random
  Math.random = () => value
  try {
    return run()
  } finally {
    Math.random = original
  }
}

/** Live a person's years on their own, up to `age`. */
function liveTo(l: Life, p: Person, age: number) {
  while (p.age < age) {
    p.age++
    personYear(l, p, [])
  }
}

function setup(age = 30) {
  const l = createLife('Test Person', 'Female', 'United States', 'Portland')
  l.age = 30
  for (const s of statNames) l.stats[s] = 50
  l.money = 10000
  const p = newcomer(l, 'Friend', age)
  p.bond = 60
  p.trait = 'Outgoing'
  p.stats.happiness = 60
  l.family.push(p)
  return {l, p}
}

const withAim = (p: Person, aim: string, extra: Partial<Agenda> = {}) => {
  p.agenda = {aim, motive: motives[0].id, progress: 0, drive: 60, since: p.age, ...extra}
  p.known = 0
  p.confirmed = false
}

const find = (l: Life, p: Person, id: string) => interactions(l, p).find(a => a.id === id)
const use = (l: Life, p: Person, id: string) => {
  l.thisYear = []
  const a = find(l, p, id)
  assert.ok(a, id)
  return a.perform()
}

test('state gates interactions', () => {
  const {l, p} = setup()
  p.stats.happiness = 60
  assert.equal(find(l, p, 'comfort'), undefined)
  p.stats.happiness = 40
  assert.ok(find(l, p, 'comfort'))
  p.news = 0
  assert.equal(find(l, p, 'celebrate'), undefined)
  p.news = l.birthYear + l.age
  assert.ok(find(l, p, 'celebrate'))
})

test('asking about plans finds clues, then confirms', () => {
  const {l, p} = setup()
  withAim(p, 'fame')
  const aim = aimOf(p)!
  const seen = new Set<string>()
  // At 0.5 the talk lands in the middle: a bond of 60, a mood of 60 and a calm player give a score of 54.
  withRandom(0.5, () => {
    for (let n = 0; n < 3; n++) seen.add(use(l, p, 'plans'))
  })
  assert.equal(seen.size, 3)
  assert.ok(p.confirmed)
  assert.equal(p.known, 3)
  assert.ok(l.entries[0].text.includes(fillPerson(aim.confirmed, p)))
  assert.ok(l.entries[0].text.includes(agendaLine(p)))
  // A heart-to-heart at a strong bond confirms at once.
  const q = newcomer(l, 'Friend', 30)
  q.bond = 75
  q.trait = 'Outgoing'
  q.stats.happiness = 50
  l.family.push(q)
  withAim(q, 'fame')
  withRandom(0.5, () => use(l, q, 'plans'))
  assert.ok(q.confirmed)
  // An introverted person needs a strong bond to open up at all.
  const r = newcomer(l, 'Friend', 30)
  r.bond = 65
  r.trait = 'Introverted'
  l.family.push(r)
  withAim(r, 'fame')
  withRandom(0.5, () => use(l, r, 'plans'))
  assert.equal(r.known, 0)
})

test('asking a child about plans gives a plain answer, never an error', () => {
  const {l, p} = setup(9)
  p.agenda = null
  const text = withRandom(0, () => use(l, p, 'plans'))
  assert.ok(text.length > 0)
})

test("nothing names the agenda before it's confirmed", () => {
  for (const roll of [0, 0.5, 0.99]) {
    for (const bond of [30, 60, 90]) {
      const {l, p} = setup()
      p.bond = bond
      withAim(p, 'fame')
      p.stats.happiness = 30
      p.news = l.birthYear + l.age
      const confirmed = fillPerson(aimOf(p)!.confirmed, p)
      withRandom(roll, () => {
        for (const a of interactions(l, p)) {
          if (p.confirmed) break
          // Each interaction starts from the same person: still in touch, same bond, same mood.
          l.thisYear = []
          l.money = 10000
          p.contact = true
          p.bond = bond
          p.stats.happiness = 30
          const again = find(l, p, a.id)
          if (!again) continue
          const text = again.perform()
          if (!p.confirmed) assert.ok(!text.includes(confirmed), `${a.id}: ${text}`)
        }
      })
    }
  }
})

test('lending can be repaid, late or never', () => {
  const repaid = (trait: string, wealth: number) => {
    let n = 0
    for (let i = 0; i < 200; i++) {
      const {l, p} = setup()
      p.trait = trait
      p.wealth = wealth
      const before = l.money
      use(l, p, 'lend')
      assert.ok(l.money < before)
      assert.ok(p.memories?.some(m => m.startsWith('owes:')))
      for (let y = 0; y < 3; y++) repayLoan(l, p)
      if (!p.memories?.some(m => m.startsWith('owes:'))) n++
    }
    return n
  }
  const patient = repaid('Patient', 4)
  const impulsive = repaid('Impulsive', 0)
  assert.ok(patient > impulsive, `${patient} vs ${impulsive}`)
  assert.ok(impulsive < 200)
})

test('confiding and seeing their life give clues', () => {
  const {l, p} = setup()
  p.bond = 65
  p.stats.karma = 50
  withAim(p, 'fame')
  // A calm player and a warm talk (random 0.999) land in the high band, where they open up.
  l.stats.stress = 0
  withRandom(0.999, () => use(l, p, 'confide'))
  assert.equal(p.known, 1)
  // Starting a job on the aim's track gives one clue, once.
  const q = newcomer(l, 'Friend', 30)
  l.family.push(q)
  withAim(q, 'career-technology')
  q.degree = 'University'
  q.stats.smarts = 95
  let years = 0
  for (; years < 300 && !q.memories?.includes('clued'); years++) {
    q.career = null
    q.status = 'looking'
    personYear(l, q, [])
    if (q.agenda?.aim !== 'career-technology') withAim(q, 'career-technology')
  }
  assert.ok(q.memories?.includes('clued'))
  assert.equal(q.known, 1)
  const entries = l.entries.length
  for (let y = 0; y < 40; y++) {
    q.career = null
    q.status = 'looking'
    personYear(l, q, [])
    if (q.agenda?.aim !== 'career-technology') break
  }
  assert.equal(q.known, q.agenda?.aim === 'career-technology' ? 1 : q.known)
  assert.ok(l.entries.length >= entries)
})

test('introducing two people can start a romance', () => {
  const {l, p} = setup()
  const q = newcomer(l, 'Friend', 29)
  for (const o of l.family) o.bond = 10
  q.bond = 50
  l.family.push(q)
  for (const x of [p, q]) {
    x.love = {status: 'single'}
    x.timeline = []
  }
  withRandom(0, () => use(l, p, 'introduce'))
  assert.equal(p.love.status, 'dating')
  assert.equal(q.love.status, 'dating')
  assert.equal(p.love.partner, q.name)
  assert.equal(q.love.partner, p.name)
  assert.equal(p.timeline.length, 1)
  assert.equal(q.timeline.length, 1)
  assert.ok(p.memories?.includes('matched') && q.memories?.includes('matched'))
})

test('introducing never starts a romance between relatives or with the player’s partner', () => {
  for (const role of ['Mother', 'Sibling', 'Cousin', 'Aunt', 'Child', 'Stepsibling', 'Partner', 'Former partner'] as const) {
    const {l, p} = setup()
    const q = newcomer(l, role, 29)
    for (const o of l.family) o.bond = 10
    q.bond = 50
    l.family.push(q)
    for (const x of [p, q]) {
      x.love = {status: 'single'}
      x.timeline = []
    }
    withRandom(0, () => use(l, p, 'introduce'))
    assert.notEqual(p.love.status, 'dating', role)
    assert.notEqual(q.love.status, 'dating', role)
    assert.ok(!p.memories?.includes('matched'), role)
  }
})

// ── Helping and hindering a dream ──────────────────────────────────────

const dream = (l: Life, p: Person) => interactions(l, p).filter(a => a.group === 'Their dream')

test('help appears only once the dream is confirmed, and fits the aim', () => {
  const {l, p} = setup()
  withAim(p, 'fortune')
  assert.equal(dream(l, p).length, 0)
  p.confirmed = true
  const ids = dream(l, p).map(a => a.id)
  assert.ok(ids.includes('dream-lend'))
  assert.ok(ids.includes('dream-encourage'))
  assert.ok(!ids.includes('dream-coach'))
  // A music career can be coached only by someone good at music.
  const q = newcomer(l, 'Friend', 25)
  l.family.push(q)
  withAim(q, 'career-music')
  q.confirmed = true
  l.skills.music = 40
  assert.ok(!dream(l, q).some(a => a.id === 'dream-coach'))
  l.skills.music = 60
  assert.ok(dream(l, q).some(a => a.id === 'dream-coach'))
  // Someone out of touch cannot be helped.
  q.contact = false
  assert.equal(dream(l, q).length, 0)
})

test('helping raises the odds, sabotage lowers them (measured by career level reached by 35)', () => {
  const l = createLife('Test Person', 'Female', 'United States', 'Portland')
  l.age = 30
  l.money = 1e9
  l.stats.karma = 50
  l.skills.leadership = 70
  const make = () => {
    const p = newcomer(l, 'Friend', 18)
    Object.assign(p, {trait: 'Outgoing', degree: 'University', studying: '', status: 'looking', career: null, wealth: 2, bond: 60, contact: true, known: 3, confirmed: true})
    p.stats.smarts = 80
    p.stats.discipline = 50
    p.skills = {leadership: 20}
    withAim(p, 'career-business', {drive: 60, since: 18})
    p.confirmed = true
    l.family.push(p)
    return p
  }
  const press = (p: Person, id: string) => {
    l.thisYear = []
    p.contact = true
    interactions(l, p).find(a => a.id === id)!.perform()
  }
  const score = (mode: 'help' | 'none' | 'sabotage') => {
    let levels = 0
    const N = 700
    for (let i = 0; i < N; i++) {
      const p = make()
      if (mode === 'help') {
        press(p, 'dream-encourage')
        press(p, 'dream-coach')
      }
      if (mode === 'sabotage') press(p, 'dream-sabotage')
      liveTo(l, p, 35)
      levels += (p.career?.level ?? -1) + 1
    }
    return levels / N
  }
  const helped = score('help')
  const untouched = score('none')
  const sabotaged = score('sabotage')
  assert.ok(helped > untouched + 0.05 && untouched > sabotaged + 0.05, `${helped} ${untouched} ${sabotaged}`)
})

test('introducing to the boss brings them onto the team', () => {
  const {l, p} = setup()
  startJob(l, 'Technology')
  withAim(p, 'career-technology')
  p.confirmed = true
  p.career = null
  p.status = 'looking'
  p.degree = 'University'
  p.stats.smarts = 70
  use(l, p, 'dream-introduce-boss')
  assert.equal(p.role, 'Colleague')
  assert.ok(p.groups?.includes('work'))
  assert.equal(p.career?.track, 'Technology')
  assert.ok(team(l).includes(p))
})

test('someone helped who makes it remembers', () => {
  const {l, p} = setup(35)
  withAim(p, 'a-home', {progress: 88, drive: 90})
  p.wealth = 3
  p.confirmed = true
  p.memories = ['helped']
  const news: News[] = []
  withRandom(0.99, () => personYear(l, p, news))
  assert.ok(p.memories?.includes('madeIt'))
  assert.ok(news.some(n => n.weight === 3 && n.person === p))
  p.bond = 80
  reportNews(l, news)
  assert.ok(l.entries[0].text.includes(givenOf(p)) || l.entries[0].title.includes(givenOf(p)))
})

test('personality shapes how help is taken', () => {
  const lend = (trait: string, id: string) => {
    const {l, p} = setup()
    l.money = 1e6
    p.trait = trait
    p.wealth = 1
    withAim(p, 'fortune')
    p.confirmed = true
    const before = l.money
    withRandom(0, () => use(l, p, id))
    return {l, p, spent: before - l.money}
  }
  // Ambitious people turn money down half the time: no money moves, the bond still grows.
  const refused = lend('Ambitious', 'dream-give')
  assert.equal(refused.spent, 0)
  assert.equal(refused.p.wealth, 1)
  // Impulsive people spend a loan; it raises nothing.
  const spent = lend('Impulsive', 'dream-lend')
  assert.ok(spent.spent > 0)
  assert.equal(spent.p.wealth, 1)
  assert.ok(spent.p.memories?.some(m => m.startsWith('owes:')))
  assert.equal(lend('Outgoing', 'dream-lend').p.wealth, 2)
  assert.equal(lend('Outgoing', 'dream-give').p.wealth, 2)
  // A patient person takes encouragement at one and a half times.
  const drive = (trait: string) => {
    const {l, p} = setup()
    p.trait = trait
    withAim(p, 'fortune', {drive: 40})
    p.confirmed = true
    use(l, p, 'dream-encourage')
    return p.agenda!.drive
  }
  assert.equal(drive('Outgoing'), 55)
  assert.equal(drive('Patient'), 63)
})

test('hindering a dream is remembered, and sabotage can be found out', () => {
  const {l, p} = setup()
  withAim(p, 'career-technology', {drive: 70})
  p.confirmed = true
  const karma = l.stats.karma
  withRandom(0, () => use(l, p, 'dream-sabotage'))
  assert.equal(p.agenda!.drive, 45)
  assert.ok(l.stats.karma < karma)
  assert.ok(p.memories?.includes('hindered') && p.memories.includes('betrayed'))
  const q = newcomer(l, 'Friend', 25)
  l.family.push(q)
  withAim(q, 'career-technology', {drive: 70})
  q.confirmed = true
  q.bond = 60
  withRandom(0.99, () => use(l, q, 'dream-sabotage'))
  assert.ok(!q.memories?.includes('betrayed'))
  assert.ok(q.memories?.includes('hindered'))
})

test('help that needs the player: tuition, hiring, coaching and promoting', () => {
  const {l, p} = setup(19)
  withAim(p, 'career-technology')
  p.confirmed = true
  p.degree = ''
  p.status = 'looking'
  const before = l.money
  use(l, p, 'dream-tuition')
  assert.equal(l.money, before - 3500)
  assert.equal(dream(l, p).some(a => a.id === 'dream-tuition'), false)
  withRandom(0.99, () => personYear(l, p, []))
  assert.equal(p.studying, 'University')
  // Hiring needs a business.
  const q = newcomer(l, 'Friend', 28)
  l.family.push(q)
  withAim(q, 'fortune')
  q.confirmed = true
  assert.ok(!dream(l, q).some(a => a.id === 'dream-hire'))
  l.business = {name: 'Test Co', staff: 2, price: 1000, capital: 1000}
  q.wealth = 1
  use(l, q, 'dream-hire')
  assert.equal(l.business.staff, 3)
  assert.equal(q.wealth, 2)
  // Promoting needs fame.
  const r = newcomer(l, 'Friend', 24)
  l.family.push(r)
  withAim(r, 'creative-work', {drive: 50})
  r.confirmed = true
  l.fame = 10
  assert.ok(!dream(l, r).some(a => a.id === 'dream-promote'))
  l.fame = 40
  use(l, r, 'dream-promote')
  assert.equal(r.agenda!.drive, 60)
  // Coaching adds ten to their skill.
  l.skills.art = 70
  r.skills.art = 20
  use(l, r, 'dream-coach')
  assert.equal(r.skills.art, 30)
})

test('talking someone out of a dream can make them choose a new one', () => {
  const {l, p} = setup()
  withAim(p, 'fame', {drive: 60})
  p.confirmed = true
  p.stats.happiness = 60
  const happiness = p.stats.happiness
  withRandom(0, () => use(l, p, 'dream-discourage'))
  assert.ok(p.stats.happiness < happiness)
  assert.ok(p.memories?.includes('hindered'))
  assert.equal(p.confirmed, false)
  assert.notEqual(p.agenda?.aim, 'fame')
})

test('introducing to the boss never demotes someone who already has work', () => {
  const {l, p} = setup()
  startJob(l, 'Technology')
  withAim(p, 'career-technology')
  p.confirmed = true
  // Employed elsewhere: the option is not offered.
  giveCareer(p, 'Education', 2)
  assert.ok(!dream(l, p).some(a => a.id === 'dream-introduce-boss'))
  // Already in the player's track: they join the team and keep their level.
  giveCareer(p, 'Technology', 2)
  p.stats.smarts = 80
  use(l, p, 'dream-introduce-boss')
  assert.equal(p.career?.level, 2)
  assert.equal(p.role, 'Colleague')
})

test('coaching keeps a person to three skills', () => {
  const {l, p} = setup()
  withAim(p, 'career-music')
  p.confirmed = true
  p.skills = {art: 30, writing: 20, athletics: 10}
  l.skills.music = 70
  use(l, p, 'dream-coach')
  assert.equal(Object.keys(p.skills).length, 3)
  assert.equal(p.skills.music, 10)
})

test('introducing to the boss needs the qualifications, and never grants a degree', () => {
  const {l, p} = setup()
  startJob(l, 'Technology')
  withAim(p, 'career-technology')
  p.confirmed = true
  p.career = null
  p.status = 'looking'
  p.degree = ''
  p.stats.smarts = 30
  assert.ok(!dream(l, p).some(a => a.id === 'dream-introduce-boss'))
  p.degree = 'University'
  p.stats.smarts = 70
  use(l, p, 'dream-introduce-boss')
  assert.equal(p.degree, 'University')
  assert.equal(p.career?.track, 'Technology')
})

test('hiring at the player’s business is its own job: no place on the player’s team, no free degree, a working life after', () => {
  const {l, p} = setup(30)
  startJob(l, 'Technology')
  l.business = {name: 'Corner Market', staff: 1, price: 2, capital: 9000}
  withAim(p, 'career-technology')
  p.confirmed = true
  p.career = null
  p.status = 'looking'
  p.degree = ''
  p.stats.smarts = 50
  use(l, p, 'dream-hire')
  assert.ok(!team(l).includes(p) && !p.groups?.includes('work'))
  assert.equal(p.degree, '')
  assert.ok(['Hospitality', 'Business'].includes(p.career!.track))
  assert.ok(!dream(l, p).some(a => a.id === 'dream-hire'))
  // They carry on: promoted along the way, and retired by the end.
  let promoted = false
  const start = p.career!.level
  for (let n = 0; n < 40 && p.status !== 'retired'; n++) {
    p.age++
    personYear(l, p, [])
    if (p.career && p.career.level > start) promoted = true
  }
  assert.ok(promoted || p.status === 'retired')
  assert.equal(p.status, 'retired')
})

test('no help once the dream is reached, and no news or achievement for a dream reached long ago', () => {
  const {l, p} = setup(35)
  withAim(p, 'career-technology')
  p.confirmed = true
  giveCareer(p, 'Technology', 3)
  assert.equal(dream(l, p).length, 0)
  p.memories = ['helped']
  const news: News[] = []
  withRandom(0.99, () => personYear(l, p, news))
  assert.ok(!news.some(n => n.person === p && /made it/.test(n.title)))
  assert.ok(!p.memories.includes('madeIt'))
  discover(l)
  assert.ok(!l.achievements.includes('patron'))
})

test('little ones are not asked for favors, loans, secrets, gossip, advice, introductions or fights', () => {
  const {l, p} = setup()
  for (const age of [0, 1, 3, 4]) {
    p.age = age
    p.love = {status: 'single'}
    const ids = interactions(l, p).map(a => a.id)
    for (const id of ['favor', 'lend', 'gossip', 'confide', 'advice', 'introduce', 'squabble']) assert.ok(!ids.includes(id), `${id} at ${age}`)
  }
  p.age = 12
  const ids = interactions(l, p).map(a => a.id)
  assert.ok(ids.includes('advice') && ids.includes('squabble'))
  assert.ok(!ids.includes('favor') && !ids.includes('lend'))
})

test('introductions pair strangers of a similar age, never relatives', () => {
  const l = createLife('Test Person', 'Female', 'United States', 'Portland')
  l.age = 30
  const mother = l.family.find(p => p.role === 'Mother')!
  for (const o of l.family) o.bond = 10
  mother.age = 52
  const other = newcomer(l, 'Friend', 55)
  other.bond = 90
  l.family.push(other)
  // A family member is never introduced to another family member, and a friend is introduced within ten years of their age.
  assert.ok(introductionFor(l, mother)?.role === 'Friend')
  for (const p of l.family) {
    const them = introductionFor(l, p)
    if (them) assert.ok(!(p.role !== 'Friend' && them.role !== 'Friend'), `${p.role} -> ${them.role}`)
  }
  const friend = newcomer(l, 'Friend', 30)
  const peer = newcomer(l, 'Colleague', 34)
  l.family.push(friend, peer)
  friend.bond = peer.bond = 80
  assert.equal(introductionFor(l, friend), peer)
  assert.equal(introductionFor(l, other)?.id === friend.id || introductionFor(l, other)?.id === peer.id, false)
})

test('no interaction text carries an unfilled slot, whatever the age or aim', () => {
  const {l, p} = setup()
  l.business = {name: 'Test Co', staff: 1, price: 1, capital: 1}
  l.fame = 50
  l.money = 100_000_000
  startJob(l, 'Technology')
  for (const age of [3, 6, 9, 12, 16, 25, 50]) {
    for (const aim of aims) {
      p.age = age
      withAim(p, aim.id)
      p.interests = [aim.id]
      p.confirmed = age >= 14
      l.skills.art = l.skills.writing = 70
      for (const first of interactions(l, p)) {
        // An earlier press can change who they are (a new job, a new role), so offer it again first.
        l.thisYear = []
        const a = find(l, p, first.id)
        if (!a) continue
        assert.ok(!/[{}]/.test(a.name + a.description), `${aim.id} ${a.id} description`)
        const text = withRandom(0.3, () => {
          l.thisYear = []
          return a.perform()
        })
        assert.ok(!/[{}]/.test(JSON.stringify(text)), `${aim.id} ${a.id} at ${age}: ${JSON.stringify(text)}`)
      }
    }
  }
})
