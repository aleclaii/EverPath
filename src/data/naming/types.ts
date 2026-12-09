/**
 * How a child's family name is formed:
 * - inherited: from the father (or the only parent).
 * - double: the father's first family name, then the mother's first; only the first passes on.
 * - patronymic: built from the father's given name; nothing passes on.
 * - gendered: inherited, shown in a female form for women. `familyName` stores the male (base) form.
 * - given-only: one name, no family name.
 */
export type SurnameRule = 'inherited' | 'double' | 'patronymic' | 'gendered' | 'given-only'

export type DisasterKind = 'floods' | 'earthquake' | 'drought' | 'storm' | 'wildfire' | 'blizzard' | 'heatwave'

/** Local color for generated stories and headlines. Real names only. */
export interface FlavorPack {
  festivals: string[]
  foods: string[]
  sports: string[]
  holidays: string[]
  landmarks: string[]
  /** Only the disasters that fit the region. */
  disasters: DisasterKind[]
}

/** A group of countries that share a naming tradition. Each country belongs to exactly one. */
export interface NamingRegion {
  id: string
  /** Shown in data and tests, such as 'East Slavic'. */
  label: string
  /** How headlines name the region, such as 'the Nordic countries'. */
  place: string
  /** A derived region (different rules, same people) names its base region; stories for the parent apply to it too. */
  parent?: string
  order: 'given-first' | 'family-first'
  surnames: SurnameRule
  male: string[]
  female: string[]
  /** Family names, in the male form for 'gendered'. Empty for 'patronymic' and 'given-only'. All names are single words. */
  family: string[]
  /** 'gendered': the female form of a family name. */
  feminine?: (family: string) => string
  /** 'gendered': the base (male) form of a typed female family name. */
  masculine?: (family: string) => string
  /** 'patronymic': the family part built from the father's given name. */
  patronym?: (father: string, gender: string) => string
  flavor?: FlavorPack
}
