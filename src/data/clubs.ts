import type {Effects, Skill} from '../sim/types.ts'

export interface ClubCategory {
  name: string
  emoji: string
  skill: Skill
  /** Weekly hours range; each club gets a fixed value inside it. */
  hours: [min: number, max: number]
  minAge: number
  /** Yearly effects of membership. */
  effects: Effects
}

export const clubCategories: ClubCategory[] = [
  {name: 'Sports', emoji: '⚽', skill: 'athletics', hours: [6, 12], minAge: 5, effects: {health: 3, looks: 1, stress: -1, popularity: 2}},
  {name: 'Performing arts', emoji: '🎭', skill: 'performance', hours: [4, 8], minAge: 6, effects: {happiness: 2, popularity: 2}},
  {name: 'Visual arts', emoji: '🎨', skill: 'art', hours: [2, 5], minAge: 5, effects: {happiness: 2, stress: -2}},
  {name: 'Music', emoji: '🎵', skill: 'music', hours: [3, 7], minAge: 6, effects: {happiness: 2, discipline: 1}},
  {name: 'Academic', emoji: '🧪', skill: 'science', hours: [2, 5], minAge: 8, effects: {smarts: 3}},
  {name: 'Technology', emoji: '🤖', skill: 'technology', hours: [3, 6], minAge: 9, effects: {smarts: 2, discipline: 1}},
  {name: 'Languages', emoji: '🗣️', skill: 'languages', hours: [2, 3], minAge: 8, effects: {smarts: 2}},
  {name: 'Writing & debate', emoji: '✍️', skill: 'writing', hours: [3, 6], minAge: 10, effects: {smarts: 2, popularity: 1}},
  {name: 'Service & leadership', emoji: '🤝', skill: 'leadership', hours: [2, 5], minAge: 9, effects: {karma: 4, discipline: 1}},
  {name: 'Hobbies & games', emoji: '🧩', skill: 'crafts', hours: [2, 3], minAge: 6, effects: {happiness: 3, stress: -2}},
]

/** Club names by category. A number after the name overrides the category's minimum age. */
const catalog: Record<string, (string | [string, number])[]> = {
  'Sports': [
    'Soccer', 'Basketball', 'Baseball', 'Softball', 'Volleyball', 'Tennis', 'Table tennis', 'Badminton', 'Swimming', ['Diving', 9],
    ['Water polo', 11], 'Track and field', ['Cross-country', 10], 'Gymnastics', ['Cheerleading', 8], ['Wrestling', 8], 'Judo', 'Karate',
    'Taekwondo', ['Boxing', 12], ['Fencing', 9], ['Archery', 9], ['Golf', 8], 'Ice hockey', ['Field hockey', 9], ['Lacrosse', 9],
    ['Rugby', 10], 'Flag football', ['Tackle football', 12], ['Cricket', 8], ['Ultimate frisbee', 10], ['Rock climbing', 8], 'Skiing',
    ['Snowboarding', 8], 'Figure skating', ['Speed skating', 8], ['Skateboarding', 7], ['Surfing', 9], ['Rowing', 12], ['Sailing', 9],
    ['Kayaking', 9], ['Cycling', 8], ['Mountain biking', 10], ['Equestrian', 7], 'Bowling', ['Handball', 9], ['Squash', 10],
    'Pickleball', ['Triathlon', 12], ['Orienteering', 9], ['Parkour', 10], 'Jump rope', ['Weightlifting', 14], ['Yoga', 8],
    ['Roller derby', 12], 'Dodgeball', 'Kickball', ['Curling', 9], ['Synchronized swimming', 9],
  ],
  'Performing arts': [
    'Drama club', ['Musical theater', 8], ['Improv troupe', 11], ['Stage crew', 11], 'Ballet', 'Tap dance', 'Hip-hop dance',
    ['Contemporary dance', 8], ['Ballroom dance', 9], 'Puppetry', 'Magic club', ['Stand-up comedy', 13], ['Film acting', 10],
    ['Circus arts', 7], 'Mime troupe',
  ],
  'Visual arts': [
    'Art club', 'Painting', ['Sculpture', 8], 'Pottery', ['Photography', 9], ['Filmmaking', 11], ['Animation', 10], ['Comic book club', 8],
    ['Fashion design', 11], ['Graphic design', 12], ['Printmaking', 9], 'Origami', ['Calligraphy', 8], ['Mural club', 9], ['Jewelry making', 9],
  ],
  'Music': [
    ['Concert band', 9], ['Marching band', 12], ['Jazz band', 11], ['Orchestra', 8], 'Choir', ['A cappella group', 11], ['Rock band', 10],
    ['Guitar club', 8], 'Piano lessons', ['Violin ensemble', 7], ['Drumline', 11], ['Percussion ensemble', 9], 'Ukulele club',
    ['Songwriting', 10], ['DJ club', 13], ['Music production', 12], ['Handbell choir', 8], ['Steel drum band', 9], ['Folk music circle', 9],
    'Recorder ensemble',
  ],
  'Academic': [
    'Math team', ['Science olympiad', 10], 'Chess club', ['Quiz bowl', 10], 'Spelling bee', 'History club', 'Geography bee',
    'Astronomy club', ['Chemistry club', 12], 'Biology club', ['Physics club', 13], 'Environmental club', ['Economics club', 13],
    ['Psychology club', 14], ['Philosophy club', 14], ['Mock trial', 13], ['Model UN', 13], ['Honor society', 14], ['Academic decathlon', 13],
    'Book club', 'Brain teasers club', 'Math circle', 'Science fair team', ['Medical club', 14], ['Architecture club', 12],
  ],
  'Technology': [
    'Robotics team', 'Coding club', ['Game design', 11], ['Web design', 11], ['Cybersecurity club', 13], 'Electronics club',
    '3D printing club', ['Drone club', 11], ['Rocketry club', 11], ['App development', 12], ['AI club', 13], 'Engineering club',
    ['Video editing', 11], ['Esports team', 12], ['Computer repair', 12],
  ],
  'Languages': [
    'Spanish club', 'French club', 'German club', 'Japanese club', 'Mandarin club', 'Italian club', ['Latin club', 11], 'Korean club',
    'Arabic club', 'Sign language club', 'Portuguese club', 'Russian club',
  ],
  'Writing & debate': [
    ['Debate team', 11], ['Speech team', 11], 'School newspaper', ['Yearbook', 12], ['Literary magazine', 12], 'Creative writing',
    ['Poetry slam', 12], ['Journalism club', 11], ['Podcast club', 12], ['Student radio', 13], 'Storytelling club', ['Screenwriting', 13],
  ],
  'Service & leadership': [
    'Student council', 'Community service club', ['Peer mentors', 12], ['First aid club', 11], 'Animal shelter volunteers',
    'Food bank helpers', 'Recycling team', 'Scouting troop', ['Youth leadership council', 13], 'Charity fundraising club',
    'Safety patrol', 'Library helpers', 'Tree planting crew',
  ],
  'Hobbies & games': [
    'Board game club', 'Card game club', 'Cooking club', 'Baking club', 'Gardening club', 'Knitting club', ['Model building', 8],
    'Building block club', 'Puzzle club', ['Anime club', 10], 'Fishing club', 'Bird watching', 'Hiking club', 'Camping club',
  ],
}

export interface Club {
  id: string
  name: string
  category: string
  emoji: string
  skill: Skill
  hours: number
  minAge: number
  effects: Effects
}

const slug = (name: string) => name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

export const clubs: Club[] = clubCategories.flatMap(category =>
  catalog[category.name].map(entry => {
    const [name, minAge = category.minAge] = typeof entry === 'string' ? [entry] : entry
    const [min, max] = category.hours
    return {
      id: slug(name), name, category: category.name, emoji: category.emoji, skill: category.skill,
      hours: min + (name.length % (max - min + 1)),
      minAge, effects: category.effects,
    }
  }),
)

export const findClub = (id: string) => clubs.find(c => c.id === id)

/** How many clubs the school offers each year. */
export const clubsOfferedPerYear = 20
