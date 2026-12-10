// Squabbles and fights. A squabble is picking a fight on purpose: an argument that may turn
// physical. A physical fight rolls damage, which can end in a death at the very top, an arrest and
// a charge (charges.ts) or, for a child, detention.
import {charges, type ChargeId} from '../data/charges.ts'
import {remember} from './cast.ts'
import {bringCharge} from './charges.ts'
import {release} from './director.ts'
import {applyEffects, log} from './effects.ts'
import {givenOf} from './naming.ts'
import {partnerRoles} from './people.ts'
import {closeRoles, passAway} from './peopleYear.ts'
import {isAdult} from './queries.ts'
import {chance, clamp, roll} from './random.ts'
import {shiftGrades} from './school.ts'
import {addTimeline, pronouns} from './sheet.ts'
import type {Life, Person} from './types.ts'

/** A squabble never turns physical before this age. */
export const physicalFrom = 8
/** No arrests before this age: a child gets detention instead. */
export const arrestFrom = 14
/** No one younger can cause a death. */
export const lethalFrom = 16
/** An adult's squabble with anyone younger stays an argument. */
export const childTarget = 14
/** The most damage when two children scuffle, or when a player under `fullStrengthFrom` fights anyone. */
export const scuffleCap = 40
/** A younger player deals only school-yard damage, even to an adult. */
export const fullStrengthFrom = 14
/** Damage from here up can be fatal. */
export const lethalBand = 95
/** The chance that a fight in the lethal band ends in a death. */
export const deathChance = 0.3
/** The arrest chance at full damage; it scales with the damage. */
export const arrestAtFull = 0.2
/** The arrest chance after a death, which is always investigated. */
export const arrestAfterDeath = 0.7
/** Damage counts 1.5× on anyone older. */
export const frailAge = 75
/** The chance a partner or spouse leaves after a fight. */
export const partnerLeaves = 0.6

export interface FightResult {text: string; physical: boolean; damage: number; died: boolean; arrested: boolean}

/** The last physical fight's damage, waiting for its result card. */
let lastDamage: number | null = null

/** The last fight's damage for its result card, or null when the last squabble stayed an argument. Cleared on read. */
export function takeDamage() {
  const damage = lastDamage
  lastDamage = null
  return damage
}

/**
 * The chance a squabble turns physical: the player's stress, an Impulsive trait and karma below
 * decent (the word band's edge) raise it, and so does the other person's temper (an Impulsive trait,
 * stress). It stays under 0.5, so most squabbles stay arguments. It is 0 when the player is under 8,
 * the other person is under 8 (no one fights a small child), or the player is an adult and the other
 * person is under 14.
 */
export function physicalChance(l: Life, p: Person) {
  if (l.age < physicalFrom || p.age < physicalFrom || (isAdult(l) && p.age < childTarget)) return 0
  const temper = (p.trait === 'Impulsive' ? 0.04 : 0) + p.stats.stress * 0.0005
  return 0.04 + l.stats.stress * 0.002 + (l.trait === 'Impulsive' ? 0.1 : 0) + Math.max(0, 45 - l.stats.karma) * 0.0013 + temper
}

/** The chance a fight ends in an arrest: in proportion to the damage, doubled with a partner or spouse, and high after a death. */
export function arrestChance(p: Person, damage: number, died: boolean) {
  if (died) return arrestAfterDeath
  return arrestAtFull * damage / 100 * (partnerRoles.includes(p.role) ? 2 : 1)
}

/** A fight's raw damage, 0 to 100: luck, plus the player's athletics and health against the other person's health. */
function rollDamage(l: Life, p: Person) {
  const edge = ((l.skills.athletics ?? 0) - 25) * 0.2 + (l.stats.health - p.stats.health) * 0.15
  return clamp(roll(0, 100) + edge)
}

/** How badly someone came out of a fight that wasn't a children's scuffle. */
function hurtLine(p: Person, damage: number) {
  const first = givenOf(p)
  if (damage < 20) return 'It was over quickly, and no one was badly hurt.'
  if (damage < 50) return `${first} came away bruised.`
  if (damage < 80) return `${first} was hurt and needed to see a doctor.`
  return `${first} was badly hurt, and ${pronouns(p).they} spent time in hospital.`
}

/** Pick a fight with someone. It starts as an argument that eases the player's stress, and may turn physical. */
export function squabble(l: Life, p: Person): FightResult {
  lastDamage = null
  const odds = physicalChance(l, p)
  applyEffects(l, {stress: -8})
  if (chance(odds)) return fight(l, p)
  return {
    text: `You picked a fight with ${givenOf(p)}. Harsh words flew on both sides, and it went no further. You feel lighter, but ${pronouns(p).they} took it hard. Your bond is now ${p.bond}%.`,
    physical: false, damage: 0, died: false, arrested: false,
  }
}

/**
 * A physical fight. `raw` is the damage roll before the rules shape it (tests pass it to fix the
 * roll): it counts 1.5× on someone over 75, and a scuffle (two children, or a player under 14 against
 * anyone) is scaled down to at most `scuffleCap`. The person loses half the damage in health, the
 * player takes some back, and the fight is remembered.
 */
export function fight(l: Life, p: Person, raw = rollDamage(l, p)): FightResult {
  const first = givenOf(p)
  const pro = pronouns(p)
  const scuffle = l.age < fullStrengthFrom || (l.age < 18 && p.age < 18)
  let damage = p.age > frailAge ? Math.min(100, Math.round(raw * 1.5)) : raw
  if (scuffle) damage = Math.round(damage * scuffleCap / 100)
  lastDamage = damage
  const partner = partnerRoles.includes(p.role)

  // The player takes some back: more in an even fight (the less damage they dealt) and against
  // someone fit, from 1 to 15 health; a children's scuffle costs half that.
  const back = Math.round((100 - raw) / 100 * 12 * p.stats.health / 100) + roll(1, 3)
  applyEffects(l, {health: -Math.round(back * (scuffle ? 0.5 : 1)), karma: -3})
  remember(p, 'fought')
  p.bond = clamp(p.bond - 10 - Math.round(damage / 5))
  // Someone who survives keeps a little health; only the lethal band below kills.
  p.stats.health = Math.max(1, p.stats.health - Math.round(damage / 2))

  const died = damage >= lethalBand && l.age >= lethalFrom && chance(deathChance)
  const caught = chance(arrestChance(p, damage, died))
  const arrested = caught && l.age >= arrestFrom
  const crime: ChargeId = died ? 'manslaughter' : damage >= 70 ? 'aggravated' : 'assault'
  const leaves = partner && !died && chance(partnerLeaves)
  const married = p.role === 'Spouse'
  const relatives = damage >= 50 ? l.family.filter(f => f !== p && f.alive && closeRoles.includes(f.role)) : []

  const lines = died ? [`The fight with ${first} went too far. ${first} was rushed to hospital and did not survive.`]
    : scuffle ? [`You and ${first} got into a scuffle.`, damage < 15 ? 'It was over quickly, with only a few scrapes.' : `${first} went home with a bruise or two.`]
    : [`Your squabble with ${first} turned into a fight.`, hurtLine(p, damage)]
  if (died) {
    passAway(l, p, 'Died after a fight with you')
    log(l, 'Family', 'Remembering ' + p.name, `${p.name} died at age ${p.age}, after a fight with you.`)
    release(l)
    applyEffects(l, {happiness: -10, stress: 20, karma: -10})
  }
  if (leaves) {
    p.role = 'Former partner'
    p.love = {status: married ? 'divorced' : 'single'}
    addTimeline(p, {age: p.age, emoji: '💔', text: married ? 'Divorced you after a fight' : 'Left you after a fight', milestone: true})
    lines.push(married ? `${first} packed ${pro.their} things and ended the marriage.` : `${first} ended the relationship.`)
  }
  for (const f of relatives) f.bond = clamp(f.bond - 5)
  if (relatives.length) lines.push('Word got around the family.')
  if (arrested) {
    bringCharge(l, crime)
    applyEffects(l, {stress: 10})
    lines.push(`The police arrested you for ${charges[crime].name.toLowerCase()}. Your hearing is ready in Activities.`)
  } else if (caught) {
    l.detentions++
    shiftGrades(l, -5)
    lines.push('A teacher heard about it, and you got detention.')
  } else if (died) lines.push('The police looked into it, but brought no charges.')
  if (!died) lines.push(`Your bond is now ${p.bond}%.`)
  return {text: lines.join(' '), physical: true, damage, died, arrested}
}
