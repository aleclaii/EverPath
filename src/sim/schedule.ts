import {findClub} from '../data/clubs.ts'
import {findPartTimeJob} from '../data/jobs.ts'
import {week} from '../data/school.ts'
import {jobTitle} from './queries.ts'
import {schoolStage} from './school.ts'
import type {Life} from './types.ts'

export interface ScheduleItem {label: string; hours: number; kind: 'sleep' | 'routine' | 'school' | 'work' | 'club'}

/** How the player's 168-hour week is spent. */
export function weeklySchedule(l: Life) {
  const items: ScheduleItem[] = [
    {label: 'Sleep', hours: week.sleep, kind: 'sleep'},
    {label: 'Meals, chores and getting around', hours: week.routine, kind: 'routine'},
  ]
  const stage = schoolStage(l)
  if (l.enrolled) items.push({label: l.enrolled, hours: week.university, kind: 'school'}, {label: 'Studying', hours: week.universityStudy, kind: 'school'})
  else if (stage) items.push({label: stage.name, hours: stage.hours, kind: 'school'}, {label: 'Homework', hours: stage.homework, kind: 'school'})
  if (l.job) items.push({label: jobTitle(l), hours: week.fullTimeJob, kind: 'work'})
  if (l.partTime) {
    const job = findPartTimeJob(l.partTime.id)
    items.push({label: job.name, hours: job.hours, kind: 'work'})
  }
  for (const membership of l.clubs) {
    const club = findClub(membership.id)
    if (club) items.push({label: club.name, hours: club.hours, kind: 'club'})
  }
  const free = week.total - items.reduce((sum, item) => sum + item.hours, 0)
  return {items, free}
}

export const freeHours = (l: Life) => weeklySchedule(l).free

/** Why a new weekly commitment doesn't fit, or '' if it does. */
export function scheduleBlocker(l: Life, hours: number) {
  const free = freeHours(l)
  return free - hours < week.minimumFree
    ? `Needs ${hours} hours a week, but only ${Math.max(0, free - week.minimumFree)} of your ${free} free hours can be committed.`
    : ''
}
