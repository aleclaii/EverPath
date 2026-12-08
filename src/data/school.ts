import type {Skill} from '../sim/types.ts'

export interface SchoolStage {
  name: string
  fromAge: number
  toAge: number
  /** Weekly hours in class and on homework. */
  hours: number
  homework: number
  subjects: string[]
}

export const schoolStages: SchoolStage[] = [
  {name: 'Elementary school', fromAge: 5, toAge: 10, hours: 30, homework: 3, subjects: ['Reading', 'Math', 'Science', 'Art', 'Music', 'Physical education']},
  {name: 'Middle school', fromAge: 11, toAge: 13, hours: 32, homework: 6, subjects: ['English', 'Math', 'Science', 'History', 'Art', 'Physical education']},
  {name: 'High school', fromAge: 14, toAge: 17, hours: 35, homework: 10, subjects: ['English', 'Math', 'Science', 'History', 'Languages', 'Physical education']},
]

/** Skills that help a subject's grade each year. */
export const subjectSkills: Record<string, Skill> = {
  Reading: 'writing', English: 'writing', Science: 'science', Math: 'science', Art: 'art', Music: 'music',
  'Physical education': 'athletics', Languages: 'languages', History: 'writing',
}

/** The week, in hours. Sleep and routine are always deducted. */
export const week = {
  total: 24 * 7,
  sleep: 8 * 7,
  routine: 21,
  university: 20,
  universityStudy: 15,
  fullTimeJob: 40,
  /** Commitments can't push free time below this. */
  minimumFree: 7,
}

export const classSize = 10

export interface College {name: string; minScore: number; tuition: number; smarts: number}

/** College tiers, best first. Tuition is a multiplier on university tuition. */
export const colleges: College[] = [
  {name: 'Elite university', minScore: 85, tuition: 2, smarts: 5},
  {name: 'State university', minScore: 60, tuition: 1, smarts: 2},
  {name: 'Community college', minScore: 0, tuition: 0.5, smarts: 0},
]

export const letterGrade = (percent: number) =>
  percent >= 90 ? 'A' : percent >= 80 ? 'B' : percent >= 70 ? 'C' : percent >= 60 ? 'D' : 'F'
