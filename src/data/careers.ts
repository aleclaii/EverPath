import type {License} from '../sim/types.ts'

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
  /** A license the job needs, such as a pilot license for flying. */
  license?: License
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
  // Business and money
  {name: 'Accounting', ranks: ['Bookkeeper', 'Staff accountant', 'Senior accountant', 'Controller', 'Chief financial officer'], salary: 45000, degree: 'University', skill: 50},
  {name: 'Finance', ranks: ['Bank teller', 'Financial analyst', 'Portfolio manager', 'Investment director'], salary: 48000, degree: 'University', skill: 55},
  {name: 'Marketing', ranks: ['Marketing coordinator', 'Brand strategist', 'Marketing manager', 'Chief marketing officer'], salary: 40000, degree: 'University', skill: 40},
  {name: 'Real estate', ranks: ['Leasing agent', 'Real estate agent', 'Broker', 'Agency owner'], salary: 34000, skill: 30},
  {name: 'Politics', ranks: ['Campaign volunteer', 'City council member', 'Mayor', 'Senator', 'Head of state'], salary: 36000, degree: 'University', skill: 50, fame: true, cleanRecord: true},
  // Creative arts and media
  {name: 'Fashion design', ranks: ['Studio assistant', 'Junior designer', 'Designer', 'Creative director'], salary: 32000, skill: 30, fame: true},
  {name: 'Graphic design', ranks: ['Production artist', 'Graphic designer', 'Art director'], salary: 38000, skill: 35},
  {name: 'Architecture', ranks: ['Drafter', 'Architect', 'Senior architect', 'Principal'], salary: 52000, degree: 'Graduate school', skill: 58},
  {name: 'Music', ranks: ['Session player', 'Touring musician', 'Recording artist', 'Headliner'], salary: 24000, skill: 20, fame: true},
  {name: 'Writing', ranks: ['Copy editor', 'Staff writer', 'Published author', 'Bestselling author'], salary: 30000, skill: 40, fame: true},
  {name: 'Game design', ranks: ['QA tester', 'Level designer', 'Game designer', 'Creative lead'], salary: 46000, skill: 45},
  {name: 'Journalism', ranks: ['Stringer', 'Reporter', 'Correspondent', 'Editor in chief'], salary: 33000, degree: 'University', skill: 42},
  {name: 'Content creation', ranks: ['Small creator', 'Partnered creator', 'Influencer', 'Media mogul'], salary: 18000, skill: 15, fame: true},
  {name: 'Hairstyling', ranks: ['Salon assistant', 'Stylist', 'Senior stylist', 'Salon owner'], salary: 25000, skill: 15},
  // Health and care
  {name: 'Nursing', ranks: ['Nursing assistant', 'Registered nurse', 'Charge nurse', 'Director of nursing'], salary: 50000, degree: 'University', skill: 50},
  {name: 'Veterinary medicine', ranks: ['Vet technician', 'Veterinarian', 'Practice owner'], salary: 62000, degree: 'Professional school', skill: 62},
  {name: 'Psychology', ranks: ['Research assistant', 'Counselor', 'Clinical psychologist', 'Practice director'], salary: 54000, degree: 'Graduate school', skill: 58},
  {name: 'Paramedic', ranks: ['EMT', 'Paramedic', 'Flight paramedic', 'EMS chief'], salary: 38000, skill: 35},
  // Public service and the outdoors
  {name: 'Firefighting', ranks: ['Probationary firefighter', 'Firefighter', 'Fire captain', 'Fire chief'], salary: 41000, skill: 30, cleanRecord: true},
  {name: 'Policing', ranks: ['Patrol officer', 'Detective', 'Sergeant', 'Police chief'], salary: 44000, skill: 35, cleanRecord: true},
  {name: 'Military', ranks: ['Private', 'Sergeant', 'Lieutenant', 'Colonel', 'General'], salary: 30000, skill: 25, cleanRecord: true},
  {name: 'Park ranger', ranks: ['Seasonal ranger', 'Park ranger', 'District ranger', 'Park superintendent'], salary: 35000, skill: 30},
  {name: 'Fitness coaching', ranks: ['Gym assistant', 'Personal trainer', 'Head coach', 'Gym owner'], salary: 28000, skill: 20},
  // Science and technology
  {name: 'Cybersecurity', ranks: ['Security analyst', 'Penetration tester', 'Security architect', 'Chief security officer'], salary: 63000, degree: 'University', skill: 60},
  {name: 'Data science', ranks: ['Data analyst', 'Data scientist', 'Lead data scientist', 'Head of data'], salary: 60000, degree: 'University', skill: 60},
  {name: 'Aerospace engineering', ranks: ['Engineering intern', 'Aerospace engineer', 'Propulsion lead', 'Chief engineer'], salary: 68000, degree: 'Graduate school', skill: 66},
  {name: 'Marine biology', ranks: ['Field technician', 'Marine biologist', 'Expedition lead', 'Institute director'], salary: 50000, degree: 'Graduate school', skill: 58},
  // Trades, food, farming and flying
  {name: 'Carpentry', ranks: ['Carpenter’s helper', 'Carpenter', 'Master carpenter'], salary: 33000, skill: 20},
  {name: 'Auto repair', ranks: ['Lube technician', 'Mechanic', 'Master mechanic', 'Shop owner'], salary: 32000, skill: 20},
  {name: 'Pastry', ranks: ['Pastry assistant', 'Pastry cook', 'Pastry chef', 'Patisserie owner'], salary: 27000, skill: 20},
  {name: 'Farming', ranks: ['Farmhand', 'Farmer', 'Farm manager', 'Estate owner'], salary: 26000, skill: 15},
  {name: 'Aviation', ranks: ['First officer', 'Captain', 'Chief pilot'], salary: 70000, skill: 50, license: 'pilot'},
]
