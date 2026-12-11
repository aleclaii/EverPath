import {findAim, findMotive} from '../data/agendas/index.ts'
import {tones} from '../data/tones.ts'
import {charges} from '../data/charges.ts'
import {countries} from '../data/countries.ts'
import {tracks} from '../data/careers.ts'
import {isNaming} from '../data/naming/index.ts'
import {skillNames, statNames, type Life, type LoveStatus, type PersonStatus, type Save, type Skill, type Stat} from './types.ts'

type Fields = Record<string, unknown>

const isObject = (v: unknown): v is Fields => !!v && typeof v === 'object' && !Array.isArray(v)
const isString = (v: unknown) => typeof v === 'string'
const isNumber = (v: unknown) => typeof v === 'number' && Number.isFinite(v)
const isBoolean = (v: unknown) => typeof v === 'boolean'
const arrayOf = (v: unknown, check: (item: unknown) => boolean) => Array.isArray(v) && v.every(check)
/** True when every listed field of `v` passes `check`. */
const fields = (v: Fields, keys: string[], check: (value: unknown) => boolean) => keys.every(k => check(v[k]))

const isEntry = (e: unknown) => isObject(e) && fields(e, ['id', 'title', 'text', 'category'], isString) && isNumber(e.age)
const personStatuses: string[] = ['child', 'student', 'working', 'looking', 'homemaker', 'retired']
const loveStatuses: string[] = ['single', 'dating', 'married', 'divorced', 'widowed']
const isTimelineEntry = (e: unknown) => isObject(e) && isNumber(e.age) && fields(e, ['emoji', 'text'], isString)
const isAimId = (id: unknown) => isString(id) && !!findAim(id)
const isAgenda = (a: unknown) => isObject(a) && isAimId(a.aim) && isString(a.motive) && !!findMotive(a.motive)
  && fields(a, ['drive', 'progress', 'since'], isNumber) && (a.drive as number) >= 0 && (a.drive as number) <= 100
  && (a.deadline === undefined || isNumber(a.deadline)) && (a.second === undefined || isAimId(a.second)) && (a.place === undefined || isString(a.place))
const isPerson = (p: unknown) => isObject(p) && fields(p, ['id', 'name', 'role', 'trait', 'occupation'], isString) &&
  fields(p, ['age', 'bond', 'known', 'news'], isNumber) && fields(p, ['alive', 'contact'], isBoolean)
  && isObject(p.stats) && fields(p.stats, [...statNames], isStat) && recordOf(p.skills, isStat)
  && fields(p, ['degree', 'studying'], isString) && fields(p, ['confirmed'], isBoolean)
  && (p.career === null || (isObject(p.career) && tracks.some(t => t.name === (p.career as Fields).track) && isNumber((p.career as Fields).level)))
  && personStatuses.includes(p.status as PersonStatus) && Number.isInteger(p.wealth) && (p.wealth as number) >= 0 && (p.wealth as number) <= 5
  && isObject(p.love) && loveStatuses.includes(p.love.status as LoveStatus) && (p.love.partner === undefined || isString(p.love.partner))
  && arrayOf(p.children, isString)
  && arrayOf(p.timeline, isTimelineEntry) && (p.agenda === null || isAgenda(p.agenda)) && arrayOf(p.interests, isAimId)
  && (p.memories === undefined || arrayOf(p.memories, isString)) && (p.died === undefined || isNumber(p.died))
  && (p.naming === undefined || isNaming(p.naming)) && (p.familyName === undefined || isString(p.familyName))
const optional = (check: (v: unknown) => boolean) => (v: unknown) => v === undefined || check(v)
const isHomeDetails = (h: unknown) => isObject(h) && fields(h, ['address', 'type'], isString) && fields(h, ['beds', 'baths', 'sqft', 'built'], isNumber)
const isVehicleDetails = (v: unknown) => isObject(v) && fields(v, ['make', 'model'], isString) && fields(v, ['year', 'mileage'], isNumber)
const isHolding = (a: unknown) => isObject(a) && fields(a, ['id', 'kind', 'name'], isString) && fields(a, ['value', 'upkeep'], isNumber)
  && fields(a, ['item', 'country', 'city'], optional(isString)) && fields(a, ['bought', 'paid', 'condition'], optional(isNumber))
  && optional(isHomeDetails)(a.home) && optional(isVehicleDetails)(a.vehicle)
  && optional(m => isObject(m) && fields(m, ['balance', 'payment'], isNumber))(a.mortgage)
  && optional(u => u === 'home' || u === 'rented' || u === 'empty')(a.use)
  && optional(i => isObject(i) && isString(i.text) && isNumber(i.cost))(a.issue)
const isListing = (x: unknown) => isObject(x) && fields(x, ['id', 'item', 'name', 'emoji', 'kind'], isString) && fields(x, ['price', 'upkeep'], isNumber)
  && optional(isNumber)(x.condition) && optional(isHomeDetails)(x.home) && optional(isVehicleDetails)(x.vehicle)
const isMarket = (m: unknown) => isObject(m) && isString(m.city) && isNumber(m.age)
  && isObject(m.stores) && Object.values(m.stores).every(s => isObject(s) && isString(s.name) && arrayOf(s.listings, isListing))
const isLedgerEntry = (e: unknown) => isObject(e) && fields(e, ['age', 'amount'], isNumber) && isString(e.label)
const isObjective = (o: unknown) => isObject(o) && ['team', 'solo', 'early', 'boss', 'stat', 'skill'].includes(o.kind as string) && isString(o.text)
  && fields(o, ['count', 'min', 'max'], v => v === undefined || isNumber(v))
  && (o.kind !== 'stat' || statNames.includes(o.stat as Stat)) && (o.kind !== 'skill' || skillNames.includes(o.skill as Skill))
const isProject = (p: unknown) => isObject(p) && fields(p, ['name', 'emoji'], isString) && arrayOf(p.steps, isString) && arrayOf(p.helpers, isString)
  && fields(p, ['step', 'work', 'perStep', 'points', 'yearsLeft'], isNumber) && (p.bonus === null || isObjective(p.bonus))
const isJob = (j: unknown) => isObject(j) && tracks.some(t => t.name === j.track) && isString(j.company) && isBoolean(j.warned)
  && fields(j, ['level', 'years', 'points', 'misses', 'finished', 'reviewed'], isNumber) && isProject(j.project)
const isBusiness = (b: unknown) => isObject(b) && isString(b.name) && fields(b, ['staff', 'price', 'capital'], isNumber)
const isStat = (v: unknown) => isNumber(v) && (v as number) >= 0 && (v as number) <= 100
const isClub = (c: unknown) => isObject(c) && isString(c.id) && isNumber(c.since) && isBoolean(c.captain)
const isPet = (p: unknown) => isObject(p) && fields(p, ['id', 'name', 'species'], isString) && fields(p, ['age', 'bond'], isNumber) && isBoolean(p.alive)
const isWorldEvent = (e: unknown) => isObject(e) && isString(e.id) && isString(e.kind) && arrayOf(e.countries, isString)
  && (e.region === undefined || isNaming(e.region)) && fields(e, ['started', 'ends'], isNumber)
const isMoment = (m: unknown) => isObject(m) && fields(m, ['story', 'person'], isString)
const isCandidate = (c: unknown) => isObject(c) && ['date', 'hookup', 'friend', 'adopt'].includes(c.kind as string) && isPerson(c.person)
  && (c.via === undefined || c.via === 'flirt' || c.via === 'seduce') && (c.others === undefined || (Array.isArray(c.others) && c.others.every(isPerson)))
const isStory = (s: unknown) => isObject(s) && isString(s.id) && isString(s.title) && Array.isArray(s.choices) && s.choices.length > 0
const recordOf = (v: unknown, check: (value: unknown) => boolean) => isObject(v) && Object.values(v).every(check)

function isLife(v: unknown): v is Life {
  return isObject(v)
    && fields(v, ['id', 'name', 'gender', 'city', 'birthCountry', 'birthday', 'ending', 'trait', 'wealth', 'degree', 'major', 'enrolled', 'illness'], isString)
    && fields(v, ['age', 'birthYear', 'generation', 'money', 'debt', 'retirement', 'pension', 'lastIncome', 'lastExpense', 'yearsLeft', 'grade', 'fame', 'record', 'sentence', 'popularity', 'detentions', 'allowance', 'drivingLessons'], isNumber)
    && fields(v, ['alive', 'retired', 'scholarship', 'dropped', 'inherited', 'parentsTogether'], isBoolean)
    && (v.charge === null || (isString(v.charge) && Object.hasOwn(charges, v.charge as string)))
    && fields(v, ['careers', 'followups', 'seen', 'achievements', 'newAchievements', 'firsts', 'thisYear'], value => arrayOf(value, isString))
    && isString(v.college) && recordOf(v.subjects, isStat) && recordOf(v.skills, isStat)
    && arrayOf(v.clubs, isClub) && arrayOf(v.pets, isPet)
    && (v.partTime === null || (isObject(v.partTime) && isString(v.partTime.id)))
    && isString(v.country) && Object.hasOwn(countries, v.country as string)
    && isObject(v.stats) && fields(v.stats, [...statNames], isStat)
    && (v.pending === null || isString(v.pending))
    && (v.job === null || isJob(v.job))
    && (v.business === null || isBusiness(v.business))
    && arrayOf(v.entries, isEntry)
    && arrayOf(v.family, isPerson)
    && arrayOf(v.assets, isHolding) && isMarket(v.market)
    && arrayOf(v.licenses, isString)
    && arrayOf(v.ledger, isLedgerEntry)
    && (tones as readonly unknown[]).includes(v.tone) && isNumber(v.tension)
    && isObject(v.economy) && isNumber(v.economy.downturn)
    && isNaming(v.naming) && isString(v.familyName)
    && isObject(v.world) && arrayOf(v.world.events, isWorldEvent)
    && (v.generated === null || isStory(v.generated))
    && arrayOf(v.moments, isMoment) && (v.momentPerson === null || isString(v.momentPerson))
    && (v.candidate === null || isCandidate(v.candidate))
}

/** Check data loaded from storage before it replaces the game state. */
export function validSave(value: unknown): value is Save {
  if (!isObject(value) || value.version !== 13 || !arrayOf(value.earned, isString)) return false
  const lives = value.lives
  if (!Array.isArray(lives) || !lives.length || !lives.every(isLife)) return false
  const ids = lives.map(l => l.id)
  return ids.includes(value.active as string) && new Set(ids).size === ids.length
}
