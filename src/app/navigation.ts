import type {ActionSection} from '../sim/actions/index.ts'
import type {Bar} from '../sim/bars.ts'
import type {Continent} from '../data/countries.ts'
import type {AssetCategory} from '../sim/ownership.ts'
import type {Life} from '../sim/types.ts'
import type {Outcome} from '../ui/outcome.ts'

/** Top-level pages, reached from the dock and the game menu. */
export type Section = 'Life overview' | 'Achievements' | ActionSection

/** Pages below a section: a class, club or work roster, the job board, a group of relationships, one person (with their life and interactions) or pet, the marketplace and its stores, or the world and its continents. */
export type SubPage =
  | {kind: 'market'}
  | {kind: 'world'}
  | {kind: 'continent'; continent: Continent}
  | {kind: 'jobs'}
  | {kind: 'store'; storeId: string}
  | {kind: 'assets'; category: AssetCategory}
  | {kind: 'holding'; holdingId: string}
  | {kind: 'group'; group: string}
  | {kind: 'people'; title: string}
  | {kind: 'person'; personId: string}
  | {kind: 'their-life'; personId: string}
  | {kind: 'person-actions'; personId: string}
  | {kind: 'pet'; petId: string}

export type Page = Section | SubPage

export const pageKey = (p: Page) => typeof p === 'string' ? p : Object.values(p).join(':')

/** The dock section a page belongs to. */
export const sectionOf = (p: Page): Section =>
  typeof p === 'string' ? p : p.kind === 'group' || p.kind === 'jobs' ? 'Career' : ['market', 'store', 'assets', 'holding'].includes(p.kind) ? 'Assets' : 'Relationships'

export type Dialog =
  /** `before` is the life before aging up, so the result can show the whole year's changes. */
  | {kind: 'decision'; before?: Life}
  | {kind: 'new' | 'profile' | 'journal' | 'lives' | 'tree' | 'summary' | 'menu' | 'help' | 'clubs' | 'earn' | 'tone'}
  | {kind: 'action'; actionId: string}
  | {kind: 'interaction'; personId: string; actionId: string}
  | {kind: 'gift'; personId: string}
  /** A home or vehicle for sale, with its details and a Buy button. */
  | {kind: 'listing'; storeId: string; listingId: string}
  /** A buyer's offer for a home or vehicle the player owns. */
  | {kind: 'offer'; holdingId: string; amount: number}
  /**
   * The person met on a date, a hookup or at a dance (Life.candidate), to say yes or no. `before` is the life
   * before the action and `from` the action's heading, for the result card.
   */
  | {kind: 'candidate'; before?: Life; from?: {tag: string; title: string; emoji: string}; bars?: Bar[]}
  /** `toJournal`: closing the card goes to the journal, where Back returns to this page. */
  | {kind: 'result'; outcome: Outcome; toJournal?: boolean}

export const dialogKey = (d: Dialog) => d.kind === 'decision' || d.kind === 'candidate' ? d.kind : Object.values(d).map(v => typeof v === 'object' ? JSON.stringify(v) : v).join(':')
