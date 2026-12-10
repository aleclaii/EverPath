// Flirting and seducing: a nudge toward something more with someone the player already knows.
// When it lands well the person makes an offer, which the player answers in the candidate popup.
import {remember} from '../../sim/cast.ts'
import {taken} from '../../sim/interact.ts'
import {givenOf} from '../../sim/naming.ts'
import {chance, clamp} from '../../sim/random.ts'
import {offerTo, romanceOk} from '../../sim/romance.ts'
import {partnerOf} from '../../sim/people.ts'
import type {Ctx, InteractionEntry} from './types.ts'

/** What can go wrong around anyone: a coworker complains, and a partner hears about it. */
function fallout({l, p, score, band}: Ctx): string {
  let extra = ''
  if (score !== null && p.groups?.includes('work') && l.job && score < 40 && chance((40 - score) / 80)) {
    l.job.points = Math.max(0, l.job.points - 6)
    extra += ` A coworker complained about the attention, and it cost you standing at work.`
  }
  if (band !== 'low' && taken(l, p)) {
    const other = l.family.find(q => q.alive && q.name === p.love.partner)
    if (other && chance(0.3)) {
      other.bond = clamp(other.bond - 8)
      extra += ` Word got back to ${other.name}, who was hurt.`
    }
  }
  return extra
}

export const romance: InteractionEntry[] = [
  {id: 'flirt', emoji: '😉', name: 'Flirt', description: 'Let a little of the spark show.', group: 'Romance', when: romanceOk,
    tone: 'warm', bond: 6, limit: 1,
    score: {looks: 25, bond: 15, traits: {Outgoing: 8, Introverted: -6, Impulsive: 4}, taken: -15, memories: {rebuffed: -10}},
    run: c => {
      const {l, p, score, band} = c
      let text = band === 'high'
        ? `You and ${p.name} traded a long look and a laugh that said more than words.`
        : band === 'middle'
          ? `You flirted with ${p.name}, and ${givenOf(p)} smiled and played along for a moment.`
          : `You tried to flirt with ${p.name}, and it fell a little flat. You both laughed it off.`
      if (score !== null && score >= 90) {
        if (l.age >= 18) {
          offerTo(l, p, 'hookup', 'flirt')
          text += ` ${givenOf(p)} leaned in and suggested the two of you slip away.`
        } else if (!partnerOf(l) && !taken(l, p)) {
          offerTo(l, p, 'date', 'flirt')
          text += ` ${givenOf(p)} asked if you would like to go out sometime.`
        }
      }
      return text + fallout(c)
    }},
  {id: 'seduce', emoji: '🌙', name: 'Seduce', description: 'Make your interest plain.', group: 'Romance', playerAge: [18, Infinity], when: romanceOk,
    tone: 'warm', bond: 8, limit: 1,
    score: {looks: 30, bond: 10, traits: {Impulsive: 10, Outgoing: 4, Introverted: -12, Patient: -4}, taken: -20, memories: {rebuffed: -10}, spread: 30},
    run: c => {
      const {l, p, score} = c
      let text: string
      if (score !== null && score >= 75) {
        if (!partnerOf(l) && !taken(l, p) && p.bond >= 60) {
          offerTo(l, p, 'date', 'seduce')
          text = `${p.name} held your gaze and asked if you would like to see where this goes, properly.`
        } else {
          offerTo(l, p, 'hookup', 'seduce')
          text = `${p.name} grinned, took your hand and suggested the two of you make a night of it.`
        }
      } else if (score !== null && score < 40) {
        p.bond = clamp(p.bond - 6)
        remember(p, 'rebuffed')
        text = `You made your interest plain, and ${p.name} stepped back, polite but clear. It was awkward, and it will be remembered.`
      } else {
        text = `You made your interest plain. ${p.name} was flattered and warm, but not ready to say yes.`
      }
      return text + fallout(c)
    }},
]
