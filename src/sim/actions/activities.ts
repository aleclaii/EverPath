import {activities} from '../../data/activities.ts'
import {countries} from '../../data/countries.ts'
import {applyEffects, trainAll, transfer} from '../effects.ts'
import {formatMoney, isAdult} from '../queries.ts'
import {chance, pick, roll} from '../random.ts'
import {shiftGrades} from '../school.ts'
import {inGroup, unlimited, type ActionSpec, type ActionSource} from './action.ts'

/** Hobbies from data/activities.ts plus health, creative and public-life actions. */
export const lifestyleActions: ActionSource = l => {
  const out: ActionSpec[] = activities
    .filter(a => l.age >= a.minAge && l.age <= (a.maxAge ?? 150) && (!a.needs || l.firsts.includes(a.needs)))
    .map(a => ({
      id: a.id, name: a.name, description: a.description, icon: a.icon, emoji: a.emoji, group: a.group, category: 'Lifestyle', cost: a.cost, preview: a.effects,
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

export const relocationActions: ActionSource = l => !isAdult(l) ? [] : Object.entries(countries)
  .filter(([name]) => name !== l.country)
  .map(([name, country]) => inGroup('Relocation', 'Travel')({
    id: 'move-' + name, name: 'Move to ' + name, description: 'Settle in a new country.', icon: 'travel', cost: 1500, limit: unlimited,
    run: () => {
      l.country = name
      l.city = pick(country.cities)
      return `You settled in ${l.city}, ${name}. Local wages, prices, and taxes now apply.`
    },
  }))
