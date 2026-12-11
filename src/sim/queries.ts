import {countries} from '../data/countries.ts'
import {schools, tracks, type Track} from '../data/careers.ts'
import type {License, Life} from './types.ts'

export const isAdult = (l: Life) => l.age >= 18
/** Enrolled in higher education, or of school age and still in school. */
export const isStudent = (l: Life) => !!l.enrolled || (l.age >= 5 && l.age < 18 && !l.dropped && !l.sentence)
export const findTrack = (name: string) => tracks.find(t => t.name === name)!
export const currentTrack = (l: Life) => (l.job ? findTrack(l.job.track) : undefined)
/** Whether the player lives in a home they own, in the city they live in. */
export const hasHome = (l: Life) => l.assets.some(a => a.use === 'home' && (!a.city || a.city === l.city))

/** 0 for no qualification, then 1, 2, 3 for each completed school stage. */
export const degreeRank = (degree: string) => schools.findIndex(s => s.stage === degree) + 1
/** The school the player can enroll in next, if any. */
export const nextSchool = (l: Life) => schools.find(s => s.after === l.degree)

export function education(l: Life) {
  if (l.enrolled) return l.enrolled
  if (l.age < 5) return 'Early childhood'
  if (l.dropped) return 'Left school'
  if (l.age < 11) return 'Elementary school'
  if (l.age < 14) return 'Middle school'
  if (l.age < 18) return 'High school'
  return l.degree || 'High school diploma'
}

export const hasLicense = (l: Life, license: License) => l.licenses.includes(license)

export function chapter(age: number) {
  if (age < 3) return 'Infancy'
  if (age < 13) return 'Childhood'
  if (age < 20) return 'Adolescence'
  if (age < 35) return 'Young adulthood'
  if (age < 65) return 'Adulthood'
  return 'Later life'
}

export function jobTitle(l: Life) {
  if (l.job) return findTrack(l.job.track).ranks[l.job.level]
  if (l.sentence) return 'In custody'
  if (l.retired) return 'Retired'
  if (l.enrolled) return l.enrolled + ' student'
  if (l.age < 5) return 'Early childhood'
  if (l.age < 18 && !l.dropped) return education(l) + ' student'
  if (l.business) return 'Business owner'
  return 'Exploring opportunities'
}

/** Base pay at a rank, in game dollars: from the starting salary to `top`, rising by the same proportion each rank. */
export function rankPay(track: Track, level: number) {
  const steps = track.ranks.length - 1
  return steps ? track.salary * (track.top / track.salary) ** (level / steps) : track.salary
}

/** How much fame multiplies pay in a star career (1 elsewhere). */
export const starPay = (track: Track, fame: number) => 1 + (track.star ?? 0) * (fame / 100) ** 3

/** Annual salary before tax, in the player's country: rank pay, times fame in star careers. */
export function salary(l: Life) {
  if (!l.job) return 0
  const track = findTrack(l.job.track)
  return Math.round(rankPay(track, l.job.level) * starPay(track, l.fame) * countries[l.country].wages)
}

export const netWorth = (l: Life) =>
  Math.round(l.money + l.retirement + l.assets.reduce((sum, a) => sum + a.value - (a.mortgage?.balance ?? 0), 0) + (l.business?.capital || 0) - l.debt)

/** Format game dollars in the player's local currency. */
export function formatMoney(l: Life, amount: number) {
  const {currency, exchange} = countries[l.country]
  return new Intl.NumberFormat('en-US', {style: 'currency', currency, maximumFractionDigits: 0}).format(amount * exchange)
}
