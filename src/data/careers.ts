import type {License, Skill} from '../sim/types.ts'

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
  /** Salary at the highest rank; the ranks between rise evenly in proportion. */
  top: number
  /** The skill the work uses: working trains it, and at 60 or more each press does an extra unit of work. */
  talent: Skill
  /** Minimum qualification, if any. */
  degree?: Stage
  /** Minimum smarts. */
  skill: number
  /** Each year in the job raises fame, by luck, rank and talent. */
  fame?: boolean
  /**
   * Star careers: pay is multiplied by 1 + star × (fame / 100)³, so a famous performer earns many times
   * the base and an unknown one doesn't. These careers are unequal by design.
   */
  star?: number
  /** Points needed for each promotion are multiplied by this (default 1): high-profile careers are hard to climb. */
  climb?: number
  /** Yearly chance of an injury on the job. */
  danger?: number
  /** Share of the final salary paid as a pension (default 0.4). */
  pension?: number
  /** Closed to players with a criminal record. */
  cleanRecord?: boolean
  /** Yearly chance of a court summons. */
  legalRisk?: number
  /** How exposed the job is to layoffs in a downturn (default 1): 0 when no employer can let you go. */
  layoff?: number
  /** A license the job needs, such as a pilot license for flying. */
  license?: License
}

export const tracks: Track[] = [
  {name: 'Business', layoff: 1.5, ranks: ['Office assistant', 'Account executive', 'Team manager', 'Director', 'Vice president', 'CEO'], salary: 33000, top: 280000, talent: 'leadership', skill: 25},
  {name: 'Technology', layoff: 1.5, ranks: ['Junior developer', 'Software engineer', 'Staff engineer', 'Engineering director'], salary: 61000, top: 185000, talent: 'technology', degree: 'University', skill: 57},
  {name: 'Healthcare', layoff: 0.3, ranks: ['Resident physician', 'Physician', 'Chief physician'], salary: 73000, top: 230000, talent: 'science', degree: 'Professional school', skill: 65},
  {name: 'Education', layoff: 0.3, ranks: ['Teaching assistant', 'Teacher', 'Head teacher'], salary: 35000, top: 95000, talent: 'languages', pension: 0.6, degree: 'University', skill: 48},
  {name: 'Entertainment', ranks: ['Stage extra', 'Actor', 'Lead performer', 'Screen star'], salary: 28000, top: 90000, talent: 'performance', star: 12, climb: 1.5, skill: 25, fame: true},
  {name: 'Sports', ranks: ['Club athlete', 'Team captain', 'League champion'], salary: 31000, top: 110000, talent: 'athletics', star: 10, climb: 1.5, danger: 0.08, skill: 25, fame: true},
  {name: 'Law', ranks: ['Associate attorney', 'Senior attorney', 'Partner'], salary: 71000, top: 230000, talent: 'writing', degree: 'Professional school', skill: 65, cleanRecord: true},
  {name: 'Government', layoff: 0.3, ranks: ['Council clerk', 'Policy officer', 'Commissioner'], salary: 42000, top: 130000, talent: 'leadership', pension: 0.6, degree: 'University', skill: 45, cleanRecord: true},
  {name: 'Science', ranks: ['Research associate', 'Research scientist', 'Lab director'], salary: 58000, top: 140000, talent: 'science', degree: 'Graduate school', skill: 60},
  {name: 'Skilled trades', ranks: ['Apprentice', 'Electrician', 'Master electrician'], salary: 36000, top: 95000, talent: 'crafts', danger: 0.02, skill: 25},
  {name: 'Hospitality', ranks: ['Kitchen assistant', 'Line cook', 'Head chef', 'Restaurant director'], salary: 29000, top: 100000, talent: 'crafts', skill: 20},
  {name: 'Underworld', layoff: 0, ranks: ['Runner', 'Fixer', 'Ring boss'], salary: 31000, top: 220000, talent: 'leadership', skill: 20, legalRisk: 0.12},
  // Business and money
  {name: 'Accounting', ranks: ['Bookkeeper', 'Staff accountant', 'Senior accountant', 'Controller', 'Chief financial officer'], salary: 45000, top: 210000, talent: 'technology', degree: 'University', skill: 50},
  {name: 'Finance', layoff: 1.5, ranks: ['Bank teller', 'Financial analyst', 'Portfolio manager', 'Investment director'], salary: 48000, top: 230000, talent: 'technology', degree: 'University', skill: 55},
  {name: 'Marketing', layoff: 1.5, ranks: ['Marketing coordinator', 'Brand strategist', 'Marketing manager', 'Chief marketing officer'], salary: 40000, top: 200000, talent: 'writing', degree: 'University', skill: 40},
  {name: 'Real estate', layoff: 1.5, ranks: ['Leasing agent', 'Real estate agent', 'Broker', 'Agency owner'], salary: 34000, top: 140000, talent: 'languages', skill: 30},
  {name: 'Politics', layoff: 0, ranks: ['Campaign volunteer', 'City council member', 'Mayor', 'Senator', 'Head of state'], salary: 36000, top: 200000, talent: 'leadership', climb: 1.4, degree: 'University', skill: 50, fame: true, cleanRecord: true},
  // Creative arts and media
  {name: 'Fashion design', layoff: 1.5, ranks: ['Studio assistant', 'Junior designer', 'Designer', 'Creative director'], salary: 32000, top: 120000, talent: 'art', star: 5, climb: 1.3, skill: 30, fame: true},
  {name: 'Graphic design', layoff: 1.5, ranks: ['Production artist', 'Graphic designer', 'Art director'], salary: 38000, top: 110000, talent: 'art', skill: 35},
  {name: 'Architecture', layoff: 1.5, ranks: ['Drafter', 'Architect', 'Senior architect', 'Principal'], salary: 52000, top: 145000, talent: 'art', degree: 'Graduate school', skill: 58},
  {name: 'Music', ranks: ['Session player', 'Touring musician', 'Recording artist', 'Headliner'], salary: 24000, top: 85000, talent: 'music', star: 12, climb: 1.5, skill: 20, fame: true},
  {name: 'Writing', ranks: ['Copy editor', 'Staff writer', 'Published author', 'Bestselling author'], salary: 30000, top: 90000, talent: 'writing', star: 6, climb: 1.4, skill: 40, fame: true},
  {name: 'Game design', layoff: 1.5, ranks: ['QA tester', 'Level designer', 'Game designer', 'Creative lead'], salary: 46000, top: 135000, talent: 'technology', skill: 45},
  {name: 'Journalism', layoff: 1.5, ranks: ['Stringer', 'Reporter', 'Correspondent', 'Editor in chief'], salary: 33000, top: 130000, talent: 'writing', degree: 'University', skill: 42},
  {name: 'Content creation', ranks: ['Small creator', 'Partnered creator', 'Influencer', 'Media mogul'], salary: 18000, top: 70000, talent: 'performance', star: 15, climb: 1.5, skill: 15, fame: true},
  {name: 'Hairstyling', ranks: ['Salon assistant', 'Stylist', 'Senior stylist', 'Salon owner'], salary: 25000, top: 80000, talent: 'art', skill: 15},
  // Health and care
  {name: 'Nursing', layoff: 0.3, ranks: ['Nursing assistant', 'Registered nurse', 'Charge nurse', 'Director of nursing'], salary: 50000, top: 125000, talent: 'science', degree: 'University', skill: 50},
  {name: 'Veterinary medicine', layoff: 0.6, ranks: ['Vet technician', 'Veterinarian', 'Practice owner'], salary: 62000, top: 150000, talent: 'science', degree: 'Professional school', skill: 62},
  {name: 'Psychology', layoff: 0.6, ranks: ['Research assistant', 'Counselor', 'Clinical psychologist', 'Practice director'], salary: 54000, top: 135000, talent: 'languages', degree: 'Graduate school', skill: 58},
  {name: 'Paramedic', layoff: 0.3, ranks: ['EMT', 'Paramedic', 'Flight paramedic', 'EMS chief'], salary: 38000, top: 95000, talent: 'athletics', danger: 0.03, skill: 35},
  // Public service and the outdoors
  {name: 'Firefighting', layoff: 0.3, ranks: ['Probationary firefighter', 'Firefighter', 'Fire captain', 'Fire chief'], salary: 41000, top: 120000, talent: 'athletics', danger: 0.05, pension: 0.6, skill: 30, cleanRecord: true},
  {name: 'Policing', layoff: 0.3, ranks: ['Patrol officer', 'Detective', 'Sergeant', 'Police chief'], salary: 44000, top: 125000, talent: 'athletics', danger: 0.04, pension: 0.6, skill: 35, cleanRecord: true},
  {name: 'Military', layoff: 0.3, ranks: ['Private', 'Sergeant', 'Lieutenant', 'Colonel', 'General'], salary: 30000, top: 150000, talent: 'athletics', danger: 0.05, pension: 0.6, skill: 25, cleanRecord: true},
  {name: 'Park ranger', layoff: 0.3, ranks: ['Seasonal ranger', 'Park ranger', 'District ranger', 'Park superintendent'], salary: 35000, top: 95000, talent: 'athletics', danger: 0.02, pension: 0.6, skill: 30},
  {name: 'Fitness coaching', ranks: ['Gym assistant', 'Personal trainer', 'Head coach', 'Gym owner'], salary: 28000, top: 85000, talent: 'athletics', skill: 20},
  // Science and technology
  {name: 'Cybersecurity', ranks: ['Security analyst', 'Penetration tester', 'Security architect', 'Chief security officer'], salary: 63000, top: 185000, talent: 'technology', degree: 'University', skill: 60},
  {name: 'Data science', layoff: 1.5, ranks: ['Data analyst', 'Data scientist', 'Lead data scientist', 'Head of data'], salary: 60000, top: 180000, talent: 'technology', degree: 'University', skill: 60},
  {name: 'Aerospace engineering', ranks: ['Engineering intern', 'Aerospace engineer', 'Propulsion lead', 'Chief engineer'], salary: 68000, top: 185000, talent: 'science', degree: 'Graduate school', skill: 66},
  {name: 'Marine biology', ranks: ['Field technician', 'Marine biologist', 'Expedition lead', 'Institute director'], salary: 50000, top: 115000, talent: 'science', danger: 0.02, degree: 'Graduate school', skill: 58},
  // Trades, food, farming and flying
  {name: 'Carpentry', ranks: ['Carpenter’s helper', 'Carpenter', 'Master carpenter'], salary: 33000, top: 90000, talent: 'crafts', danger: 0.03, skill: 20},
  {name: 'Auto repair', ranks: ['Lube technician', 'Mechanic', 'Master mechanic', 'Shop owner'], salary: 32000, top: 95000, talent: 'crafts', danger: 0.01, skill: 20},
  {name: 'Pastry', ranks: ['Pastry assistant', 'Pastry cook', 'Pastry chef', 'Patisserie owner'], salary: 27000, top: 90000, talent: 'crafts', skill: 20},
  {name: 'Farming', layoff: 0, ranks: ['Farmhand', 'Farmer', 'Farm manager', 'Estate owner'], salary: 26000, top: 100000, talent: 'crafts', danger: 0.03, skill: 15},
  {name: 'Aviation', ranks: ['First officer', 'Captain', 'Chief pilot'], salary: 70000, top: 240000, talent: 'technology', danger: 0.01, skill: 50, license: 'pilot'},
]
