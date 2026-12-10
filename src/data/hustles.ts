import type {Effects, License, Skill} from '../sim/types.ts'

/** A freelance gig, offered in the Earn money popup on the Career page (sim/actions/money.ts). */
export interface Hustle {
  id: string
  name: string
  emoji: string
  description: string
  minAge: number
  maxAge?: number
  /** Pay range in game dollars; a skill adds up to its level / 4 on top. */
  pay: [min: number, max: number]
  skill?: Skill
  /** Up-front cost, such as stock to resell. */
  cost?: number
  /** Chance of being paid at all; on a miss the player gets `miss` instead. */
  chance?: number
  miss?: string
  needsLicense?: License
  /** An asset kind the player must own, such as 'Car'. */
  needsAsset?: string
  minSmarts?: number
  /** Uses per year; default 3. */
  limit?: number
  effects?: Effects
  /** Journal text; {pay} becomes the amount earned. */
  outcome: string
}

export const hustles: Hustle[] = [
  // Babies and toddlers (0–3)
  {id: 'baby-ad', name: 'Audition for a baby food ad', emoji: '👶', description: 'Smile for the camera.', minAge: 0, maxAge: 3, pay: [150, 450], chance: 0.35, limit: 1,
    miss: 'You cried through the whole audition. They went with the baby who didn’t.', effects: {looks: 1}, outcome: 'You got the part! Your parents put {pay} into savings for you.'},
  {id: 'couch-coins', name: 'Search the couch for coins', emoji: '🛋️', description: 'Treasure hides under cushions.', minAge: 1, maxAge: 3, pay: [1, 4], effects: {happiness: 2}, outcome: 'You found {pay} in loose change and one very old cracker.'},
  {id: 'piggy', name: 'Shake the piggy bank for relatives', emoji: '🐷', description: 'Look adorable. Rattle.', minAge: 2, maxAge: 3, pay: [3, 10], effects: {happiness: 2}, outcome: 'Your grandparents couldn’t resist. {pay} went into the piggy bank.'},

  // Early childhood (4–8)
  {id: 'sell-drawings', name: 'Sell drawings to relatives', emoji: '🎨', description: 'Original art, fair prices.', minAge: 4, maxAge: 8, pay: [2, 10], skill: 'art', effects: {happiness: 2}, outcome: 'Your aunt bought your masterpiece for {pay}. It’s on her fridge now.'},
  {id: 'toy-sale', name: 'Hold a yard sale of old toys', emoji: '🧸', description: 'Out with the old.', minAge: 5, maxAge: 8, pay: [10, 40], limit: 1, effects: {happiness: 1}, outcome: 'You sold a box of old toys and made {pay}.'},
  {id: 'cans', name: 'Collect cans for recycling', emoji: '🥫', description: 'Five cents a can adds up.', minAge: 6, maxAge: 8, pay: [3, 12], effects: {karma: 2}, outcome: 'You turned two bags of cans into {pay}.'},
  {id: 'tooth-trade', name: 'Negotiate with the tooth fairy', emoji: '🦷', description: 'Leave a very persuasive note.', minAge: 6, maxAge: 8, pay: [1, 5], limit: 1, chance: 0.6,
    miss: 'The tooth fairy left a note: “Nice try.”', effects: {happiness: 2}, outcome: 'The tooth fairy agreed to {pay}. Your note was very convincing.'},

  // Preteens (9–13)
  {id: 'car-wash', name: 'Wash neighbors’ cars', emoji: '🧽', description: 'Buckets, sponges and a hose.', minAge: 9, maxAge: 13, pay: [10, 25], effects: {discipline: 1, health: 1}, outcome: 'You washed three cars and earned {pay}. You got wetter than the cars.'},
  {id: 'bake-sale', name: 'Sell cookies at a bake sale', emoji: '🍪', description: 'Homemade sells best.', minAge: 9, maxAge: 13, pay: [8, 20], skill: 'crafts', effects: {happiness: 2}, outcome: 'Your cookies sold out and you made {pay}.'},
  {id: 'pet-sit', name: 'Pet-sit for neighbors', emoji: '🐕', description: 'Feed, walk, cuddle, repeat.', minAge: 10, maxAge: 13, pay: [15, 30], effects: {karma: 1, happiness: 2}, outcome: 'The neighbors’ cat tolerated you all weekend. You earned {pay}.'},
  {id: 'sell-game', name: 'Sell an old video game', emoji: '🕹️', description: 'You finished it anyway.', minAge: 9, maxAge: 13, pay: [10, 30], limit: 1, outcome: 'You sold an old game to a classmate for {pay}.'},

  // Teens (14–17)
  {id: 'yard-work', name: 'Rake leaves and shovel snow', emoji: '🍂', description: 'Seasonal work, steady pay.', minAge: 14, maxAge: 17, pay: [15, 40], effects: {health: 2, discipline: 1}, outcome: 'You cleared four driveways and earned {pay}.'},
  {id: 'sneakers', name: 'Resell sneakers online', emoji: '👟', description: 'Buy the drop for $100, sell it for more.', minAge: 14, maxAge: 17, cost: 100, pay: [60, 190], effects: {stress: 2}, outcome: 'You sold the pair for {pay}.'},
  {id: 'dj', name: 'DJ a friend’s party', emoji: '🎧', description: 'Read the room, drop the beat.', minAge: 14, maxAge: 17, pay: [40, 90], skill: 'music', effects: {popularity: 3, happiness: 2}, outcome: 'The dance floor never emptied. You earned {pay}.'},
  {id: 'crafts-online', name: 'Sell crafts online', emoji: '🧵', description: 'Handmade, one of a kind.', minAge: 14, maxAge: 17, pay: [20, 60], skill: 'crafts', outcome: 'Orders came in from three countries. You earned {pay}.'},
  {id: 'event-photos', name: 'Photograph a local event', emoji: '📸', description: 'Birthdays, games and recitals.', minAge: 15, maxAge: 17, pay: [30, 80], skill: 'art', outcome: 'The family loved the photos and paid you {pay}.'},
  {id: 'fix-computers', name: 'Fix computers for neighbors', emoji: '🖥️', description: 'Have you tried turning it off and on?', minAge: 14, maxAge: 17, pay: [30, 70], skill: 'technology', minSmarts: 50, outcome: 'You removed a virus and three toolbars. You earned {pay}.'},

  // Adults (18+)
  {id: 'rideshare', name: 'Drive for a ride-share app', emoji: '🚕', description: 'Your car, your hours.', minAge: 18, pay: [60, 160], needsLicense: 'car', needsAsset: 'Car', effects: {stress: 2}, outcome: 'You drove a dozen riders around town and made {pay}.'},
  {id: 'delivery', name: 'Deliver food', emoji: '🛵', description: 'Hot meals, fast.', minAge: 18, pay: [40, 95], effects: {health: 1, stress: 1}, outcome: 'You made deliveries all evening and earned {pay} in tips and fees.'},
  {id: 'freelance', name: 'Take a freelance project', emoji: '🧑‍💻', description: 'Design, writing or code for a client.', minAge: 18, pay: [80, 320], skill: 'technology', minSmarts: 55, effects: {stress: 3}, outcome: 'The client loved the work and paid {pay}.'},
  {id: 'flea-market', name: 'Sell at a flea market', emoji: '🏷️', description: 'One person’s junk…', minAge: 18, pay: [20, 120], effects: {happiness: 1}, outcome: 'You sold most of your table and went home with {pay}.'},
  {id: 'trivia', name: 'Enter a trivia night', emoji: '🧠', description: 'Cash prize for the winning team.', minAge: 18, pay: [50, 150], chance: 0.3, limit: 1,
    miss: 'Your team came second. Nobody knew the capital of Burkina Faso.', effects: {happiness: 3}, outcome: 'Your team won trivia night and took home {pay}.'},
]
