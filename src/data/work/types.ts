import type {Effects, Objective} from '../../sim/types.ts'

/**
 * Something that happens at work during a year. {boss}, {coworker}, {project} and {company}
 * in the text are filled in. Every change is optional.
 */
export interface WorkEvent {
  title: string
  text: string
  /** Stats and fame (use `pay` for money). */
  effects?: Effects
  /** Units of project work gained (or lost, if negative). */
  work?: number
  /** Bond change with the boss, the named coworker, and everyone on the team. */
  boss?: number
  coworker?: number
  team?: number
  /** Promotion points gained or lost. */
  points?: number
  /** Share of a year's salary paid out (or charged, if negative). */
  pay?: number
}

/** What every project source (a career's kit or a field pool) offers. */
export interface ProjectContent {
  /** Project name templates; each {slot} takes a word from `words` or the shared words. */
  names: string[]
  words: Record<string, string[]>
  /** Milestone sets, each in order with at least 5 steps. Projects keep the first and last. */
  steps: string[][]
  events: WorkEvent[]
  /** Bonus objectives a project can carry. */
  objectives: Objective[]
}

/** Projects, events and objectives shared by every career in a field. */
export interface FieldPool extends ProjectContent {
  id: string
  /** Heading on the job board. */
  label: string
  emoji: string
}

/** Everything a career needs: its own projects, plus whatever its fields share. */
export interface ProjectKit extends ProjectContent {
  /** Track name from careers.ts. */
  track: string
  /** Field ids from fields.ts; the first one places the career on the job board. */
  fields: string[]
  /** What this career calls a project: "project", "dish", "case", "job". */
  noun: string
  emoji: string[]
  /** Employer name templates; one is picked when the player is hired. */
  companies: string[]
  /** A second work action only this career has. It adds one unit of work. */
  special: {name: string; emoji: string; description: string; team?: boolean; effects?: Effects}
}
