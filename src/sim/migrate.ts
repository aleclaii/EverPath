import {countries} from '../data/countries.ts'
import {stores, streets} from '../data/stores.ts'
import {calendarYear, drawMarket} from './market.ts'
import {pick, roll} from './random.ts'
import {fieldPools, projectKits} from '../data/workProjects.ts'
import {parentTracksFor, startAgenda} from './agenda.ts'
import {parentRoles} from './people.ts'
import {settleHousehold} from './peopleYear.ts'
import {allowanceByWealth, catchUp} from './growingUp.ts'
import {findStory} from './stories.ts'
import type {Job, Life, Objective, Person, Role} from './types.ts'
import {findTrack} from './queries.ts'
import {giveCareer, newSheet, occupationOf} from './sheet.ts'
import {formTeam, genericObjectives, newCompany, newProject} from './work.ts'

type Fields = Record<string, unknown>
const isObject = (v: unknown): v is Fields => !!v && typeof v === 'object' && !Array.isArray(v)

/**
 * Bring saves from older versions up to date before validation. Each step upgrades one version;
 * add a step here whenever the Save or Life shape changes.
 */
const steps: Record<number, (save: Fields) => Fields> = {
  // Version 2 added school life, skills, pets, part-time work and family changes.
  1: save => ({
    ...save,
    version: 2,
    lives: Array.isArray(save.lives) ? save.lives.map(upgradeLifeToV2) : save.lives,
  }),
  // Version 3 replaced the three free moments a year with a yearly limit on each action.
  2: save => ({
    ...save,
    version: 3,
    lives: Array.isArray(save.lives) ? save.lives.map(life => {
      if (!isObject(life)) return life
      const {moments: _moments, ...rest} = life
      return {...rest, thisYear: []}
    }) : save.lives,
  }),
  // Version 5 made work project-based: jobs have a company, points, a project and a team.
  4: save => ({
    ...save,
    version: 5,
    lives: Array.isArray(save.lives) ? save.lives.map(upgradeJobToV5) : save.lives,
  }),
  // Version 6 made bonus objectives data: a bonus name ('team', 'early', 'boss') becomes an objective.
  5: save => ({
    ...save,
    version: 6,
    lives: Array.isArray(save.lives) ? save.lives.map(life => {
      if (!isObject(life) || !isObject(life.job) || !isObject(life.job.project)) return life
      const bonus = life.job.project.bonus
      const objective = typeof bonus === 'string' ? genericObjectives[bonus as keyof typeof genericObjectives] ?? null : bonus
      return {...life, job: {...life.job, project: {...life.job.project, bonus: objective}}}
    }) : save.lives,
  }),
  // Version 7 added a life goal, which older lives haven't chosen yet.
  6: save => ({
    ...save,
    version: 7,
    lives: Array.isArray(save.lives) ? save.lives.map(life => isObject(life) ? {...life, goal: null} : life) : save.lives,
  }),
  // Version 8 gave people memories of what happened with the player. Rivals and coworkers who
  // covered for the player are recovered from the journal.
  7: save => ({
    ...save,
    version: 8,
    lives: Array.isArray(save.lives) ? save.lives.map(recallMemories) : save.lives,
  }),
  // Version 9 added the story tone, tension, the economy and yearly reviews. Past projects count as
  // already reviewed, so no one is judged on the years before reviews existed.
  8: save => ({
    ...save,
    version: 9,
    lives: Array.isArray(save.lives) ? save.lives.map(life => {
      if (!isObject(life)) return life
      const job = isObject(life.job) ? {...life.job, reviewed: life.job.finished} : life.job
      return {...life, job, tone: 'Standard', tension: 30, economy: {downturn: 0}}
    }) : save.lives,
  }),
  // Version 10 named people by region and added the world. Existing names stay as they are: each
  // person's family name is their last word. The player and blood relatives take the birth country's
  // region; everyone else the region where the player lives now.
  9: save => ({
    ...save,
    version: 10,
    lives: Array.isArray(save.lives) ? save.lives.map(upgradeLifeToV10) : save.lives,
  }),
  // Version 11 hid the numbers for discipline, karma and stress. A project bonus on one of them
  // moves to the new word band's edge and text.
  10: save => ({
    ...save,
    version: 11,
    lives: Array.isArray(save.lives) ? save.lives.map(life => {
      if (!isObject(life) || !isObject(life.job) || !isObject(life.job.project) || !isObject(life.job.project.bonus)) return life
      const bonus = quietObjective(life.job.project.bonus as unknown as Objective)
      return {...life, job: {...life.job, project: {...life.job.project, bonus}}}
    }) : save.lives,
  }),
  // Version 12 gave every person the player's sheet: stats (with health), skills, schooling, career, wealth and love,
  // turned the court's single kind of case (trial) into charges, and added the queue of people who come to the player
  // and the date or hookup waiting for an answer.
  11: save => ({
    ...save,
    version: 12,
    ...upgradedLives(save),
  }),
  // Version 13 gave every store a stock of listings, and homes and vehicles their details, a condition and a place.
  12: save => ({
    ...save,
    version: 13,
    lives: Array.isArray(save.lives) ? save.lives.map(upgradeLifeToV13) : save.lives,
  }),
  // Version 4 replaced the driving license flag with a list of licenses (car, motorcycle, boat, pilot).
  3: save => ({
    ...save,
    version: 4,
    lives: Array.isArray(save.lives) ? save.lives.map(life => {
      if (!isObject(life)) return life
      const {license, ...rest} = life
      return {...rest, licenses: license ? ['car'] : []}
    }) : save.lives,
  }),
}

/** The v12 lives, and the shared collection with the achievements their old goals became. */
function upgradedLives(save: Record<string, unknown>) {
  const lives = Array.isArray(save.lives) ? save.lives.map(upgradeLifeToV12) : save.lives
  const earned = Array.isArray(save.earned) ? save.earned : []
  const fromLives = Array.isArray(lives) ? lives.flatMap(l => isObject(l) && Array.isArray(l.achievements) ? l.achievements : []) : []
  return {lives, earned: [...new Set([...earned, ...fromLives])]}
}

/** The word-band edge and wording for each hidden stat's objective. */
const quietEdges = {
  stress: {max: 49, words: 'stay steady or calmer'},
  discipline: {min: 66, words: 'stay focused or better'},
  karma: {min: 60, words: 'stay kind or better'},
} as const
const currentObjectives = [...projectKits, ...fieldPools].flatMap(k => k.objectives)

/** An objective on a hidden stat, rewritten as today's matching objective (same stat and name), or with the band's words. */
function quietObjective(o: Objective): Objective {
  const edge = o.kind === 'stat' && o.stat && o.stat in quietEdges ? quietEdges[o.stat as keyof typeof quietEdges] : undefined
  if (!edge) return o
  const name = o.text.split(':')[0]
  const now = currentObjectives.find(c => c.kind === 'stat' && c.stat === o.stat && c.text.split(':')[0] === name)
  if (now) return {...now}
  const {words, ...limit} = edge
  return {kind: 'stat', stat: o.stat, ...limit, text: `${name}: ${words}`}
}

/** Journal entries that show what happened between the player and a named person. */
const memoryEntries: [title: string, memory: string][] = [['A rival at work', 'rival'], ['A friend at work', 'covered']]

function recallMemories(value: unknown) {
  if (!isObject(value) || !Array.isArray(value.family) || !Array.isArray(value.entries)) return value
  const family = value.family.map(p => {
    if (!isObject(p) || typeof p.name !== 'string') return p
    const memories = memoryEntries
      .filter(([title]) => (value.entries as unknown[]).some(e => isObject(e) && e.title === title && typeof e.text === 'string' && e.text.startsWith(p.name as string)))
      .map(([, memory]) => memory)
    return memories.length ? {...p, memories} : p
  })
  return {...value, family}
}

const bloodRoles = ['Mother', 'Father', 'Parent', 'Grandparent', 'Great-grandparent', 'Aunt', 'Uncle', 'Cousin', 'Sibling', 'Half-sibling', 'Niece or nephew', 'Child', 'Grandchild']
const lastWord = (name: unknown) => typeof name === 'string' ? name.trim().split(/\s+/).at(-1) ?? '' : ''
const namingIn = (country: unknown) => countries[country as string]?.naming ?? 'english-speaking'

function upgradeLifeToV10(life: unknown) {
  if (!isObject(life)) return life
  const birth = namingIn(life.birthCountry)
  const here = namingIn(life.country)
  const family = Array.isArray(life.family) ? life.family.map(p => isObject(p)
    // People an earlier upgrade step made (coworkers, catch-up family) already follow the new rules.
    ? {...p, naming: typeof p.naming === 'string' ? p.naming : bloodRoles.includes(p.role as string) ? birth : here, familyName: typeof p.familyName === 'string' ? p.familyName : lastWord(p.name)}
    : p) : life.family
  const pending = typeof life.pending === 'string' && !findStory(life.pending) ? null : life.pending
  return {...life, family, pending, naming: birth, familyName: lastWord(life.name), world: {events: []}, generated: null}
}

const oldOccupationTracks: Record<string, string> = {
  Teacher: 'Education', Baker: 'Pastry', Mechanic: 'Auto repair', Nurse: 'Nursing', Designer: 'Graphic design', Shopkeeper: 'Business',
}

/** Version 12: each relative gets a full sheet built for their age; their health, job and school status carry over. Later versions extend this. */
export function upgradeLifeToV12(life: unknown) {
  if (!isObject(life) || !Array.isArray(life.family)) return life
  const jobTrack = isObject(life.job) && typeof life.job.track === 'string' ? life.job.track : ''
  const jobLevel = isObject(life.job) && typeof life.job.level === 'number' ? life.job.level : 0
  const family = life.family.map(old => {
    if (!isObject(old)) return old
    const {health, ...rest} = old
    const age = typeof old.age === 'number' ? old.age : 30
    const sheet = newSheet(old.role as Role, age, typeof old.gender === 'string' ? old.gender : '')
    const person = {...rest, ...sheet, stats: {...sheet.stats, health: typeof health === 'number' ? health : sheet.stats.health}} as unknown as Person
    const occupation = typeof old.occupation === 'string' ? old.occupation : ''
    const atWork = Array.isArray(old.groups) && old.groups.includes('work') && !!jobTrack
    const track = atWork ? jobTrack : oldOccupationTracks[occupation]
    // What the old occupation said they did wins over the new random sheet.
    Object.assign(person, {studying: '', career: null})
    if (age < 18) person.status = 'child'
    else if (occupation === 'Retired' || age >= 66) person.status = 'retired'
    else if (occupation === 'Exploring careers') person.status = 'looking'
    else if (track) person.status = 'working'
    else if (person.status === 'student') person.status = 'looking'
    if (person.status !== 'working' && person.career) person.career = null
    if (track && person.status === 'working') {
      const level = atWork ? jobLevel + (old.role === 'Boss' ? 1 : 0) : 1
      giveCareer(person, track, atWork && old.role === 'Boss' ? level : Math.min(level, (findTrack(track).ranks.length) - 1))
    }
    if (person.status !== 'working' && age < 18) person.degree = ''
    person.occupation = occupationOf(person)
    return person
  })
  // Agendas come last, once every parent's trade is known.
  for (const person of family) {
    if (!isObject(person) || (person as unknown as Person).agenda || ((person as unknown as Person).interests?.length)) continue
    const p = person as unknown as Person
    startAgenda(p, parentTracksFor({...life, family} as unknown as Life, p))
  }
  // The court used to hear one kind of case: a pending summons becomes a fraud charge, the
  // courier offer's crime, with the same range of years.
  const {trial, goal, ...rest} = life
  // People who come to the player wait in a queue of moments, and a date or hookup waits for an
  // answer; older saves had neither.
  const upgraded = {...rest, family, charge: trial === true ? 'fraud' : null, moments: [], momentPerson: null, candidate: null, newAchievements: []} as unknown as Life
  const entries = Array.isArray(life.entries) ? life.entries : []
  const birthYear = typeof life.birthYear === 'number' ? life.birthYear : 0
  for (const p of upgraded.family) {
    if (!isObject(p)) continue
    // When someone died, from the journal entry that remembered them.
    const memorial = p.alive ? undefined : entries.find(e => isObject(e) && e.title === 'Remembering ' + p.name && typeof e.age === 'number')
    if (memorial) p.died = birthYear + (memorial as {age: number}).age
  }
  // A stepparent married the parent the journal names ("A blended family"), or else the mother; their
  // children are the stepsiblings and the half-siblings they had together.
  const step = upgraded.family.find(p => isObject(p) && p.alive && p.role === 'Stepparent')
  if (step) {
    const wedding = entries.find(e => isObject(e) && e.title === 'A blended family' && typeof e.text === 'string' && e.text.includes(` married ${step.name},`)) as {text: string} | undefined
    const parents = upgraded.family.filter(p => isObject(p) && parentRoles.includes(p.role))
    const spouse = parents.find(p => wedding?.text.startsWith(p.name + ' married ')) ?? parents.find(p => p.role === 'Mother') ?? parents.find(p => p.role === 'Father')
    const wed = spouse?.alive && !life.parentsTogether ? spouse : undefined
    step.love = wed ? {status: 'married', partner: wed.name} : {status: 'widowed'}
    if (wed) wed.love = {status: 'married', partner: step.name}
    for (const p of upgraded.family) {
      if (!isObject(p)) continue
      if (['Stepsibling', 'Half-sibling'].includes(p.role) && !step.children.includes(p.name)) step.children.push(p.name)
      if (wed && p.role === 'Half-sibling' && !wed.children.includes(p.name)) wed.children.push(p.name)
    }
  }
  // The life goal became achievements: every stage the life reached, and the dream for the last.
  const reached = isObject(goal) && typeof goal.id === 'string' && typeof goal.best === 'number' ? Math.min(3, Math.floor(goal.best)) : 0
  if (isObject(goal) && reached > 0 && Array.isArray(upgraded.achievements)) {
    const earned = [1, 2, 3].filter(n => n <= reached).map(n => `goal-${goal.id}-${n}`)
    if (reached === 3) earned.push('dream')
    upgraded.achievements = [...new Set([...upgraded.achievements, ...earned])]
  }
  settleHousehold(upgraded)
  return upgraded
}

function upgradeJobToV5(value: unknown) {
  if (!isObject(value) || !isObject(value.job)) return value
  const {performance, ...old} = value.job
  const life = {...value, family: Array.isArray(value.family) ? [...value.family] : value.family} as unknown as Life
  try {
    const job = {...old, company: newCompany(old.track as string, countries[value.country as string]?.naming), points: Math.max(0, Math.round((performance as number) - 40)), misses: 0, warned: false, finished: 0, reviewed: 0} as Omit<Job, 'project'>
    life.job = {...job, project: newProject(job)}
    formTeam(life)
  } catch {
    // Validation will reject the life if its job is too damaged to upgrade.
  }
  return life
}

function upgradeLifeToV2(value: unknown) {
  if (!isObject(value)) return value
  const {club: _club, milestones: _milestones, ...rest} = value
  const life = {
    subjects: {}, clubs: [], popularity: 50, detentions: 0, college: '',
    skills: {}, firsts: [], pets: [], partTime: null, allowance: allowanceByWealth[rest.wealth as string] ?? 80,
    license: false, drivingLessons: 0, parentsTogether: true, thisYear: [],
    ...rest,
  } as unknown as Life
  try {
    catchUp(life)
  } catch {
    // Validation will reject the life if it is too damaged to set up.
  }
  return life
}

export function migrate(value: unknown): unknown {
  let save = value
  while (isObject(save) && typeof save.version === 'number' && steps[save.version]) save = steps[save.version](save)
  return save
}

/** Version 12 holdings were a name, a value and an upkeep. Match each to its store item by name; give homes an address and
 * condition 70 (the first one lived in) and vehicles a make, year and condition 60. Unmatched names keep their kind. Then draw the stock. */
export function upgradeLifeToV13(value: unknown) {
  if (!isObject(value) || !Array.isArray(value.assets)) return value
  const life = {...value, assets: value.assets.map(a => isObject(a) ? {...a} : a)} as unknown as Life
  try {
    const year = calendarYear(life)
    const taken = new Set<string>()
    let livedIn = false
    for (const a of life.assets) {
      if (!isObject(a) || typeof a.name !== 'string') continue
      for (const s of stores) {
        const item = s.pool?.find(i => i.name === a.name)
        if (item) { a.item = item.id; break }
        const home = s.homes?.find(h => h.name === a.name)
        if (home) {
          let address = ''
          while (!address || taken.has(address)) address = `${roll(1, 999)} ${pick(streets)}`
          taken.add(address)
          Object.assign(a, {
            item: home.id, condition: 70, use: livedIn ? 'empty' : 'home', country: life.country, city: life.city, paid: a.value,
            home: {address, type: home.name, beds: roll(home.beds[0], home.beds[1]), baths: roll(home.baths[0], home.baths[1]), sqft: Math.round(roll(home.sqft[0], home.sqft[1]) / 10) * 10, built: year - roll(home.age[0], home.age[1])},
          })
          livedIn = true
          break
        }
        const make = s.makes?.find(m => m.models.some(x => x.was === a.name || `${m.name} ${x.name}` === a.name))
        if (make) {
          const model = make.models.find(x => x.was === a.name || `${make.name} ${x.name}` === a.name)!
          const age = roll(1, 8)
          Object.assign(a, {
            item: model.id, condition: 60, country: life.country, city: life.city, paid: a.value,
            vehicle: {make: make.name, model: model.name, year: year - age, mileage: age * roll(6000, 14000)},
          })
          break
        }
      }
    }
    drawMarket(life)
  } catch {
    // Validation will reject the life if it is too damaged to upgrade.
  }
  return life
}
