import {activities, type Activity} from '../../data/activities.ts'
import {milestones} from '../../data/milestones.ts'
import {countries, countryNames, type Continent} from '../../data/countries.ts'
import {applyEffects, trainAll, transfer} from '../effects.ts'
import {formatMoney, isAdult} from '../queries.ts'
import {chance, pick, roll} from '../random.ts'
import {shiftGrades} from '../school.ts'
import type {Life} from '../types.ts'
import {drawMarket} from '../market.ts'
import {categoryOf, wears} from '../ownership.ts'
import {bind, inGroup, unlimited, type ActionSpec, type ActionSource} from './action.ts'

/** Hobbies from data/activities.ts plus health, creative and public-life actions. */
/** The story theme each activity group is journaled under, so the story director can match it. */
const activityTheme: Record<string, string> = {Learning: 'Education', Community: 'Community', Wellbeing: 'Health'}

/** How many years ahead an activity shows, greyed out, before it opens, and how many per group. */
const upcomingYears = 3
const upcomingPerGroup = 2

/**
 * Why an activity isn't open yet: too young, or a childhood first still to learn while it can be practiced.
 * '' when it's open, null when it shouldn't be listed at all (outgrown, or too far off).
 */
function activityBlocker(l: Life, a: Activity): string | null {
  if (l.age > (a.maxAge ?? 150)) return null
  const practice = a.needs ? milestones.find(m => m.id === a.needs)?.practice : undefined
  const missing = a.needs && !l.firsts.includes(a.needs)
  if (missing && (!practice || l.age > practice.maxAge)) return null
  if (l.age < a.minAge) return a.minAge - l.age <= upcomingYears ? `Opens at age ${a.minAge}.` : null
  return missing ? `${practice!.name} first.` : ''
}

export const lifestyleActions: ActionSource = l => {
  // Open activities, then a few that open soon (greyed out with the reason), soonest first.
  const shown = activities.flatMap(a => {
    const locked = activityBlocker(l, a)
    return locked === null ? [] : [{a, locked}]
  })
  const upcoming = shown.filter(x => x.locked).sort((x, y) => x.a.minAge - y.a.minAge)
  const kept = new Set(shown.filter(x => !x.locked).map(x => x.a.id))
  for (const x of upcoming) {
    if (upcoming.filter(y => y.a.group === x.a.group && kept.has(y.a.id)).length < upcomingPerGroup) kept.add(x.a.id)
  }
  const out: ActionSpec[] = shown.filter(x => kept.has(x.a.id))
    .map(({a, locked}) => ({
      id: a.id, name: a.name, description: a.description, icon: a.icon, emoji: a.emoji, group: a.group, category: activityTheme[a.group] ?? 'Lifestyle', cost: a.cost, preview: a.effects, locked,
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
    id: 'doctor', emoji: '🩺', name: 'Visit a doctor', description: l.illness || 'Schedule a health checkup.', icon: 'medical',
    cost: isAdult(l) ? countries[l.country].medical : 0,
    run: () => {
      l.illness = ''
      applyEffects(l, {health: 12, stress: -3})
      return 'A checkup and a course of treatment improved your health.'
    },
  }))
  if (l.age >= 13 - upcomingYears) out.push(wellbeing({
    id: 'publish', emoji: '🎨', name: 'Share a creative project', description: 'Build an audience for your work.', icon: 'star', locked: l.age < 13 ? 'Opens at age 13.' : '',
    run: () => {
      applyEffects(l, {fame: roll(2, 9), happiness: 2})
      return 'Your project found an audience and your public profile grew.'
    },
  }))
  if (l.fame >= 30) out.push(inGroup('Public life', 'Career')({
    id: 'interview', emoji: '🎙️', name: 'Give an interview', description: 'Talk about your work in public.', icon: 'mic',
    run: () => {
      applyEffects(l, {fame: 5, stress: 3})
      transfer(l, 450, 'Interview fee')
      return 'Your interview brought new fans and a speaking fee.'
    },
  }))
  return out
}

export const leisureActions: ActionSource = l => !isAdult(l) ? [] : [inGroup('Leisure', 'Finances')({
  id: 'raffle', emoji: '🎟️', name: 'Enter a charity raffle', description: `A ticket costs ${formatMoney(l, 5)}.`, icon: 'ticket', cost: 5,
  run: () => {
    const won = chance(0.09)
    if (won) transfer(l, 40, 'Raffle prize')
    applyEffects(l, {karma: 1})
    return won ? 'Your ticket won a small prize.' : 'Another ticket won. Your contribution supported the fundraiser.'
  },
})]

/** Opens the world page, where each continent lists the countries an adult can move to. Teens see it greyed out. */
export const relocationActions: ActionSource = l => l.age < 18 - upcomingYears ? [] : [inGroup('Relocation', 'Travel')({
  id: 'move-abroad', name: 'Move abroad', description: `Settle in one of ${countryNames.length - 1} other countries.`, icon: 'travel', emoji: '🌍',
  locked: isAdult(l) ? '' : 'Opens at age 18.',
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
        // Moving back to a country where the player owns a home brings them to its city.
        l.city = l.assets.find(h => h.home && h.country === c.name && h.city && c.cities.includes(h.city))?.city ?? pick(c.cities)
        // Vehicles come along; homes stay where they are, and the one lived in stands empty.
        for (const h of l.assets) {
          if (h.use === 'home') h.use = 'empty'
          if (h.vehicle || (wears(h) && categoryOf(h.kind) === 'Vehicles')) Object.assign(h, {city: l.city, country: l.country})
        }
        drawMarket(l)
        return `You settled in ${l.city}, ${c.name}. Local wages, prices, and taxes now apply.`
      },
    })))
}
