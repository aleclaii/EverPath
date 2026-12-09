import {activities} from '../../data/activities.ts'
import {countries, countryNames, type Continent} from '../../data/countries.ts'
import {applyEffects, trainAll, transfer} from '../effects.ts'
import {formatMoney, isAdult} from '../queries.ts'
import {chance, pick, roll} from '../random.ts'
import {shiftGrades} from '../school.ts'
import type {Life} from '../types.ts'
import {bind, inGroup, unlimited, type ActionSpec, type ActionSource} from './action.ts'

/** Hobbies from data/activities.ts plus health, creative and public-life actions. */
/** The story theme each activity group is journaled under, so the story director can match it. */
const activityTheme: Record<string, string> = {Learning: 'Education', Community: 'Community', Wellbeing: 'Health'}

export const lifestyleActions: ActionSource = l => {
  const out: ActionSpec[] = activities
    .filter(a => l.age >= a.minAge && l.age <= (a.maxAge ?? 150) && (!a.needs || l.firsts.includes(a.needs)))
    .map(a => ({
      id: a.id, name: a.name, description: a.description, icon: a.icon, emoji: a.emoji, group: a.group, category: activityTheme[a.group] ?? 'Lifestyle', cost: a.cost, preview: a.effects,
      run: () => {
        applyEffects(l, a.effects)
        trainAll(l, a.skills)
        if (a.pay) transfer(l, a.pay, a.name)
        if (a.grades && Object.keys(l.subjects).length) shiftGrades(l, a.grades)
        return a.outcome ?? `You made time to ${a.name.toLowerCase()}.`
      },
    }))

  const wellbeing = inGroup('Wellbeing', 'Health')
  out.push(wellbeing({
    id: 'doctor', name: 'Visit a doctor', description: l.illness || 'Schedule a health checkup.', icon: 'medical',
    cost: isAdult(l) ? countries[l.country].medical : 0,
    run: () => {
      l.illness = ''
      applyEffects(l, {health: 12, stress: -3})
      return 'A checkup and a course of treatment improved your health.'
    },
  }))
  if (l.age >= 13) out.push(wellbeing({
    id: 'publish', name: 'Share a creative project', description: 'Build an audience for your work.', icon: 'star',
    run: () => {
      applyEffects(l, {fame: roll(2, 9), happiness: 2})
      return 'Your project found an audience and your public profile grew.'
    },
  }))
  if (l.fame >= 30) out.push(inGroup('Public life', 'Career')({
    id: 'interview', name: 'Give an interview', description: 'Talk about your work in public.', icon: 'mic',
    run: () => {
      applyEffects(l, {fame: 5, stress: 3})
      transfer(l, 450, 'Interview fee')
      return 'Your interview brought new fans and a speaking fee.'
    },
  }))
  return out
}

export const leisureActions: ActionSource = l => !isAdult(l) ? [] : [inGroup('Leisure', 'Finances')({
  id: 'raffle', name: 'Enter a charity raffle', description: `A ticket costs ${formatMoney(l, 5)}.`, icon: 'ticket', cost: 5,
  run: () => {
    const won = chance(0.09)
    if (won) transfer(l, 40, 'Raffle prize')
    applyEffects(l, {karma: 1})
    return won ? 'Your ticket won a small prize.' : 'Another ticket won. Your contribution supported the fundraiser.'
  },
})]

/** Opens the world page, where each continent lists the countries an adult can move to. */
export const relocationActions: ActionSource = l => !isAdult(l) ? [] : [inGroup('Relocation', 'Travel')({
  id: 'move-abroad', name: 'Move abroad', description: `Settle in one of ${countryNames.length - 1} other countries.`, icon: 'travel', emoji: '🌍',
  limit: unlimited, opens: 'world', run: () => '',
})]

/** One action per country to move to, optionally only those of one continent. */
export function moveChoices(l: Life, continent?: Continent) {
  if (!isAdult(l) || l.sentence) return []
  return countryNames.map(name => countries[name])
    .filter(c => c.name !== l.country && (!continent || c.continent === continent))
    .map(c => bind(l, inGroup('Relocation', 'Travel')({
      id: 'move-' + c.tag, name: 'Move to ' + c.name, emoji: c.flag, icon: 'travel', cost: 1500, limit: unlimited,
      description: `Wages ×${c.wages.toFixed(2)} · costs ×${c.cost.toFixed(2)} · tax ${Math.round(c.tax * 100)}%`,
      run: () => {
        l.country = c.name
        l.city = pick(c.cities)
        return `You settled in ${l.city}, ${c.name}. Local wages, prices, and taxes now apply.`
      },
    })))
}
