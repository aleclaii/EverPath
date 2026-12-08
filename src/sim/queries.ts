import {countries} from '../data/countries.ts'
import {schools, tracks} from '../data/careers.ts'
import type {License, Life} from './types.ts'

export const isAdult = (l: Life) => l.age >= 18
/** Enrolled in higher education, or of school age and still in school. */
export const isStudent = (l: Life) => !!l.enrolled || (l.age >= 5 && l.age < 18 && !l.dropped)
export const findTrack = (name: string) => tracks.find(t => t.name === name)!
export const currentTrack = (l: Life) => (l.job ? findTrack(l.job.track) : undefined)
export const hasHome = (l: Life) => l.assets.some(a => a.kind === 'Home')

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

/** Annual salary before tax: each rank adds 48% of the base salary. */
export function salary(l: Life) {
  if (!l.job) return 0
  return Math.round(findTrack(l.job.track).salary * (1 + l.job.level * 0.48) * countries[l.country].wages)
}

export const netWorth = (l: Life) =>
  Math.round(l.money + l.retirement + l.assets.reduce((sum, a) => sum + a.value, 0) + (l.business?.capital || 0) - l.debt)

/** Format game dollars in the player's local currency. */
export function formatMoney(l: Life, amount: number) {
  const {currency, exchange} = countries[l.country]
  return new Intl.NumberFormat('en-US', {style: 'currency', currency, maximumFractionDigits: 0}).format(amount * exchange)
}
