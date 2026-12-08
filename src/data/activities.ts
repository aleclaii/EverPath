import type {Effects, Skill} from '../sim/types.ts'

export interface Activity {
  id: string
  name: string
  description: string
  icon: string
  emoji: string
  group: string
  minAge: number
  maxAge?: number
  cost: number
  effects: Effects
  skills?: Partial<Record<Skill, number>>
  /** A childhood first (data/milestones.ts) the player needs, such as riding a bike. */
  needs?: string
  /** Money earned, recorded under the activity's name. */
  pay?: number
  /** Change to school grades, for students. */
  grades?: number
  /** Journal text; defaults to "You made time to …". */
  outcome?: string
}

export const activities: Activity[] = [
  // Little ones
  {id: 'toys', name: 'Play with toys', description: 'Stack, shake and chew everything.', emoji: '🧸', icon: 'game', group: 'Leisure', minAge: 0, maxAge: 4, cost: 0, effects: {happiness: 4, smarts: 1}},
  {id: 'blocks', name: 'Build with blocks', description: 'Make the tallest tower in the house.', emoji: '🧱', icon: 'shop', group: 'Creative', minAge: 1, maxAge: 9, cost: 0, effects: {smarts: 2, happiness: 2}, skills: {crafts: 3}},
  {id: 'draw', name: 'Draw a picture', description: 'Crayons, markers or paint.', emoji: '🖍️', icon: 'star', group: 'Creative', minAge: 2, cost: 0, effects: {happiness: 2, stress: -1}, skills: {art: 4}},
  {id: 'cartoons', name: 'Watch cartoons', description: 'One more episode.', emoji: '📺', icon: 'film', group: 'Leisure', minAge: 2, maxAge: 12, cost: 0, effects: {happiness: 4, smarts: -1}},
  {id: 'playground', name: 'Go to the playground', description: 'Swings, slides and new faces.', emoji: '🛝', icon: 'sun', group: 'Wellbeing', minAge: 2, maxAge: 11, cost: 0, effects: {health: 3, happiness: 3, popularity: 1}},
  // Everyone
  {id: 'walk', name: 'Go for a walk', description: 'Take the scenic route.', emoji: '🚶', icon: 'tree', group: 'Wellbeing', minAge: 3, cost: 0, effects: {health: 3, happiness: 2, stress: -2}},
  {id: 'read', name: 'Read a book', description: 'Get lost between the pages.', emoji: '📖', icon: 'book', group: 'Learning', minAge: 3, cost: 0, effects: {smarts: 4, stress: -2}, skills: {writing: 1}, outcome: 'You finished a book and came away with a new idea.'},
  {id: 'library', name: 'Visit the library', description: 'Borrow a stack of books.', emoji: '📚', icon: 'book', group: 'Learning', minAge: 4, cost: 0, effects: {smarts: 3}, skills: {writing: 2}},
  {id: 'meditate', name: 'Meditate', description: 'Set aside a quiet moment.', emoji: '🕯️', icon: 'flower', group: 'Wellbeing', minAge: 8, cost: 0, effects: {stress: -7, discipline: 2}},
  {id: 'play', name: 'Play a game', description: 'Make a little room for fun.', emoji: '🎲', icon: 'game', group: 'Leisure', minAge: 0, cost: 0, effects: {happiness: 4}},
  {id: 'music', name: 'Make music', description: 'Practice a tune of your own.', emoji: '🎵', icon: 'music', group: 'Creative', minAge: 5, cost: 0, effects: {happiness: 3, discipline: 2}, skills: {music: 2}},
  {id: 'instrument', name: 'Practice an instrument', description: 'Scales first, then the fun part.', emoji: '🎹', icon: 'music', group: 'Creative', minAge: 5, cost: 0, effects: {discipline: 3}, skills: {music: 5}},
  {id: 'bake', name: 'Bake with family', description: 'Someone has to lick the spoon.', emoji: '🧁', icon: 'heart', group: 'Creative', minAge: 5, maxAge: 17, cost: 0, effects: {happiness: 3}, skills: {crafts: 3}},
  {id: 'bike', name: 'Ride your bike', description: 'Loop the neighborhood.', emoji: '🚲', icon: 'sun', group: 'Wellbeing', minAge: 5, cost: 0, needs: 'bike', effects: {health: 4, happiness: 2}, skills: {athletics: 2}},
  {id: 'videogames', name: 'Play video games', description: 'Just one more level.', emoji: '🎮', icon: 'game', group: 'Leisure', minAge: 6, cost: 0, effects: {happiness: 4, stress: -3, health: -1}, skills: {technology: 2}},
  {id: 'diary', name: 'Write in a diary', description: 'Put the day into words.', emoji: '📔', icon: 'book', group: 'Creative', minAge: 7, cost: 0, effects: {stress: -4, happiness: 1}, skills: {writing: 3}},
  {id: 'language', name: 'Practice a language', description: 'Flashcards and bad accents.', emoji: '🗣️', icon: 'travel', group: 'Learning', minAge: 8, cost: 0, effects: {smarts: 2}, skills: {languages: 5}},
  {id: 'code', name: 'Learn to code', description: 'Make the computer do something new.', emoji: '💻', icon: 'grad', group: 'Learning', minAge: 9, cost: 0, effects: {smarts: 3, discipline: 1}, skills: {technology: 5}},
  {id: 'skate', name: 'Go skateboarding', description: 'Practice a new trick at the park.', emoji: '🛹', icon: 'fitness', group: 'Wellbeing', minAge: 9, cost: 0, effects: {health: 3, happiness: 3, popularity: 1}, skills: {athletics: 3}},
  {id: 'volunteer', name: 'Volunteer', description: 'Lend a hand in your neighborhood.', emoji: '🤝', icon: 'heart', group: 'Community', minAge: 12, cost: 0, effects: {karma: 6, happiness: 2}, skills: {leadership: 2}},
  {id: 'film', name: 'See a film', description: 'Catch the evening screening.', emoji: '🎬', icon: 'film', group: 'Leisure', minAge: 12, cost: 12, effects: {happiness: 5, stress: -2}},
  {id: 'social', name: 'Scroll social media', description: 'See what everyone is up to.', emoji: '📱', icon: 'people', group: 'Leisure', minAge: 12, cost: 0, effects: {happiness: 2, stress: 3, popularity: 2}},
  {id: 'gym', name: 'Go to the gym', description: 'Work on strength and stamina.', emoji: '🏋️', icon: 'fitness', group: 'Wellbeing', minAge: 14, cost: 15, effects: {health: 5, looks: 2, stress: -2}, skills: {athletics: 2}},
  {id: 'course', name: 'Take a short course', description: 'Learn a new practical skill.', emoji: '🎓', icon: 'grad', group: 'Learning', minAge: 16, cost: 90, effects: {smarts: 6, discipline: 4}},
  {id: 'vacation', name: 'Take a vacation', description: 'Spend a week exploring somewhere new.', emoji: '🏖️', icon: 'travel', group: 'Leisure', minAge: 18, cost: 650, effects: {happiness: 9, stress: -10}},

  // Babies and toddlers (0–3)
  {id: 'peekaboo', name: 'Play peekaboo', description: 'Now you see them, now you don’t.', icon: 'game', emoji: '🙈', group: 'Leisure', minAge: 0, maxAge: 3, cost: 0, effects: {happiness: 4, smarts: 1}, outcome: 'Every reveal got a bigger giggle.'},
  {id: 'bath', name: 'Splash in the bath', description: 'Rubber ducks and bubbles.', icon: 'heart', emoji: '🛁', group: 'Wellbeing', minAge: 0, maxAge: 3, cost: 0, effects: {happiness: 4, health: 2, stress: -2}, outcome: 'More water ended up on the floor than in the tub.'},
  {id: 'stroller', name: 'Go for a stroller ride', description: 'Watch the world roll by.', icon: 'tree', emoji: '🍃', group: 'Wellbeing', minAge: 0, maxAge: 3, cost: 0, effects: {health: 2, happiness: 3, stress: -3}, outcome: 'You pointed at every dog and fell asleep halfway home.'},
  {id: 'sandbox', name: 'Dig in the sandbox', description: 'Buckets, spades and sandcastles.', icon: 'sun', emoji: '🪣', group: 'Creative', minAge: 1, maxAge: 3, cost: 0, effects: {happiness: 3, health: 1}, skills: {crafts: 2}, outcome: 'You built a lumpy castle and only ate a little sand.'},
  {id: 'rhymes', name: 'Sing nursery rhymes', description: 'Clap along to the old favorites.', icon: 'music', emoji: '🎶', group: 'Learning', minAge: 1, maxAge: 3, cost: 0, effects: {happiness: 3, smarts: 2}, skills: {music: 2, languages: 1}, outcome: 'You knew most of the words and made up the rest.'},

  // Early childhood (4–8); the garden and puzzles stay available
  {id: 'garden', name: 'Help in the garden', description: 'Plant seeds and pull weeds.', icon: 'flower', emoji: '🌱', group: 'Wellbeing', minAge: 4, cost: 0, effects: {health: 2, happiness: 2, karma: 1}, skills: {crafts: 2, science: 1}, outcome: 'You planted seeds and checked on them every hour.'},
  {id: 'puzzle', name: 'Do a jigsaw puzzle', description: 'Edges first.', icon: 'star', emoji: '🧩', group: 'Learning', minAge: 4, cost: 0, effects: {smarts: 3, discipline: 2, stress: -1}, outcome: 'The last piece clicked into place.'},
  {id: 'dressup', name: 'Play dress-up', description: 'Capes, crowns and costumes.', icon: 'star', emoji: '👑', group: 'Creative', minAge: 4, maxAge: 8, cost: 0, effects: {happiness: 4}, skills: {performance: 3}, outcome: 'You were a pirate, a doctor and a dragon before lunch.'},
  {id: 'fort', name: 'Build a blanket fort', description: 'Every cushion in the house.', icon: 'shop', emoji: '🏰', group: 'Leisure', minAge: 4, maxAge: 8, cost: 0, effects: {happiness: 5, stress: -2}, skills: {crafts: 2}, outcome: 'The fort held until someone needed the couch back.'},
  {id: 'tag', name: 'Play tag', description: 'You’re it!', icon: 'sun', emoji: '🏃', group: 'Wellbeing', minAge: 4, maxAge: 8, cost: 0, effects: {health: 3, happiness: 3, popularity: 1}, skills: {athletics: 2}, outcome: 'You were it for most of the game and didn’t mind one bit.'},

  // Preteens (9–13); experiments, chess, swimming and cooking stay available
  {id: 'experiment', name: 'Do a science experiment', description: 'Baking soda, vinegar and goggles.', icon: 'grad', emoji: '🧪', group: 'Learning', minAge: 9, cost: 0, effects: {smarts: 4}, skills: {science: 5}, outcome: 'Your volcano erupted, mostly where it was supposed to.'},
  {id: 'chess', name: 'Play chess', description: 'Think three moves ahead.', icon: 'game', emoji: '♟️', group: 'Learning', minAge: 9, cost: 0, effects: {smarts: 3, discipline: 2}, skills: {science: 1}, outcome: 'You lost twice, then spotted a checkmate nobody saw coming.'},
  {id: 'laps', name: 'Swim laps', description: 'Lane three is yours.', icon: 'fitness', emoji: '🏊', group: 'Wellbeing', minAge: 9, cost: 0, needs: 'swim', effects: {health: 5, stress: -2}, skills: {athletics: 3}, outcome: 'You swam laps until your fingers wrinkled.'},
  {id: 'cook', name: 'Cook a meal', description: 'Follow a recipe, mostly.', icon: 'heart', emoji: '🍳', group: 'Creative', minAge: 9, cost: 0, effects: {health: 1, happiness: 2, discipline: 1}, skills: {crafts: 3}, outcome: 'Dinner was a little burnt, and everyone still had seconds.'},
  {id: 'treehouse', name: 'Build a treehouse', description: 'Planks, nails and a secret password.', icon: 'tree', emoji: '🌲', group: 'Creative', minAge: 9, maxAge: 13, cost: 0, effects: {happiness: 3}, skills: {crafts: 4}, outcome: 'It’s crooked, it creaks, and it’s the best hideout around.'},
  {id: 'cards', name: 'Trade collectible cards', description: 'Got, got, need.', icon: 'ticket', emoji: '🃏', group: 'Leisure', minAge: 9, maxAge: 13, cost: 0, effects: {happiness: 3, popularity: 2}, outcome: 'You traded two doubles for the card you’ve wanted all year.'},
  {id: 'sleepover', name: 'Have a sleepover', description: 'Snacks, stories and no sleep.', icon: 'people', emoji: '🛏️', group: 'Leisure', minAge: 9, maxAge: 13, cost: 0, effects: {happiness: 5, popularity: 2, health: -1}, outcome: 'Nobody slept, and everyone agreed it was perfect.'},
  {id: 'lemonade', name: 'Run a lemonade stand', description: 'Fifty cents a cup.', icon: 'coins', emoji: '🍋', group: 'Community', minAge: 9, maxAge: 13, cost: 0, pay: 15, effects: {discipline: 1}, skills: {leadership: 2}, outcome: 'You sold out by noon and kept most of the profits.'},

  // Teens (14–17); the first ten stay available
  {id: 'run', name: 'Go for a run', description: 'Lace up and clear your head.', icon: 'fitness', emoji: '👟', group: 'Wellbeing', minAge: 14, cost: 0, effects: {health: 5, stress: -3, looks: 1}, skills: {athletics: 2}, outcome: 'You ran farther than last time.'},
  {id: 'yoga', name: 'Do yoga', description: 'Stretch, breathe, hold.', icon: 'flower', emoji: '🧘', group: 'Wellbeing', minAge: 14, cost: 0, effects: {health: 2, stress: -5, discipline: 1}, outcome: 'You held the pose and let the week go.'},
  {id: 'hike', name: 'Go hiking', description: 'Find a trail and a view.', icon: 'tree', emoji: '🥾', group: 'Wellbeing', minAge: 14, cost: 0, effects: {health: 4, happiness: 3, stress: -4}, outcome: 'The view at the top was worth every step.'},
  {id: 'haircut', name: 'Get a new haircut', description: 'Time for a change.', icon: 'star', emoji: '💇', group: 'Wellbeing', minAge: 14, cost: 25, effects: {looks: 4, happiness: 2}, outcome: 'You barely recognized yourself, in a good way.'},
  {id: 'photos', name: 'Take photos', description: 'Find the light.', icon: 'star', emoji: '📷', group: 'Creative', minAge: 14, cost: 0, effects: {happiness: 2}, skills: {art: 4}, outcome: 'One shot came out better than you hoped.'},
  {id: 'story', name: 'Write a short story', description: 'Beginning, middle and a twist.', icon: 'book', emoji: '✍️', group: 'Creative', minAge: 14, cost: 0, effects: {happiness: 1, discipline: 1}, skills: {writing: 5}, outcome: 'You finished a story and only rewrote the ending twice.'},
  {id: 'podcast', name: 'Listen to a podcast', description: 'Learn something on the way.', icon: 'mic', emoji: '🎧', group: 'Learning', minAge: 14, cost: 0, effects: {smarts: 2, stress: -1}, outcome: 'You picked up a fact you’ll be repeating for weeks.'},
  {id: 'news', name: 'Read the news', description: 'Catch up on the world.', icon: 'book', emoji: '📰', group: 'Learning', minAge: 14, cost: 0, effects: {smarts: 3, stress: 2}, outcome: 'You caught up on the world and have opinions now.'},
  {id: 'thrift', name: 'Go thrift shopping', description: 'One person’s old jacket…', icon: 'bag', emoji: '🛍️', group: 'Leisure', minAge: 14, cost: 20, effects: {looks: 2, happiness: 3}, outcome: 'You found a jacket nobody else will have.'},
  {id: 'concert', name: 'Go to a concert', description: 'Front row if you’re early.', icon: 'music', emoji: '🎤', group: 'Leisure', minAge: 14, cost: 45, effects: {happiness: 7, stress: -3, popularity: 1}, outcome: 'You sang every word and lost your voice.'},
  {id: 'cram', name: 'Pull an all-nighter', description: 'Cram for tomorrow’s test.', icon: 'grad', emoji: '🌙', group: 'Learning', minAge: 14, maxAge: 17, cost: 0, grades: 4, effects: {smarts: 2, health: -3, stress: 5}, outcome: 'You knew the answers, if only you could keep your eyes open.'},
  {id: 'entrance', name: 'Prepare for entrance exams', description: 'Practice papers and timers.', icon: 'grad', emoji: '📝', group: 'Learning', minAge: 15, maxAge: 17, cost: 0, grades: 2, effects: {smarts: 4, discipline: 3, stress: 3}, outcome: 'Your practice scores are climbing.'},
  {id: 'mall', name: 'Hang out at the mall', description: 'Food court, then nowhere in particular.', icon: 'bag', emoji: '🏬', group: 'Leisure', minAge: 14, maxAge: 17, cost: 0, effects: {happiness: 3, popularity: 3}, outcome: 'You spent hours there and bought one pretzel.'},
  {id: 'garageband', name: 'Jam with a garage band', description: 'Loud, louder, loudest.', icon: 'music', emoji: '🎸', group: 'Creative', minAge: 14, maxAge: 17, cost: 0, effects: {happiness: 4, popularity: 2}, skills: {music: 4}, outcome: 'The neighbors complained, so it must have been good.'},
  {id: 'gameday', name: 'Cheer at a school game', description: 'Paint your face in school colors.', icon: 'people', emoji: '📣', group: 'Community', minAge: 14, maxAge: 17, cost: 0, effects: {happiness: 4, popularity: 2}, outcome: 'Your team won in the last minute and the stands went wild.'},
]
