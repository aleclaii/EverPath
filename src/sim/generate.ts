// The story generator: fills a template from data/storyTemplates.ts with the flavor of the region
// the player lives in. A generated story's id is `gen:<template>:<age>`; it is kept whole in
// `Life.generated` while it waits for a decision, since it isn't in events.json.
import {countries, countryPhrase} from '../data/countries.ts'
import {storyTemplates, type StoryTemplate} from '../data/storyTemplates.ts'
import {flavorOf, namingOf, randomName} from './naming.ts'
import {pick} from './random.ts'
import {eligible, seenId} from './stories.ts'
import type {Life, Story} from './types.ts'

const capitalize = (text: string) => text.charAt(0).toUpperCase() + text.slice(1)

/** A story made from one template (or a random eligible one, preferring templates not yet seen); null if none fits. */
export function generateStory(l: Life, template?: StoryTemplate): Story | null {
  const id = (t: StoryTemplate) => `gen:${t.id}:${l.age}`
  let chosen = template
  if (!chosen) {
    const fits = storyTemplates.filter(t => eligible({...t, id: id(t)}, l))
    const unseen = fits.filter(t => !l.seen.includes(seenId(id(t))))
    const pool = unseen.length ? unseen : fits
    if (!pool.length) return null
    chosen = pick(pool)
  }
  const naming = namingOf(l.country)
  const flavor = flavorOf(naming)
  const cities = countries[l.country].cities
  // Each slot is picked once, so a story names the same food or city throughout.
  const words: Record<string, string> = {
    festival: pick(flavor.festivals),
    food: pick(flavor.foods),
    sport: pick(flavor.sports),
    holiday: pick(flavor.holidays),
    landmark: pick(flavor.landmarks),
    city: cities.length ? pick(cities) : l.country,
    country: countryPhrase(l.country),
    local: randomName(naming, pick(['Female', 'Male'])).name,
  }
  const fill = (text: string) => capitalize(text.replace(/\{(\w+)\}/g, (_, slot: string) => words[slot] ?? slot))
  return {
    ...chosen,
    id: id(chosen),
    title: fill(chosen.title),
    description: fill(chosen.description),
    choices: chosen.choices.map(c => ({...c, text: fill(c.text), outcome: fill(c.outcome)})),
  }
}
