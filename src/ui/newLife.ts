// The new-life form's character, kept out of the dialog so its rules can be tested.
import {countries, detailedCountries} from '../data/countries.ts'
import {genders} from '../data/people.ts'
import type {Tone} from '../data/tones.ts'
import {namingOf, randomName} from '../sim/naming.ts'
import {pick} from '../sim/random.ts'

export interface CharacterForm {
  name: string
  /** The generated name: while `name` still equals it, changing the gender or country re-rolls it. */
  rolled: string
  gender: string
  country: string
  city: string
  tone: Tone
}

export function randomCharacter(tone: Tone = 'Standard'): CharacterForm {
  const country = pick(detailedCountries)
  const gender = pick(genders)
  const name = randomName(namingOf(country), gender).name
  return {name, rolled: name, gender, country, city: pick(countries[country].cities), tone}
}

/** Apply a change of gender or country. A name the player hasn't typed over is rolled again to fit. */
export function changeCharacter(form: CharacterForm, changes: Partial<Pick<CharacterForm, 'gender' | 'country'>>): CharacterForm {
  const next = {...form, ...changes}
  if (next.country !== form.country) next.city = countries[next.country].cities[0]
  const changed = next.country !== form.country || next.gender !== form.gender
  if (changed && form.name === form.rolled) next.name = next.rolled = randomName(namingOf(next.country), next.gender).name
  return next
}
