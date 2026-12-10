import {tracks, type Track} from '../careers.ts'
import {fieldPools} from '../work/fields.ts'
import {findKit} from '../workProjects.ts'
import type {Person} from '../../sim/types.ts'
import type {Aim, HelpId} from './types.ts'

/** One hint per career field, from the field pools in work/fields.ts. */
const fieldClue: Record<string, string> = {
  office: '{first} corrects other people’s budgets, kindly but constantly.',
  creative: '{first} carries a sketchbook everywhere and fills it fast.',
  media: '{first} narrates daily life like a broadcast.',
  care: '{first} is the first to ask if anyone is hurt.',
  emergency: '{first} always knows where the exits are.',
  public: '{first} follows the council meetings, and has opinions.',
  tech: '{first} takes things apart to see how they work.',
  research: '{first} asks why three times in a row.',
  trades: '{first} has sawdust, grease or paint on {their} hands most days.',
  food: '{first} rates every meal and tweaks every recipe.',
  outdoors: '{first} would rather be outside in any weather.',
  fitness: '{first} turns every walk into training.',
  travel: '{first} knows timetables and routes by heart.',
  streets: '{first} has friends nobody else has met.',
}

/** A softer hint per field, shown first. It never names the career. */
const firstClue: Record<string, string> = {
  office: '{first} has strong opinions about how meetings should run.',
  creative: '{first} notices color, shape and style in everything.',
  media: '{first} loves an audience, and a good story.',
  care: '{first} remembers everyone’s ailments and asks after them.',
  emergency: '{first} stays calm when everyone else panics.',
  public: '{first} cannot walk past a notice board without reading it.',
  tech: '{first} stays up late with a screen and a problem.',
  research: '{first} keeps a notebook of things nobody has explained yet.',
  trades: '{first} is the one everyone calls when something breaks.',
  food: '{first} is always the one who cooks for everybody.',
  outdoors: '{first} comes home with mud on {their} boots and a grin.',
  fitness: '{first} counts steps, reps and heartbeats.',
  travel: '{first} stares at every plane that passes overhead.',
  streets: '{first} always seems to know a guy.',
}

/** Careers with a dream of their own; the rest read "Set on a career in …". */
const dreams: Record<string, [emoji: string, confirmed: string]> = {
  Entertainment: ['🎭', 'Dreams of the stage'],
  Sports: ['🏆', 'Dreams of a championship'],
  Music: ['🎤', 'Dreams of a record with {their} name on it'],
  Writing: ['📖', 'Dreams of a book with {their} name on it'],
  Politics: ['🗳️', 'Dreams of high office'],
  Aviation: ['🛫', 'Dreams of the flight deck'],
  Healthcare: ['🩺', 'Wants to be a doctor'],
  Military: ['🎖️', 'Dreams of a life in uniform'],
  Business: ['📈', 'Wants to run a company'],
  'Content creation': ['📹', 'Dreams of a huge audience'],
  'Aerospace engineering': ['🚀', 'Dreams of building rockets'],
  Farming: ['🌾', 'Dreams of working the land'],
  Pastry: ['🥐', 'Dreams of a pastry shop'],
  Paramedic: ['🚑', 'Dreams of being a paramedic'],
  'Park ranger': ['🌲', 'Dreams of being a park ranger'],
  Underworld: ['🕶️', 'Is drawn to the shady side of town'],
}

const helpFor = (t: Track): HelpId[] => {
  const help: HelpId[] = ['encourage', 'discourage', 'introduce-boss', 'hire', 'coach', 'promote', 'sabotage']
  if (t.degree) help.push('tuition')
  return help
}

/** How far along a track they are: in the field, halfway up, at the top. */
export function trackStage(p: Person, names: string[]): number {
  if (!p.career || !names.includes(p.career.track)) return 0
  const ranks = tracks.find(t => t.name === p.career!.track)!.ranks.length
  if (p.career.level >= ranks - 1) return 3
  if (p.career.level >= ranks / 2) return 2
  return 1
}

export const careerId = (track: string) => 'career-' + track.toLowerCase().replace(/[^a-z0-9]+/g, '-')

export const careerAims: Aim[] = tracks.map(t => {
  const field = findKit(t.name)?.fields[0] ?? 'office'
  const emoji = dreams[t.name]?.[0] ?? fieldPools.find(f => f.id === field)?.emoji ?? '💼'
  const lower = t.name.toLowerCase()
  const hint = firstClue[field] ?? firstClue.office
  return {
    id: careerId(t.name), family: 'career', emoji,
    confirmed: dreams[t.name]?.[1] ?? `Set on a career in ${lower}`,
    clues: [
      hint,
      fieldClue[field] ?? fieldClue.office,
      '{first} hints at why it matters: {motive}.',
    ],
    stages: ['In the field', 'Halfway up', 'At the top'],
    stage: p => trackStage(p, [t.name]),
    steer: {tracks: [t.name], degree: t.degree, skills: [t.talent], risk: t.legalRisk ? 80 : t.danger ? 45 : t.fame ? 55 : 25},
    help: helpFor(t),
    weight: p => {
      const fits = p.stats.smarts >= t.skill ? 1 : 0.4
      const gift = 1 + (p.skills[t.talent] ?? 0) / 60
      const shady = t.name === 'Underworld' ? (p.stats.karma < 50 ? 0.3 : 0.1) : 1
      return fits * gift * shady
    },
  }
})
