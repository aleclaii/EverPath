// Things to give people. Prices are game dollars. `likes` names what makes a gift fit someone: an aim family
// (career, craft, money, family, fame, place, cause, learning, lifestyle), an aim id, a skill or a personality.
// What a person likes is worked out in src/sim/gifts.ts.
export type GiftTier = 'free' | 'small' | 'medium' | 'big' | 'splurge'

export interface Gift {
  id: string
  /** Sentence case, with its article: "A hand-drawn card". */
  name: string
  emoji: string
  tier: GiftTier
  price: number
  likes: string[]
  minAge?: number
  maxAge?: number
}

export const giftTiers: GiftTier[] = ['free', 'small', 'medium', 'big', 'splurge']

/** The bond a gift of each tier is worth at full strength (a score of 75). */
export const tierBond: Record<GiftTier, number> = {free: 6, small: 8, medium: 10, big: 12, splurge: 14}

export const gifts: Gift[] = [
  // Free: your time and your hands.
  {id: 'hug', name: 'A big, long hug', emoji: '🤗', tier: 'free', price: 0, likes: ['family', 'Compassionate']},
  {id: 'song', name: 'A song you made up for them', emoji: '🎶', tier: 'free', price: 0, likes: ['music', 'performance', 'fame', 'Outgoing'], maxAge: 12},
  {id: 'card', name: 'A hand-drawn card', emoji: '💌', tier: 'free', price: 0, likes: ['art', 'family', 'Generous'], minAge: 3},
  {id: 'afternoon', name: 'A whole afternoon of your time', emoji: '⏳', tier: 'free', price: 0, likes: ['family', 'lifestyle', 'Patient'], minAge: 5},
  {id: 'letter', name: 'A heartfelt letter', emoji: '✉️', tier: 'free', price: 0, likes: ['writing', 'learning', 'Introverted'], minAge: 10},
  {id: 'chores', name: 'A day of helping out', emoji: '🧹', tier: 'free', price: 0, likes: ['cause', 'Generous', 'Patient'], minAge: 8},
  {id: 'story', name: 'A story told just for them', emoji: '📖', tier: 'free', price: 0, likes: ['writing', 'Curious', 'Introverted']},
  // Small, $5 to $30.
  {id: 'rattle', name: 'A soft rattle', emoji: '🪇', tier: 'small', price: 8, likes: ['family'], maxAge: 3},
  {id: 'picture-book', name: 'A picture book', emoji: '📚', tier: 'small', price: 12, likes: ['learning', 'writing', 'Curious'], maxAge: 9},
  {id: 'bubbles', name: 'A bottle of bubbles', emoji: '🫧', tier: 'small', price: 5, likes: ['lifestyle', 'Impulsive', 'Outgoing'], maxAge: 10},
  {id: 'sticker-pack', name: 'A pack of shiny stickers', emoji: '⭐', tier: 'small', price: 6, likes: ['art', 'Impulsive'], minAge: 3, maxAge: 12},
  {id: 'chocolates', name: 'A box of chocolates', emoji: '🍫', tier: 'small', price: 18, likes: ['lifestyle', 'good-times', 'Generous'], minAge: 4},
  {id: 'houseplant', name: 'A little potted plant', emoji: '🪴', tier: 'small', price: 14, likes: ['lifestyle', 'simple-life', 'animals', 'Patient'], minAge: 8},
  {id: 'paperback', name: 'A well-loved paperback', emoji: '📕', tier: 'small', price: 10, likes: ['writing', 'learning', 'scholar', 'Introverted'], minAge: 10},
  {id: 'mixtape', name: 'A playlist burned onto a disc', emoji: '💿', tier: 'small', price: 7, likes: ['music', 'performance', 'Outgoing'], minAge: 11},
  {id: 'tea', name: 'A tin of good tea', emoji: '🍵', tier: 'small', price: 16, likes: ['simple-life', 'lifestyle', 'Patient'], minAge: 16},
  {id: 'wildflowers', name: 'A bunch of wildflowers', emoji: '💐', tier: 'small', price: 9, likes: ['family', 'quiet-country', 'Compassionate']},
  // Medium, $35 to $150.
  {id: 'stacking-cups', name: 'A set of stacking cups', emoji: '🥤', tier: 'medium', price: 35, likes: ['family'], maxAge: 4},
  {id: 'knit-blanket', name: 'A knitted blanket', emoji: '🧶', tier: 'medium', price: 60, likes: ['crafts', 'family', 'simple-life', 'Compassionate'], maxAge: 6},
  {id: 'building-blocks', name: 'A tub of building blocks', emoji: '🧱', tier: 'medium', price: 45, likes: ['crafts', 'technology', 'Curious'], minAge: 2, maxAge: 10},
  {id: 'paint-set', name: 'A box of paints and brushes', emoji: '🎨', tier: 'medium', price: 55, likes: ['art', 'creative-work', 'Curious'], minAge: 4},
  {id: 'football', name: 'A proper leather ball', emoji: '⚽', tier: 'medium', price: 40, likes: ['athletics', 'sports-title', 'Outgoing'], minAge: 4, maxAge: 40},
  {id: 'board-game', name: 'A big board game', emoji: '🎲', tier: 'medium', price: 50, likes: ['good-times', 'family', 'Outgoing', 'Curious'], minAge: 6},
  {id: 'science-kit', name: 'A kitchen science kit', emoji: '🧪', tier: 'medium', price: 65, likes: ['science', 'scholar', 'learning', 'Curious'], minAge: 7, maxAge: 17},
  {id: 'headphones', name: 'A good pair of headphones', emoji: '🎧', tier: 'medium', price: 110, likes: ['music', 'technology', 'Introverted'], minAge: 11},
  {id: 'photo-frame', name: 'A framed photo of you both', emoji: '🖼️', tier: 'medium', price: 38, likes: ['family', 'be-remembered', 'Compassionate'], minAge: 6},
  {id: 'cookbook', name: 'A cookbook with notes in the margin', emoji: '🍳', tier: 'medium', price: 42, likes: ['lifestyle', 'crafts', 'Generous'], minAge: 14},
  {id: 'scarf', name: 'A hand-woven scarf', emoji: '🧣', tier: 'medium', price: 70, likes: ['crafts', 'simple-life', 'Patient'], minAge: 8},
  {id: 'fountain-pen', name: 'A fountain pen and a journal', emoji: '🖋️', tier: 'medium', price: 95, likes: ['writing', 'career', 'learning', 'Ambitious'], minAge: 12},
  {id: 'dinner-out', name: 'A dinner at a nice restaurant', emoji: '🍽️', tier: 'medium', price: 120, likes: ['lifestyle', 'good-times', 'Outgoing'], minAge: 14},
  {id: 'garden-tools', name: 'A set of garden tools', emoji: '🌱', tier: 'medium', price: 85, likes: ['quiet-country', 'simple-life', 'animals', 'Patient'], minAge: 14},
  {id: 'tickets', name: 'Two tickets to a show', emoji: '🎟️', tier: 'medium', price: 90, likes: ['performance', 'music', 'fame', 'Outgoing'], minAge: 10},
  // Big, $180 to $700.
  {id: 'tricycle', name: 'A first tricycle', emoji: '🚲', tier: 'big', price: 190, likes: ['athletics', 'family'], minAge: 1, maxAge: 5},
  {id: 'rocking-horse', name: 'A wooden rocking horse', emoji: '🐴', tier: 'big', price: 220, likes: ['family', 'crafts', 'animals'], maxAge: 6},
  {id: 'bicycle', name: 'A sturdy bicycle', emoji: '🚴', tier: 'big', price: 350, likes: ['athletics', 'see-the-world', 'Impulsive'], minAge: 6},
  {id: 'telescope', name: 'A telescope for the night sky', emoji: '🔭', tier: 'big', price: 320, likes: ['science', 'scholar', 'learning', 'Curious'], minAge: 8},
  {id: 'easel', name: 'A real easel and a set of oils', emoji: '🖌️', tier: 'big', price: 260, likes: ['art', 'creative-work', 'craft'], minAge: 10},
  {id: 'boots', name: 'A pair of sturdy walking boots', emoji: '🥾', tier: 'big', price: 200, likes: ['athletics', 'quiet-country', 'see-the-world', 'Impulsive'], minAge: 12},
  {id: 'sewing-machine', name: 'A sewing machine', emoji: '🪡', tier: 'big', price: 380, likes: ['crafts', 'craft', 'Patient'], minAge: 14},
  {id: 'reading-chair', name: 'A deep, comfortable reading chair', emoji: '🪑', tier: 'big', price: 450, likes: ['simple-life', 'learning', 'writing', 'Introverted'], minAge: 18},
  {id: 'weekend-away', name: 'A weekend away', emoji: '🧳', tier: 'big', price: 600, likes: ['place', 'lifestyle', 'see-the-world', 'good-times'], minAge: 16},
  {id: 'drum-kit', name: 'A starter drum kit', emoji: '🥁', tier: 'big', price: 400, likes: ['music', 'performance', 'Impulsive'], minAge: 9, maxAge: 40},
  // Splurge, $800 to $2,500.
  {id: 'playhouse', name: 'A hand-built wooden playhouse', emoji: '🏡', tier: 'splurge', price: 900, likes: ['family', 'crafts', 'animals'], maxAge: 10},
  {id: 'future-fund', name: 'A fund started in their name', emoji: '🐷', tier: 'splurge', price: 1000, likes: ['money', 'fortune', 'a-home', 'Ambitious']},
  {id: 'custom-bike', name: 'A custom-built racing bike', emoji: '🏁', tier: 'splurge', price: 850, likes: ['athletics', 'sports-title', 'Impulsive'], minAge: 6},
  {id: 'instrument', name: 'A fine, well-made instrument', emoji: '🎻', tier: 'splurge', price: 1200, likes: ['music', 'performance', 'fame'], minAge: 8},
  {id: 'laptop', name: 'A top-of-the-line laptop', emoji: '💻', tier: 'splurge', price: 1800, likes: ['technology', 'career', 'learning', 'Ambitious'], minAge: 12},
  {id: 'trip', name: 'A trip for two somewhere far away', emoji: '✈️', tier: 'splurge', price: 2200, likes: ['place', 'see-the-world', 'live-abroad', 'languages', 'Impulsive'], minAge: 16},
  {id: 'garden-makeover', name: 'A garden makeover', emoji: '🌳', tier: 'splurge', price: 1500, likes: ['quiet-country', 'simple-life', 'a-home', 'Patient'], minAge: 25},
]
