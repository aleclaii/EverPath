import {toneKnobs, type Tone} from '../data/tones.ts'
import {log} from './effects.ts'
import type {Life} from './types.ts'

/** The knobs of the life's story tone. */
export const knobs = (l: Life) => toneKnobs[l.tone]

/** Change the story tone. A pending story stays as it is. */
export function setTone(l: Life, tone: Tone) {
  l.tone = tone
  const text = `From now on your story feels ${tone.toLowerCase()}: ${toneKnobs[tone].description.toLowerCase()}.`
  log(l, 'Milestone', 'A new tone', text)
  return text
}
