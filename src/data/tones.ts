/** The feel of a life's story, chosen at the start and changeable from the game menu. */
export const tones = ['Standard', 'Gentle', 'Harsh', 'Eventful', 'Quiet'] as const
export type Tone = (typeof tones)[number]

export interface ToneKnobs {
  description: string
  emoji: string
  /** Multiplies the chance of every career setback. */
  setbacks: number
  /** Multiplies the weight of hopeful stories and divides the weight of hard ones. */
  mood: number
  /** How fast tension builds and how strongly it favours dramatic stories. */
  swing: number
  /** Yearly chance of a second story. */
  second: number
  /** Multiplies the weight of stories about the player's own people. */
  personal: number
  /** Multiplies how many world events start each year. */
  world: number
  /** Multiplies the chance that a harmful world event involves the player's country. */
  homeHarm: number
  /** Multiplies how often people come to the player with a moment of their own. */
  moments: number
}

export const toneKnobs: Record<Tone, ToneKnobs> = {
  Standard: {description: 'Ups and downs in fair measure', emoji: '⚖️', setbacks: 1, mood: 1, swing: 1, second: 0.1, personal: 1, world: 1, homeHarm: 1, moments: 1},
  Gentle: {description: 'Fewer setbacks, more hopeful moments', emoji: '🌤️', setbacks: 0.5, mood: 1.6, swing: 0.8, second: 0.1, personal: 1, world: 1, homeHarm: 0.5, moments: 1},
  Harsh: {description: 'Setbacks are common and hit harder', emoji: '⛈️', setbacks: 1.6, mood: 0.6, swing: 1.2, second: 0.1, personal: 1, world: 1, homeHarm: 2, moments: 1},
  Eventful: {description: 'More happens, with big swings', emoji: '🎢', setbacks: 1.2, mood: 1, swing: 1.6, second: 0.45, personal: 1, world: 1.4, homeHarm: 1, moments: 1.3},
  Quiet: {description: 'Fewer upheavals, more about your people', emoji: '🍃', setbacks: 0.6, mood: 1.2, swing: 0.5, second: 0, personal: 2, world: 0.6, homeHarm: 1, moments: 0.5},
}
