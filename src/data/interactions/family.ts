// What the player can do with siblings and with the relatives who raise them.
import {applyEffects, transfer} from '../../sim/effects.ts'
import {remember} from '../../sim/cast.ts'
import {formatMoney} from '../../sim/queries.ts'
import {clamp} from '../../sim/random.ts'
import {bestSkill, oldStory, teachSkill} from '../../sim/actions/people.ts'
import {partnerRoles} from '../../sim/people.ts'
import {from} from './everyone.ts'
import type {Person, Role} from '../../sim/types.ts'
import type {InteractionEntry} from './types.ts'

const siblings = ['Sibling', 'Half-sibling', 'Stepsibling'] as const
const parents = ['Mother', 'Father', 'Parent', 'Stepparent'] as const
const grandparents = ['Grandparent', 'Great-grandparent'] as const
const isGrand = (p: Person) => (grandparents as readonly Role[]).includes(p.role)
const children = ['Child', 'Grandchild'] as const

export const family: InteractionEntry[] = [
  {id: 'play-sibling', emoji: '🧸', name: 'Play together', description: 'Build a fort, invent a game.', group: 'Family',
    roles: siblings, playerAge: from(3), tone: 'warm', bond: 8,
    texts: {
      low: 'You and {first} could not agree on the rules, and the game fell apart.',
      middle: 'You and {first} built a lopsided fort and played in it until it fell down.',
      high: 'You and {first} invented a game so good you argued only about whose turn it was to play it again.',
    }},
  {id: 'prank', emoji: '😜', name: 'Prank them', description: 'Harmless. Probably.', group: 'Family',
    roles: siblings, playerAge: from(3), personAge: from(5), tone: 'hostile', bond: -4, effects: {happiness: 4},
    texts: {
      low: 'You hid a rubber spider in {first}\'s cereal. {They} spotted it at once and was not fooled.',
      middle: 'You hid a rubber spider in {first}\'s cereal. The scream was worth it.',
      high: 'You hid a rubber spider in {first}\'s cereal, then another in the shoes. The screaming went on for a week.',
    }},
  {id: 'ask', emoji: '💸', name: l => l.age < 18 ? 'Ask for pocket money' : 'Ask for money', description: 'A close relative may help.', group: 'Family',
    roles: ['Mother', 'Father', 'Grandparent', 'Stepparent', 'Partner', 'Spouse'], playerAge: from(5), tone: 'warm', bond: -3,
    // A partner is asked only between adults; pocket money comes from parents and grandparents.
    when: (l, p) => !partnerRoles.includes(p.role) || (l.age >= 18 && p.age >= 18),
    run: ({l, p, score}) => {
      // Nothing below a score of 40; up to 30 for each step of their wealth at 100.
      // Children get 30% of that.
      const gift = score! < 40 ? 0 : Math.round(30 * (p.wealth + 1) * (score! - 40) / 60 * (l.age < 18 ? 0.3 : 1))
      if (!gift) return `${p.name} declined this time.`
      transfer(l, gift, 'Family gift')
      return `${p.name} gave you ${formatMoney(l, gift)}.`
    }},
  {id: 'my-day', emoji: '🎒', name: 'Tell them about your day', description: 'Everything that happened, in no order.', group: 'Family',
    roles: parents, playerAge: [5, 17], tone: 'warm', bond: 6, effects: {happiness: 2},
    texts: {
      low: 'You started telling {first} about your day, but {they} was distracted and only half listened.',
      middle: 'You told {first} about your day, from breakfast to bedtime. {They} listened to every bit.',
      high: 'You told {first} all about your day, and {they} laughed in the right places and asked for more.',
    }},
  {id: 'chores', emoji: '🧹', name: (_, p) => isGrand(p) ? 'Help with chores' : 'Help around the house',
    description: 'Many hands make light work.', group: 'Family', roles: [...parents, ...grandparents],
    when: (l, p) => isGrand(p) ? l.age >= 8 : l.age >= 6 && l.age <= 17,
    tone: 'warm', bond: 6, effects: {discipline: 1},
    texts: {
      low: 'You helped {first} with the chores, but you rushed it, and {they} had to do some of it again.',
      middle: 'You helped {first} with the chores. The work went quickly with two.',
      high: 'You helped {first} with every chore and did it all well. {They} said you were a real help.',
    }},
  {id: 'ask-advice', emoji: '🧭', name: 'Ask for advice', description: 'They have seen a lot more than you have.', group: 'Relationships',
    roles: [...parents, ...grandparents, 'Friend'], playerAge: from(8), tone: 'warm', bond: 5, score: {traits: {Patient: 8, Ambitious: 4}},
    texts: {
      low: 'You asked {first} for advice, but {they} had little to offer, and it only left you more unsure.',
      middle: '{first} thought it over and gave you some sound advice.',
      high: '{first} listened closely and gave you exactly the advice you needed. You left feeling steadier.',
    },
    run: ({l, band}) => {
      if (band === 'high') applyEffects(l, {stress: -4})
    }},
  {id: 'bedtime-story', emoji: '📚', name: 'Read a bedtime story', description: 'One more page, then lights out.', group: 'Family',
    roles: children, playerAge: from(18), personAge: [0, 7], tone: 'warm', bond: 8, effects: {happiness: 2},
    texts: {
      low: 'You read {first} a bedtime story, but {they} was too restless to settle and the story went unfinished.',
      middle: 'You read {first} a bedtime story, and {they} fell asleep before the end.',
      high: 'You read {first} a bedtime story with all the voices. {They} asked for it again tomorrow, and fell asleep smiling.',
    }},
  {id: 'homework', emoji: '✏️', name: 'Help with homework', description: 'Sit with them until it makes sense.', group: 'Family',
    roles: children, playerAge: from(18), personAge: [5, 17], tone: 'warm', bond: 6,
    texts: {
      low: 'You tried to help {first} with homework, but you ended up arguing over the answers.',
      middle: 'You sat with {first} until the homework was done.',
      high: 'You helped {first} work through the homework, and something finally clicked for {them}.',
    },
    run: ({p, strength}) => {
      p.stats.smarts = clamp(p.stats.smarts + Math.round(2 * strength))
    }},
  {id: 'teach', emoji: '🎓', name: 'Teach them something', description: 'Pass on a little of what you know best.', group: 'Family',
    roles: children, playerAge: from(18), personAge: from(5), when: l => (l.skills[bestSkill(l)!] ?? 0) >= 30, tone: 'warm', bond: 5,
    run: ({l, p, strength}) => teachSkill(l, p, strength)},
  {id: 'set-rule', emoji: '📏', name: 'Set a rule', description: 'They will grumble now and thank you later.', group: 'Family',
    roles: children, playerAge: from(18), personAge: [5, 17], tone: 'hostile', bond: -6,
    texts: {
      low: 'You set a rule for {first}, and {they} ignored it. It will take more than that.',
      middle: 'You set a rule for {first}. {They} grumbled, but kept to it.',
      high: 'You set a firm rule for {first}. {They} was furious, and stuck to it all the same.',
    },
    run: ({p, strength}) => {
      p.stats.discipline = clamp(p.stats.discipline + Math.round(4 * strength))
    }},
  {id: 'tease', emoji: '😝', name: 'Tease them', description: 'A little too much, but it is funny.', group: 'Family',
    roles: siblings, playerAge: from(5), personAge: from(5), tone: 'hostile', bond: -5, effects: {happiness: 3},
    texts: {
      low: 'You teased {first}, and {they} just shrugged. The joke died on the spot.',
      middle: 'You teased {first} until {they} was cross. You could not stop laughing.',
      high: 'You teased {first} about everything you could think of. You laughed until it hurt, and {they} stomped off.',
    }},
  {id: 'share-secret', emoji: '🤐', name: 'Share a secret', description: 'Just between the two of you.', group: 'Family',
    roles: siblings, playerAge: from(8), personAge: from(5), tone: 'warm', bond: 8,
    texts: {
      low: 'You told {first} a secret, and by dinner {they} had told someone else.',
      middle: 'You told {first} a secret, and {they} promised to keep it.',
      high: 'You told {first} a secret, and {they} told one back. It is a bond between you now.',
    },
    run: ({p, band}) => {
      if (band === 'low') remember(p, 'leaked')
    }},
  {id: 'old-days', emoji: '📜', name: 'Ask about the old days', description: 'They have stories from long before you.', group: 'Family',
    roles: grandparents, playerAge: from(6), tone: 'warm', bond: 7, score: {traits: {Curious: 8}},
    texts: {
      low: 'You asked {first} about the old days, but {they} could not remember much, and wandered off the point.',
      middle: '{first} told you a few stories about the old days. They were pleasant, if a little long.',
      high: '{first} told you the best of the old days, and you listened for hours.',
    },
    run: ({l, p, band}) => {
      if (band === 'high') return oldStory(l, p)
    }},
]
