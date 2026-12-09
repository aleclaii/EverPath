// Names by naming region: the rules for name order and passing family names to children.
// The data lives in src/data/naming/; each person carries the id of the region that names them.
import {countries} from '../data/countries.ts'
import {findNaming, namingRegions} from '../data/naming/index.ts'
import type {FlavorPack, NamingRegion} from '../data/naming/types.ts'
import {chance, pick} from './random.ts'
import type {Life} from './types.ts'

export interface Naming {
  /** The full display name, in the region's order. */
  name: string
  /** The part the region's rule passes on ('' when there is none). The male form for 'gendered'. */
  familyName: string
}

/** Someone a name is built from: a parent, or a relative on the same side. */
export type Parent = {name: string; familyName?: string; gender?: string; naming?: string}

const words = (name: string) => name.trim().split(/\s+/).filter(Boolean)

function givenName(r: NamingRegion, gender: string) {
  return pick(gender === 'Female' ? r.female : gender === 'Male' ? r.male : [...r.female, ...r.male])
}

/** The first name of a person, read by their own region's order. */
export function givenOf(p: Parent): string {
  const parts = words(p.name)
  if (parts.length < 2) return parts[0] ?? ''
  // A stored family name at one end marks the other end as the given name. This reads names
  // from before version 10, which are given name first everywhere, in family-first regions too.
  const first = parts[0], last = parts[parts.length - 1]
  if (p.familyName && last === p.familyName && first !== p.familyName) return first
  if (p.familyName && first === p.familyName && last !== p.familyName) return last
  const order = p.naming ? findNaming(p.naming).order : 'given-first'
  return order === 'family-first' ? parts[parts.length - 1] : parts[0]
}

/** A parent's family name: the stored one, else read from their name by the region's rules. */
function familyOf(r: NamingRegion, p: Parent): string {
  if (p.familyName !== undefined) return p.familyName
  const parts = words(p.name)
  if (parts.length < 2 || r.surnames === 'given-only') return ''
  if (r.order === 'family-first') return parts[0]
  const last = r.surnames === 'double' && parts.length >= 3 ? parts[parts.length - 2] : parts[parts.length - 1]
  return baseForm(r, last)
}

/** The male (base) form of a family name in a 'gendered' region: the listed name whose female form it is, else the region's own rule. */
function baseForm(r: NamingRegion, family: string) {
  if (!r.feminine) return family
  return r.family.find(m => m !== family && r.feminine!(m) === family) ?? (r.masculine ? r.masculine(family) : family)
}

/** The naming region of a country. */
export const namingOf = (country: string): string => countries[country].naming

/** A region's flavor pack; a derived region uses its parent's. */
export function flavorOf(naming: string): FlavorPack {
  const r = findNaming(naming)
  return r.flavor ?? findNaming(r.parent!).flavor!
}

/** A display name in the region's order. `familyName` is the base form; `second` follows it (a double name). */
export function fullName(naming: string, given: string, familyName: string, gender: string, second?: string): string {
  const r = findNaming(naming)
  const shown = familyName && r.surnames === 'gendered' && gender === 'Female' && r.feminine ? r.feminine(familyName) : familyName
  const family = [shown, second].filter(Boolean).join(' ')
  if (!family) return given
  return r.order === 'family-first' ? `${family} ${given}` : `${given} ${family}`
}

/** A random family name that isn't the same as the given name ("Thomas Thomas"). */
const pickFamily = (r: NamingRegion, given: string) => pick(r.family.filter(f => f !== given))

const fatherOf = (parents: Parent[]) => parents.find(p => p.gender === 'Male') ?? parents[0]
const motherOf = (parents: Parent[], father?: Parent) => parents.find(p => p !== father && p.gender === 'Female') ?? parents.find(p => p !== father)

/** A child of `parents` (who may be none), named by the region's rule. */
export function childName(naming: string, gender: string, parents: Parent[]): Naming {
  const r = findNaming(naming)
  const given = givenName(r, gender)
  const father = fatherOf(parents)
  const mother = motherOf(parents, father)
  const passed = (p?: Parent) => (p && familyOf(r, p)) || ''
  switch (r.surnames) {
    case 'given-only':
      return {name: given, familyName: ''}
    case 'patronymic': {
      const fathersName = father ? givenOf({...father, naming: father.naming ?? naming}) : givenName(r, 'Male')
      const patronym = r.patronym!(fathersName || givenName(r, 'Male'), gender)
      return {name: fullName(naming, given, patronym, gender), familyName: patronym}
    }
    case 'double': {
      const first = passed(father) || passed(mother) || pickFamily(r, given)
      const second = (mother && passed(mother)) || pick(r.family.filter(f => f !== first && f !== given))
      return {name: fullName(naming, given, first, gender, second), familyName: first}
    }
    default: {
      const familyName = passed(father) || passed(mother) || pickFamily(r, given)
      return {name: fullName(naming, given, familyName, gender), familyName}
    }
  }
}

/**
 * The father's given name a patronym comes from: "Jónsdóttir" → "Jón". Where the patronym is the
 * father's name unchanged, that name; otherwise one from the region's list, if any matches.
 */
export function fatherFor(naming: string, gender: string, patronym: string): string | undefined {
  const r = findNaming(naming)
  if (!r.patronym) return undefined
  if (r.patronym('Zed', gender) === 'Zed') return patronym
  return r.male.find(m => r.patronym!(m, gender) === patronym)
}

/** A random person from the region. */
export const randomName = (naming: string, gender: string): Naming => childName(naming, gender, [])

/** A relative on `kin`'s side, such as a grandparent or aunt: they share `kin`'s family name where the rule passes one on. */
export function sameLine(naming: string, gender: string, kin: Parent): Naming {
  const r = findNaming(naming)
  if (r.surnames === 'patronymic' || r.surnames === 'given-only') return randomName(naming, gender)
  const familyName = familyOf(r, kin) || pick(r.family)
  const second = r.surnames === 'double' ? pick(r.family.filter(f => f !== familyName)) : undefined
  return {name: fullName(naming, givenName(r, gender), familyName, gender, second), familyName}
}

/** A name the player typed, split by the region's order. One word is a given name alone. */
export function splitName(naming: string, typed: string): Naming {
  const name = words(typed).join(' ')
  return {name, familyName: familyOf(findNaming(naming), {name})}
}

/** The naming region for someone new where the player lives: local, or (15%, 30% in a diverse country) another base region. */
export function pickNaming(l: Pick<Life, 'country'>): string {
  const local = namingOf(l.country)
  if (!chance(countries[l.country].diverse ? 0.3 : 0.15)) return local
  const skip = [local, findNaming(local).parent]
  return pick(namingRegions.filter(r => !r.parent && !skip.includes(r.id))).id
}
