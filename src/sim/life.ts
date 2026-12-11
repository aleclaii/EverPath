import type {Tone} from '../data/tones.ts'
import {tracks} from '../data/careers.ts'
import {countries, detailedCountries} from '../data/countries.ts'
import {genders, months, traits} from '../data/people.ts'
import {findClub} from '../data/clubs.ts'
import {aimOf, fillPerson} from './agenda.ts'
import {discover} from './achievements.ts'
import {log, transfer} from './effects.ts'
import {allowanceByWealth, catchUp} from './growingUp.ts'
import {findNaming} from '../data/naming/index.ts'
import {childName, fatherFor, fullName, namingOf, splitName} from './naming.ts'
import {asParent, kin, livingChildren, newcomer, person} from './people.ts'
import {settleHousehold} from './peopleYear.ts'
import {formatMoney, jobTitle, netWorth} from './queries.ts'
import {chance, clamp, pick, roll, uid} from './random.ts'
import {joinClub} from './school.ts'
import {addTimeline, ancestorOf} from './sheet.ts'
import {keepBossAhead, newProject, startJob} from './work.ts'
import {drawMarket} from './market.ts'
import type {Life, Person, Role, Save} from './types.ts'

const startingMoney: Record<string, number> = {Modest: 20, Comfortable: 75, Affluent: 250}

/** A newborn with a generated family. Omitted details are randomized. */
export function createLife(
  name?: string,
  gender = pick(genders),
  country = pick(detailedCountries),
  city = pick(countries[country].cities),
  tone: Tone = 'Standard',
): Life {
  // Family is named by the birth country's region. A typed name is split by the region's order,
  // and where the rule passes a family name on, the father (and for a double name, the mother) carries it.
  const naming = namingOf(country)
  const rule = findNaming(naming).surnames
  const typed = name?.trim() ? splitName(naming, name) : null
  const passesOn = typed?.familyName && ['inherited', 'gendered', 'double'].includes(rule)
  const wealth = pick(['Modest', 'Comfortable', 'Affluent'])
  const family: Person[] = []
  let player = typed ?? {name: '', familyName: ''}
  const relative = (role: Role, age: number, opts: Parameters<typeof person>[3] = {}) => {
    const p = person(role, age, naming, {...opts, taken: [player.name, ...family.map(p => p.name)]})
    family.push(p)
    return p
  }
  const typedWords = typed?.name.split(' ') ?? []
  const mothersName = rule === 'double' && typedWords.length >= 3 ? typedWords[typedWords.length - 1] : undefined
  const mother = relative('Mother', roll(22, 38), mothersName ? {line: {name: mothersName, familyName: mothersName}} : {})
  const father = relative('Father', roll(23, 42), passesOn ? {line: {name: typed!.name, familyName: typed!.familyName}} : {})
  // A typed patronym names the father: "Jónsdóttir" means he is Jón.
  const fathersGiven = rule === 'patronymic' && typed?.familyName ? fatherFor(naming, gender, typed.familyName) : undefined
  if (fathersGiven) father.name = fullName(naming, fathersGiven, father.familyName ?? '', 'Male')
  if (!typed) player = childName(naming, gender, [father, mother])
  relative('Grandparent', mother.age + roll(22, 35), {line: father})
  relative('Aunt', mother.age + roll(-4, 8), {line: father})
  if (chance(0.55)) relative('Sibling', roll(1, 9), {parents: [father, mother]})

  const l: Life = {
    id: uid(), name: player.name, gender, country, city, birthCountry: country,
    naming, familyName: player.familyName, world: {events: []}, generated: null, moments: [], momentPerson: null, candidate: null,
    birthday: pick(months) + ' ' + roll(1, 28),
    birthYear: 2026, age: 0, generation: 1, alive: true, ending: '', inherited: false,
    trait: pick(traits), wealth,
    stats: {
      happiness: roll(55, 95), health: roll(65, 99), smarts: roll(42, 85), looks: roll(45, 90),
      discipline: roll(35, 75), karma: roll(40, 85), stress: roll(1, 12),
    },
    money: startingMoney[wealth], debt: 0, retirement: 0, pension: 0, lastIncome: 0, lastExpense: 0,
    assets: [], market: {city, age: 0, stores: {}}, business: null, ledger: [],
    family,
    job: null, careers: [], retired: false,
    degree: '', major: '', enrolled: '', yearsLeft: 0, grade: 60, scholarship: false, dropped: false,
    subjects: {}, clubs: [], popularity: 50, detentions: 0, college: '',
    skills: {}, firsts: [], pets: [], partTime: null, allowance: allowanceByWealth[wealth] ?? 80,
    licenses: [], drivingLessons: 0, parentsTogether: true, thisYear: [], newAchievements: [],
    illness: '', fame: 0, record: 0, sentence: 0, charge: null,
    entries: [], pending: null, followups: [], seen: [], achievements: ['birth'],
    tone, tension: 30, economy: {downturn: 0},
  }
  log(l, 'Milestone', 'A new beginning', `You were born in ${city}. ${mother.name} and ${father.name} welcomed you into the world.`)
  settleHousehold(l)
  drawMarket(l)
  return l
}

/** The save a first-time player opens: Alex Morgan at 16. */
export function starter(): Save {
  const l = createLife('Alex Morgan', 'Nonbinary', 'United States', 'Portland')
  l.birthYear = 2010
  l.age = 16
  l.family.forEach(p => (p.age += 16))
  l.family.push(newcomer(l, 'Friend', 16))
  l.stats = {happiness: 84, health: 92, smarts: 76, looks: 68, discipline: 64, karma: 80, stress: 18}
  l.money = 340
  l.trait = 'Curious'
  l.grade = 78
  l.popularity = 62
  l.skills = {art: 34, writing: 22, athletics: 18}
  catchUp(l)
  joinClub(l, findClub('photography')!)
  l.clubs[0].since = 14
  const friend = l.family.find(p => p.role === 'Friend')!
  Object.assign(friend, {bond: 84, groups: ['class', 'club:photography']})
  const history = [
    [6, 'Education', 'The first school bell', 'You started elementary school with a new backpack and a head full of questions.'],
    [12, 'Relationships', 'A familiar face', 'A classmate saved you a seat at lunch. One shared table became a lasting friendship.'],
    [14, 'Education', 'A fresh start', 'You stepped into high school for the first time and found your way to homeroom.'],
    [14, 'Education', 'Behind the lens', 'You and your best friend joined the photography club. You found out you have an eye for light.'],
    [15, 'Family', 'A weekend to remember', 'Your family took a trip to the coast. You came home with sandy shoes and a pocket full of sea glass.'],
    [16, 'Milestone', 'Sweet sixteen', 'You celebrated your 16th birthday with family, friends, and a homemade cake.'],
  ] as const
  for (const [age, category, title, text] of history) {
    l.age = age
    log(l, category, title, text)
  }
  return {version: 13, active: l.id, lives: [l], earned: ['birth']}
}

/** How each relative's role changes when the story passes to one of the player's children. */
const nextGenerationRoles: Partial<Record<Role, Role>> = {
  Mother: 'Grandparent', Father: 'Grandparent', Parent: 'Grandparent',
  Grandparent: 'Great-grandparent', Child: 'Sibling', Sibling: 'Aunt', Spouse: 'Parent', 'Half-sibling': 'Aunt', Stepparent: 'Grandparent',
}

const wealthMoney = [0, 2_000, 8_000, 25_000, 80_000, 250_000]

/** Marks the previous player left on someone: the heir starts with none, so their people achievements are their own. */
const ownMarks = (memory: string) =>
  ['helped', 'hindered', 'betrayed', 'matched', 'fought', 'clued', 'boosted', 'sabotaged', 'askedToMove', 'hiredByYou'].includes(memory)
  || memory.startsWith('owes:') || memory.startsWith('tuition:')

/** How each way an aim line opens is said to the heir: "Dreams of the stage" becomes "You always dreamed of the stage." */
const wantedLeads: [from: string, to: string][] = [
  ['Wants to ', 'You always wanted to '], ['Wants a ', 'You always wanted a '], ['Plans to ', 'You always planned to '],
  ['Longs for ', 'You always longed for '], ['Dreams of ', 'You always dreamed of '], ['Set on ', 'You were always set on '], ['Is ', 'You were always '],
]

/** What the child always wanted, as the heir would say it: a full sentence about the player. */
export function wantedLine(text: string) {
  const found = wantedLeads.find(([from]) => text.startsWith(from))
  if (found) return `${found[1]}${text.slice(found[0].length)}.`
  return `Deep down, this was what drove you: ${text.charAt(0).toLowerCase()}${text.slice(1)}.`
}

/** The child's own spouse and children join the heir's family, unless the carried-over family already has them. */
function carryOver(l: Life, child: Person) {
  const known = (name: string, role?: Role) => l.family.some(p => p.name === name && (!role || p.role === role))
  const partner = child.love.partner
  if (partner && child.love.status === 'married' && !known(partner)) {
    const spouse = newcomer(l, 'Spouse', Math.max(18, l.age + roll(-4, 4)))
    spouse.name = partner
    spouse.marriedAt = l.age
    spouse.love = {status: 'married', partner: l.name}
    l.family.push(spouse)
  }
  if (partner && child.love.status === 'dating' && !known(partner)) {
    const date = newcomer(l, 'Partner', Math.max(18, l.age + roll(-4, 4)))
    date.name = partner
    date.love = {status: 'dating', partner: l.name}
    addTimeline(date, {age: date.age, emoji: '💞', text: 'Started dating you'})
    l.family.push(date)
  }
  for (const name of child.children) {
    if (known(name, 'Child')) continue
    const kid = kin(l, 'Child', Math.max(0, l.age - roll(20, 32)), [asParent(l)])
    kid.name = name
    l.family.push(kid)
  }
}

/** Start a new life as a living child of a finished life, who inherits an equal share of the estate. */
export function continueLife(parent: Life, childId: string): Life {
  const child = parent.family.find(p => p.id === childId && p.role === 'Child' && p.alive)
  if (parent.alive || parent.inherited || !child) throw Error('Choose a living child from a completed life.')

  const l = createLife(child.name, child.gender, parent.country, parent.city, parent.tone)
  l.economy = {...parent.economy}
  l.world = JSON.parse(JSON.stringify(parent.world))
  l.naming = child.naming ?? parent.naming
  l.familyName = child.familyName ?? parent.familyName
  l.age = child.age
  l.birthYear = parent.birthYear + parent.age - child.age
  l.trait = child.trait
  l.generation = parent.generation + 1
  l.parentLife = parent.id
  l.stats = {...child.stats}
  l.skills = {...child.skills}
  l.degree = child.degree

  const ancestor = ancestorOf(parent)

  l.family = []
  for (const member of parent.family) {
    if (member.id === childId) continue
    const role = member.role === 'Grandchild'
      ? (member.parentId === childId ? 'Child' : 'Niece or nephew')
      : nextGenerationRoles[member.role]
    if (role) l.family.push({...member, role, groups: undefined, confirmed: false, known: 0, memories: member.memories?.filter(m => !ownMarks(m))})
  }
  l.family.push(ancestor)
  l.pets = parent.pets.filter(p => p.alive).map(p => ({...p}))
  carryOver(l, child)
  settleHousehold(l)
  catchUp(l)
  const track = child.career ? tracks.find(t => t.name === child.career!.track) : undefined
  if (child.career && track) {
    startJob(l, track.name)
    l.job!.level = clamp(child.career.level, 0, track.ranks.length - 1)
    keepBossAhead(l)
    l.job!.project = newProject(l.job!)
    l.careers.push(jobTitle(l))
  }

  l.entries = []
  l.money = 0
  l.ledger = []
  transfer(l, Math.max(0, Math.floor(netWorth(parent) / livingChildren(parent).length)), 'Inheritance')
  const savings = wealthMoney[child.wealth] ?? 0
  if (savings) transfer(l, savings, 'Savings')
  const wanted = child.confirmed ? aimOf(child) : undefined
  const dream = wanted ? ` ${wantedLine(fillPerson(wanted.confirmed.replaceAll('{their}', 'your'), child))}` : ''
  log(l, 'Milestone', 'A story continues', `You inherited ${formatMoney(l, l.money)} from ${parent.name} and began the next chapter of your family story.${dream}`)
  parent.inherited = true
  discover(l)
  // createLife drew the stock at age 0 in the wrong year; draw it again for the heir's own age and year.
  drawMarket(l)
  return l
}
