export type Stage = 'University' | 'Graduate school' | 'Professional school'

export interface School {
  stage: Stage
  /** Qualification needed to enroll ('' means a high school diploma). */
  after: Stage | ''
  years: number
  tuition: number
  /** Whether a high school scholarship covers this stage's tuition. */
  scholarship: boolean
  majors: string[]
  /** How job requirements describe this qualification. */
  label: string
}

export const schools: School[] = [
  {stage: 'University', after: '', years: 4, tuition: 3500, scholarship: true, majors: ['Arts', 'Science', 'Business'], label: 'a university degree'},
  {stage: 'Graduate school', after: 'University', years: 2, tuition: 7000, scholarship: false, majors: ['Research', 'Education'], label: 'graduate school'},
  {stage: 'Professional school', after: 'Graduate school', years: 2, tuition: 10500, scholarship: false, majors: ['Medicine', 'Law'], label: 'professional school'},
]

export interface Track {
  name: string
  ranks: string[]
  /** Starting salary in game dollars, before the country wage multiplier. */
  salary: number
  /** Minimum qualification, if any. */
  degree?: Stage
  /** Minimum smarts. */
  skill: number
  /** Each year in the job raises fame. */
  fame?: boolean
  /** Closed to players with a criminal record. */
  cleanRecord?: boolean
  /** Yearly chance of a court summons. */
  legalRisk?: number
}

export const tracks: Track[] = [
  {name: 'Business', ranks: ['Office assistant', 'Account executive', 'Team manager', 'Director', 'Vice president', 'CEO'], salary: 33000, skill: 25},
  {name: 'Technology', ranks: ['Junior developer', 'Software engineer', 'Staff engineer', 'Engineering director'], salary: 61000, degree: 'University', skill: 57},
  {name: 'Healthcare', ranks: ['Resident physician', 'Physician', 'Chief physician'], salary: 73000, degree: 'Professional school', skill: 65},
  {name: 'Education', ranks: ['Teaching assistant', 'Teacher', 'Head teacher'], salary: 35000, degree: 'University', skill: 48},
  {name: 'Entertainment', ranks: ['Stage extra', 'Actor', 'Lead performer', 'Screen star'], salary: 28000, skill: 25, fame: true},
  {name: 'Sports', ranks: ['Club athlete', 'Team captain', 'League champion'], salary: 31000, skill: 25, fame: true},
  {name: 'Law', ranks: ['Associate attorney', 'Senior attorney', 'Partner'], salary: 71000, degree: 'Professional school', skill: 65, cleanRecord: true},
  {name: 'Government', ranks: ['Council clerk', 'Policy officer', 'Commissioner'], salary: 42000, degree: 'University', skill: 45, cleanRecord: true},
  {name: 'Science', ranks: ['Research associate', 'Research scientist', 'Lab director'], salary: 58000, degree: 'Graduate school', skill: 60},
  {name: 'Skilled trades', ranks: ['Apprentice', 'Electrician', 'Master electrician'], salary: 36000, skill: 25},
  {name: 'Hospitality', ranks: ['Kitchen assistant', 'Line cook', 'Head chef', 'Restaurant director'], salary: 29000, skill: 20},
  {name: 'Underworld', ranks: ['Runner', 'Fixer', 'Ring boss'], salary: 31000, skill: 20, legalRisk: 0.12},
]
