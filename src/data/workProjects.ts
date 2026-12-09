import {englishSpeaking} from './naming/englishSpeaking.ts'
import {businessKits} from './work/kits/business.ts'
import {careKits} from './work/kits/care.ts'
import {creativeKits} from './work/kits/creative.ts'
import {handsKits} from './work/kits/hands.ts'
import {serviceKits} from './work/kits/service.ts'
import {techKits} from './work/kits/tech.ts'
import type {ProjectKit} from './work/types.ts'

export type {FieldPool, ProjectContent, ProjectKit, WorkEvent} from './work/types.ts'
export {fieldPools, findField} from './work/fields.ts'

/**
 * Work content. Each career has a kit (src/data/work/kits/) with its own project names, milestones,
 * yearly events, bonus objectives and special action, and belongs to one or more fields
 * (src/data/work/fields.ts) whose pools it shares with related careers. A new career needs a kit
 * here and a track in careers.ts.
 */
export const projectKits: ProjectKit[] = [...businessKits, ...creativeKits, ...careKits, ...serviceKits, ...techKits, ...handsKits]

/** Words any template can use. */
export const sharedWords: Record<string, string[]> = {
  /** The default; companies take family names from where the player works (newCompany in sim/work.ts). */
  surname: englishSpeaking.family,
  season: ['Spring', 'Summer', 'Autumn', 'Winter'],
  bright: ['Bright', 'North', 'Silver', 'Summit', 'Harbor', 'Cedar', 'Blue Lake', 'Evergreen', 'Copper', 'Lantern', 'Meadow', 'Ridge'],
}

export const findKit = (track: string) => projectKits.find(k => k.track === track)
