import type {Effects, License, Skill} from '../sim/types.ts'

export interface StoreItem {
  id: string
  name: string
  emoji: string
  price: number
  /** Kept items join the player's assets under this kind; items without one are used up on purchase. */
  kind?: string
  /** Yearly running cost of a kept item. */
  upkeep?: number
  effects?: Effects
  skills?: Partial<Record<Skill, number>>
  /** Raises the bond with every pet the player has. */
  petBond?: number
  /** Holds a random kept item worth between half and six times the price. */
  mystery?: boolean
  /** Journal text; defaults to "You bought …". */
  outcome?: string
  /** How often the item turns up in a store's stock (default 1). */
  weight?: number
}

/** A kind of home the real estate store can list. Ranges are drawn per listing; upkeep is yearly at a typical price. */
export interface HomeType {
  id: string
  name: string
  emoji: string
  weight: number
  price: [number, number]
  beds: [number, number]
  baths: [number, number]
  sqft: [number, number]
  /** Age of the building in years. */
  age: [number, number]
  upkeep: number
  effects?: Effects
}

/** Price tier of a vehicle make, matching the real brand it pokes fun at. */
export type Tier = 'economy' | 'mid' | 'luxury' | 'exotic'

export interface Model {
  id: string
  name: string
  emoji: string
  /** Price new. */
  price: number
  /** Yearly running cost. */
  upkeep: number
  effects?: Effects
  /** The item name this model had before stores had makes, so old holdings still match. */
  was?: string
}

/** A satirical vehicle make: a playful twist on a real brand, never the brand itself. */
export interface Make {
  name: string
  tier: Tier
  kind: 'Car' | 'Motorcycle' | 'Boat' | 'Aircraft'
  weight: number
  models: Model[]
}

export interface Store {
  id: string
  /** The kind of store; the stock gives each one its own generated name. */
  name: string
  emoji: string
  description: string
  minAge: number
  license?: License
  /** Homes are paid 20% down, with the rest as a mortgage at 4%. */
  mortgage?: boolean
  /** Only for players who have a pet. */
  needsPet?: boolean
  /** Name patterns: `{surname}` (local family name), `{street}` (a street) or a key of `storeWords`. */
  names: string[]
  /** Listings drawn into the stock each year (default 10). */
  size?: number
  /** Everyday stores: the items their stock is drawn from. */
  pool?: StoreItem[]
  /** The real estate store: the kinds of home it lists. */
  homes?: HomeType[]
  /** Vehicle dealers: the makes they sell. */
  makes?: Make[]
}

/** Original street names, for addresses and store names. */
export const streets = [
  'Cedar Lane', 'Harbor Street', 'Maple Row', 'Lantern Way', 'Juniper Court', 'Foxglove Road', 'Millstone Lane', 'Orchard Avenue',
  'Kestrel Drive', 'Willow Bend', 'Copperfield Road', 'Bramble Close', 'Saltmarsh Way', 'Hawthorn Street', 'Quarry Hill', 'Bellwether Lane',
  'Larkspur Avenue', 'Tannery Row', 'Ferry Road', 'Old Mill Street', 'Thistle Court', 'Ridgeback Drive', 'Pebble Lane', 'Granary Street',
  'Heron Walk', 'Clover Avenue', 'Ashgrove Road', 'Weaver Street', 'Lighthouse Road', 'Briar Patch Lane', 'Sundial Court', 'Kettle Hill',
  'Marigold Way', 'Driftwood Drive', 'Chapel Row', 'Stonebridge Road', 'Hollyhock Lane', 'Windmill Street', 'Otter Creek Road', 'Beacon Avenue',
  'Rookery Lane', 'Glassworks Street', 'Fernhill Road', 'Canal Street', 'Bluebell Court', 'Wren Avenue',
]

/** Words for store name patterns. */
export const storeWords: Record<string, string[]> = {
  bright: ['Bright', 'North Star', 'Silver', 'Summit', 'Harbor', 'Cedar', 'Blue Lake', 'Evergreen', 'Copper', 'Lantern', 'Meadow', 'Ridge', 'Sunny', 'Golden', 'Riverside'],
  old: ['Old', 'Grand', 'Little', 'Royal', 'Corner', 'Village', 'Uptown', 'Twin', 'Hometown', 'Main Street'],
  animal: ['Fox', 'Otter', 'Heron', 'Badger', 'Robin', 'Lark', 'Bear', 'Wren', 'Hare', 'Owl'],
}

/** Shops in the marketplace (Assets → Visit the marketplace). Each year every store draws about ten listings from its pool. */
export const stores: Store[] = [
  {id: 'candy', name: 'Candy shop', emoji: '🍬', description: 'Sweets and treats.', minAge: 4,
    names: ['{surname}’s Sweets', '{bright} Candy Co.', 'The {animal}’s Sweet Tooth', '{old} Sugar Jar'], pool: [
    {id: 'lollipop', name: 'Lollipop', emoji: '🍭', price: 1, effects: {happiness: 2}, outcome: 'You made it last the whole afternoon.', weight: 1.5},
    {id: 'chocolate', name: 'Chocolate bar', emoji: '🍫', price: 2, effects: {happiness: 3, health: -1}, weight: 1.5},
    {id: 'icecream', name: 'Ice cream cone', emoji: '🍦', price: 4, effects: {happiness: 4}, outcome: 'Most of it made it into your mouth.'},
    {id: 'gummy', name: 'Giant gummy bear', emoji: '🐻', price: 8, effects: {happiness: 5, health: -2}, outcome: 'It was bigger than your head. You regret nothing.'},
    {id: 'cottoncandy', name: 'Cotton candy', emoji: '🍥', price: 3, effects: {happiness: 3, health: -1}},
    {id: 'caramelapple', name: 'Caramel apple', emoji: '🍎', price: 5, effects: {happiness: 3}},
    {id: 'jellybeans', name: 'Bag of jelly beans', emoji: '🫘', price: 3, effects: {happiness: 3, health: -1}},
    {id: 'licorice', name: 'Licorice rope', emoji: '🪢', price: 2, effects: {happiness: 2}},
    {id: 'fudge', name: 'Slab of fudge', emoji: '🟫', price: 6, effects: {happiness: 4, health: -1}},
    {id: 'sourstraws', name: 'Sour straws', emoji: '🥢', price: 2, effects: {happiness: 3}, outcome: 'Your face folded in half. You bought more.'},
    {id: 'truffles', name: 'Box of truffles', emoji: '🍬', price: 14, effects: {happiness: 5}, weight: 0.6},
    {id: 'rockcandy', name: 'Rock candy stick', emoji: '💎', price: 3, effects: {happiness: 2}},
  ]},
  {id: 'toys', name: 'Toy store', emoji: '🧸', description: 'Games, plushies and building sets.', minAge: 3,
    names: ['{surname}’s Toy Chest', '{bright} Playthings', 'The {animal} Toy Box', '{old} Toy Barn'], pool: [
    {id: 'teddy', name: 'Teddy bear', emoji: '🧸', price: 15, kind: 'Toy', effects: {happiness: 4}},
    {id: 'boardgame', name: 'Board game', emoji: '🎲', price: 25, kind: 'Toy', effects: {happiness: 3, smarts: 1}},
    {id: 'buildingset', name: 'Building set', emoji: '🧱', price: 45, kind: 'Toy', effects: {happiness: 3}, skills: {crafts: 3}},
    {id: 'scooter', name: 'Kick scooter', emoji: '🛴', price: 55, kind: 'Toy', effects: {happiness: 4, health: 1}},
    {id: 'rccar', name: 'Remote-control car', emoji: '🏎️', price: 70, kind: 'Toy', effects: {happiness: 5}},
    {id: 'dollhouse', name: 'Dollhouse', emoji: '🏡', price: 95, kind: 'Toy', effects: {happiness: 5}, skills: {performance: 1}},
    {id: 'kite', name: 'Kite', emoji: '🪁', price: 18, kind: 'Toy', effects: {happiness: 4, health: 1}},
    {id: 'puzzle', name: 'Jigsaw puzzle', emoji: '🧩', price: 20, kind: 'Toy', effects: {happiness: 2, smarts: 1}},
    {id: 'actionfigure', name: 'Action figure', emoji: '🦸', price: 22, kind: 'Toy', effects: {happiness: 4}},
    {id: 'trainset', name: 'Model train set', emoji: '🚂', price: 120, kind: 'Toy', effects: {happiness: 5}, skills: {crafts: 2}, weight: 0.6},
    {id: 'chemistryset', name: 'Chemistry set', emoji: '🧪', price: 60, kind: 'Toy', effects: {smarts: 2}, skills: {science: 3}},
    {id: 'watergun', name: 'Water blaster', emoji: '🔫', price: 15, kind: 'Toy', effects: {happiness: 4}},
  ]},
  {id: 'books', name: 'Bookstore', emoji: '📚', description: 'Comics, novels and reference books.', minAge: 5,
    names: ['{surname} & Daughters Books', '{bright} Pages', 'The Reading {animal}', '{street} Booksellers'], pool: [
    {id: 'comic', name: 'Comic book', emoji: '💥', price: 5, effects: {happiness: 3, smarts: 1}, weight: 1.5},
    {id: 'notebook', name: 'Fancy notebook', emoji: '📓', price: 10, effects: {happiness: 1}, skills: {writing: 2}},
    {id: 'novel', name: 'Bestselling novel', emoji: '📕', price: 16, effects: {smarts: 2, stress: -2}, skills: {writing: 1}, weight: 1.5},
    {id: 'encyclopedia', name: 'Encyclopedia set', emoji: '📚', price: 140, kind: 'Collectible', effects: {smarts: 5}, skills: {science: 2}, weight: 0.5},
    {id: 'cookbook', name: 'Cookbook', emoji: '📗', price: 28, effects: {happiness: 2}, skills: {crafts: 2}},
    {id: 'phrasebook', name: 'Language course book', emoji: '🗣️', price: 35, effects: {smarts: 1}, skills: {languages: 3}},
    {id: 'poetry', name: 'Book of poems', emoji: '📜', price: 14, effects: {stress: -2}, skills: {writing: 2}},
    {id: 'biography', name: 'Biography of a leader', emoji: '📘', price: 22, effects: {smarts: 1}, skills: {leadership: 2}},
    {id: 'codingbook', name: 'Learn-to-code guide', emoji: '💾', price: 40, effects: {smarts: 1}, skills: {technology: 3}},
    {id: 'artbook', name: 'Art history book', emoji: '🎨', price: 45, effects: {smarts: 1}, skills: {art: 2}},
    {id: 'mystery-novel', name: 'Whodunit paperback', emoji: '🔍', price: 9, effects: {happiness: 2, stress: -1}},
    {id: 'firstedition', name: 'Signed first edition', emoji: '✒️', price: 380, kind: 'Collectible', effects: {happiness: 3}, weight: 0.3},
  ]},
  {id: 'bikes', name: 'Bike shop', emoji: '🚲', description: 'Wheels for every age.', minAge: 5,
    names: ['{surname} Cycles', '{bright} Bike Works', 'The {animal} Spoke', '{street} Wheelhouse'], pool: [
    {id: 'helmet', name: 'Helmet', emoji: '⛑️', price: 45, kind: 'Item', effects: {health: 1}},
    {id: 'kidsbike', name: 'Kids’ bike', emoji: '🚲', price: 130, kind: 'Bike', effects: {happiness: 5}},
    {id: 'bmx', name: 'BMX bike', emoji: '🚴', price: 300, kind: 'Bike', effects: {happiness: 5, popularity: 1}, skills: {athletics: 1}},
    {id: 'mountainbike', name: 'Mountain bike', emoji: '🚵', price: 680, kind: 'Bike', effects: {happiness: 5, health: 2}},
    {id: 'roadbike', name: 'Road bike', emoji: '🚴', price: 1150, kind: 'Bike', effects: {happiness: 4, health: 2}},
    {id: 'ebike', name: 'Electric bike', emoji: '⚡', price: 2300, kind: 'Bike', upkeep: 40, effects: {happiness: 6}},
    {id: 'bikebell', name: 'Bike bell', emoji: '🔔', price: 12, effects: {happiness: 1}},
    {id: 'bikelock', name: 'Heavy bike lock', emoji: '🔒', price: 30, kind: 'Item', effects: {stress: -1}},
    {id: 'tricycle', name: 'Tricycle', emoji: '🛞', price: 60, kind: 'Bike', effects: {happiness: 4}},
    {id: 'cruiserbike', name: 'Beach cruiser', emoji: '🚲', price: 450, kind: 'Bike', effects: {happiness: 5, stress: -2}},
    {id: 'tandem', name: 'Tandem bike', emoji: '👯', price: 900, kind: 'Bike', effects: {happiness: 5}, weight: 0.5},
    {id: 'cargobike', name: 'Cargo bike', emoji: '📦', price: 1800, kind: 'Bike', upkeep: 30, effects: {happiness: 4, health: 2}, weight: 0.6},
  ]},
  {id: 'sports', name: 'Sports store', emoji: '⚽', description: 'Gear for every game.', minAge: 6,
    names: ['{surname} Sporting Goods', '{bright} Athletics', 'The {animal} Locker Room', '{old} Gear Shed'], pool: [
    {id: 'ball', name: 'Basketball', emoji: '🏀', price: 25, kind: 'Item', effects: {happiness: 2}, skills: {athletics: 2}},
    {id: 'skateboard', name: 'Skateboard', emoji: '🛹', price: 85, kind: 'Item', effects: {happiness: 3, popularity: 1}, skills: {athletics: 2}},
    {id: 'racket', name: 'Tennis racket', emoji: '🎾', price: 120, kind: 'Item', effects: {health: 1}, skills: {athletics: 3}},
    {id: 'surfboard', name: 'Surfboard', emoji: '🏄', price: 480, kind: 'Item', effects: {happiness: 4}, skills: {athletics: 3}},
    {id: 'golfclubs', name: 'Golf clubs', emoji: '⛳', price: 950, kind: 'Item', effects: {happiness: 3}, skills: {athletics: 2}},
    {id: 'homegym', name: 'Home gym', emoji: '🏋️', price: 1600, kind: 'Item', effects: {health: 4, looks: 2}, weight: 0.6},
    {id: 'soccerball', name: 'Soccer ball', emoji: '⚽', price: 22, kind: 'Item', effects: {happiness: 2}, skills: {athletics: 2}},
    {id: 'yogamat', name: 'Yoga mat', emoji: '🧘', price: 30, kind: 'Item', effects: {health: 1, stress: -2}},
    {id: 'boxinggloves', name: 'Boxing gloves', emoji: '🥊', price: 55, kind: 'Item', effects: {health: 1}, skills: {athletics: 2}},
    {id: 'snowboard', name: 'Snowboard', emoji: '🏂', price: 420, kind: 'Item', effects: {happiness: 4}, skills: {athletics: 3}},
    {id: 'fishingrod', name: 'Fishing rod', emoji: '🎣', price: 90, kind: 'Item', effects: {stress: -3}},
    {id: 'rowingmachine', name: 'Rowing machine', emoji: '🚣', price: 900, kind: 'Item', effects: {health: 3}, weight: 0.6},
  ]},
  {id: 'music', name: 'Music store', emoji: '🎸', description: 'Instruments and gear.', minAge: 6,
    names: ['{surname}’s Music', '{bright} Sound Shop', 'The Singing {animal}', '{street} Strings & Keys'], pool: [
    {id: 'ukulele', name: 'Ukulele', emoji: '🪕', price: 65, kind: 'Instrument', effects: {happiness: 3}, skills: {music: 3}},
    {id: 'guitar', name: 'Acoustic guitar', emoji: '🎸', price: 260, kind: 'Instrument', effects: {happiness: 3}, skills: {music: 4}},
    {id: 'keyboard', name: 'Keyboard', emoji: '🎹', price: 420, kind: 'Instrument', effects: {happiness: 3}, skills: {music: 4}},
    {id: 'violin', name: 'Violin', emoji: '🎻', price: 640, kind: 'Instrument', effects: {discipline: 2}, skills: {music: 5}},
    {id: 'drums', name: 'Drum kit', emoji: '🥁', price: 950, kind: 'Instrument', effects: {happiness: 5, stress: -3}, skills: {music: 4}, outcome: 'You bought a drum kit. The neighbors have been informed.'},
    {id: 'harmonica', name: 'Harmonica', emoji: '🎶', price: 20, kind: 'Instrument', effects: {happiness: 2}, skills: {music: 2}},
    {id: 'recorder', name: 'Recorder', emoji: '🪈', price: 12, kind: 'Instrument', effects: {happiness: 1}, skills: {music: 2}},
    {id: 'sheetmusic', name: 'Book of sheet music', emoji: '🎼', price: 15, effects: {smarts: 1}, skills: {music: 2}},
    {id: 'microphone', name: 'Studio microphone', emoji: '🎤', price: 120, kind: 'Item', effects: {happiness: 2}, skills: {performance: 3}},
    {id: 'electricguitar', name: 'Electric guitar', emoji: '🎸', price: 550, kind: 'Instrument', effects: {happiness: 4, popularity: 1}, skills: {music: 4}},
    {id: 'saxophone', name: 'Saxophone', emoji: '🎷', price: 1400, kind: 'Instrument', effects: {happiness: 4}, skills: {music: 5}, weight: 0.6},
    {id: 'grandpiano', name: 'Grand piano', emoji: '🎹', price: 18000, kind: 'Instrument', upkeep: 300, effects: {happiness: 6, popularity: 2}, skills: {music: 6}, weight: 0.3},
  ]},
  {id: 'pets', name: 'Pet supplies', emoji: '🐾', description: 'Treats and toys for your pets.', minAge: 6, needsPet: true,
    names: ['{surname}’s Pet Pantry', '{bright} Paws', 'The Happy {animal}', '{old} Feed & Pet'], pool: [
    {id: 'treats', name: 'Pet treats', emoji: '🦴', price: 8, petBond: 3, effects: {happiness: 2}, outcome: 'Your pets lined up for treats.', weight: 1.5},
    {id: 'pettoy', name: 'Squeaky toy', emoji: '🧶', price: 12, petBond: 4, effects: {happiness: 2}, outcome: 'The squeaking has not stopped since.'},
    {id: 'petbed', name: 'Cozy pet bed', emoji: '🛏️', price: 70, kind: 'Item', petBond: 8, effects: {happiness: 2}, outcome: 'Your pets ignored the bed for a day, then refused to leave it.'},
    {id: 'catnip', name: 'Catnip pouch', emoji: '🌿', price: 6, petBond: 3, effects: {happiness: 1}},
    {id: 'chewbone', name: 'Giant chew bone', emoji: '🦴', price: 10, petBond: 3, effects: {happiness: 1}},
    {id: 'leash', name: 'Leather leash', emoji: '🦮', price: 25, kind: 'Item', petBond: 4, effects: {health: 1}},
    {id: 'scratchpost', name: 'Scratching post', emoji: '🪵', price: 45, kind: 'Item', petBond: 5, effects: {happiness: 1}},
    {id: 'aquarium', name: 'Aquarium', emoji: '🐠', price: 160, kind: 'Item', petBond: 5, effects: {stress: -2}},
    {id: 'groomingkit', name: 'Grooming kit', emoji: '🪮', price: 35, kind: 'Item', petBond: 5, effects: {happiness: 1}},
    {id: 'petsweater', name: 'Pet sweater', emoji: '🧣', price: 18, petBond: 3, effects: {happiness: 2}, outcome: 'Your pet wore it with quiet dignity.'},
    {id: 'feeder', name: 'Automatic feeder', emoji: '🍽️', price: 90, kind: 'Item', petBond: 4, effects: {stress: -1}},
    {id: 'gourmetfood', name: 'Gourmet pet food', emoji: '🥫', price: 20, petBond: 4, effects: {happiness: 1}},
  ]},
  {id: 'mall', name: 'Shopping mall', emoji: '🛍️', description: 'Clothes, gadgets and everyday things.', minAge: 10,
    names: ['{bright} Galleria', '{street} Shopping Center', '{old} Arcade', 'The {animal} Mall'], pool: [
    {id: 'tshirt', name: 'Graphic T-shirt', emoji: '👕', price: 20, effects: {looks: 1, happiness: 2}, weight: 1.5},
    {id: 'backpack', name: 'Backpack', emoji: '🎒', price: 45, kind: 'Item', effects: {happiness: 1}},
    {id: 'sunglasses', name: 'Sunglasses', emoji: '🕶️', price: 60, kind: 'Item', effects: {looks: 2, popularity: 1}},
    {id: 'perfume', name: 'Perfume', emoji: '🌸', price: 75, effects: {looks: 2, happiness: 2}},
    {id: 'jeans', name: 'Designer jeans', emoji: '👖', price: 95, kind: 'Item', effects: {looks: 3, popularity: 1}},
    {id: 'sneakers', name: 'Limited sneakers', emoji: '👟', price: 160, kind: 'Item', effects: {looks: 2, popularity: 3}},
    {id: 'smartwatch', name: 'Smartwatch', emoji: '⌚', price: 260, kind: 'Item', effects: {happiness: 3}},
    {id: 'phone', name: 'Smartphone', emoji: '📱', price: 720, kind: 'Item', upkeep: 240, effects: {happiness: 5, popularity: 3}, outcome: 'You bought a new phone. The group chat welcomes you.'},
    {id: 'hoodie', name: 'Cozy hoodie', emoji: '🧥', price: 40, kind: 'Item', effects: {happiness: 2}},
    {id: 'handbag', name: 'Designer handbag', emoji: '👜', price: 380, kind: 'Item', effects: {looks: 2, popularity: 2}, weight: 0.6},
    {id: 'leatherjacket', name: 'Leather jacket', emoji: '🧥', price: 260, kind: 'Item', effects: {looks: 3, popularity: 1}},
    {id: 'suit', name: 'Tailored suit', emoji: '🤵', price: 450, kind: 'Item', effects: {looks: 3}, weight: 0.7},
  ]},
  {id: 'electronics', name: 'Electronics store', emoji: '💻', description: 'Consoles, computers and cameras.', minAge: 10,
    names: ['{bright} Electronics', '{surname} Tech Depot', 'Circuit {animal}', '{old} Gadget Hub'], pool: [
    {id: 'headphones', name: 'Noise-canceling headphones', emoji: '🎧', price: 160, kind: 'Item', effects: {happiness: 3, stress: -2}},
    {id: 'console', name: 'Game console', emoji: '🎮', price: 460, kind: 'Item', effects: {happiness: 6}, skills: {technology: 1}},
    {id: 'tablet', name: 'Tablet', emoji: '📲', price: 520, kind: 'Item', effects: {happiness: 3, smarts: 1}},
    {id: 'camera', name: 'Mirrorless camera', emoji: '📷', price: 850, kind: 'Item', effects: {happiness: 3}, skills: {art: 4}},
    {id: 'drone', name: 'Camera drone', emoji: '🛸', price: 900, kind: 'Item', effects: {happiness: 4}, skills: {technology: 2}},
    {id: 'laptop', name: 'Laptop', emoji: '💻', price: 1150, kind: 'Item', effects: {smarts: 2}, skills: {technology: 3}},
    {id: 'tv', name: 'Big-screen TV', emoji: '📺', price: 1300, kind: 'Item', effects: {happiness: 4}},
    {id: 'smartspeaker', name: 'Smart speaker', emoji: '🔊', price: 90, kind: 'Item', effects: {happiness: 2}},
    {id: 'ereader', name: 'E-reader', emoji: '📖', price: 130, kind: 'Item', effects: {smarts: 1, stress: -1}},
    {id: 'vrheadset', name: 'VR headset', emoji: '🥽', price: 400, kind: 'Item', effects: {happiness: 5}, skills: {technology: 1}},
    {id: 'gamingpc', name: 'Gaming PC', emoji: '🖥️', price: 1800, kind: 'Item', effects: {happiness: 6}, skills: {technology: 3}, weight: 0.6},
    {id: 'printer3d', name: '3D printer', emoji: '🖨️', price: 500, kind: 'Item', effects: {happiness: 2}, skills: {crafts: 2, technology: 2}},
  ]},
  {id: 'pawn', name: 'Pawn shop', emoji: '🏷️', description: 'Bargains, oddities and mystery boxes.', minAge: 16,
    names: ['{surname}’s Pawn & Loan', '{old} Curiosity Shop', 'The Magpie on {street}', '{bright} Trading Post'], pool: [
    {id: 'oldrecord', name: 'Vintage record', emoji: '💿', price: 30, kind: 'Collectible', effects: {happiness: 2}},
    {id: 'oldcamera', name: 'Film camera', emoji: '📸', price: 75, kind: 'Collectible', skills: {art: 2}},
    {id: 'mystery', name: 'Mystery box', emoji: '🎁', price: 50, mystery: true, weight: 2},
    {id: 'usedguitar', name: 'Secondhand guitar', emoji: '🎸', price: 120, kind: 'Instrument', effects: {happiness: 2}, skills: {music: 3}},
    {id: 'typewriter', name: 'Typewriter', emoji: '⌨️', price: 90, kind: 'Collectible', skills: {writing: 2}},
    {id: 'oldlamp', name: 'Brass lamp', emoji: '🪔', price: 45, kind: 'Item', effects: {happiness: 1}},
    {id: 'coins', name: 'Jar of foreign coins', emoji: '🪙', price: 60, kind: 'Collectible', effects: {happiness: 1}},
    {id: 'oldmap', name: 'Antique map', emoji: '🗺️', price: 70, kind: 'Collectible', effects: {smarts: 1}},
    {id: 'chessset', name: 'Carved chess set', emoji: '♟️', price: 40, kind: 'Item', effects: {smarts: 1}},
    {id: 'arcade', name: 'Arcade cabinet', emoji: '🕹️', price: 650, kind: 'Item', effects: {happiness: 5}, weight: 0.5},
    {id: 'vintagewatch', name: 'Wind-up wristwatch', emoji: '⌚', price: 140, kind: 'Collectible', effects: {looks: 1}},
    {id: 'firstcomic', name: 'Rare comic', emoji: '💥', price: 260, kind: 'Collectible', effects: {happiness: 2}, weight: 0.5},
  ]},
  {id: 'jewelry', name: 'Jewelry store', emoji: '💎', description: 'Rings, necklaces and fine watches.', minAge: 16,
    names: ['{surname} Jewelers', '{bright} Gems', 'The Gilded {animal}', '{street} Diamond House'], pool: [
    {id: 'necklace', name: 'Silver necklace', emoji: '📿', price: 160, kind: 'Luxury', effects: {looks: 2}},
    {id: 'ring', name: 'Gold ring', emoji: '💍', price: 650, kind: 'Luxury', effects: {looks: 2, happiness: 2}},
    {id: 'earrings', name: 'Diamond earrings', emoji: '💎', price: 2600, kind: 'Luxury', effects: {looks: 4, happiness: 3}},
    {id: 'watch', name: 'Luxury watch', emoji: '⌚', price: 8500, kind: 'Luxury', upkeep: 60, effects: {looks: 3, happiness: 4}, weight: 0.6},
    {id: 'bracelet', name: 'Charm bracelet', emoji: '📿', price: 120, kind: 'Luxury', effects: {looks: 1, happiness: 1}},
    {id: 'anklet', name: 'Silver anklet', emoji: '✨', price: 60, kind: 'Luxury', effects: {looks: 1}},
    {id: 'cufflinks', name: 'Gold cufflinks', emoji: '🔗', price: 220, kind: 'Luxury', effects: {looks: 1}},
    {id: 'brooch', name: 'Enamel brooch', emoji: '🌺', price: 380, kind: 'Luxury', effects: {looks: 2}},
    {id: 'pearls', name: 'Pearl necklace', emoji: '🦪', price: 900, kind: 'Luxury', effects: {looks: 3}},
    {id: 'goldchain', name: 'Heavy gold chain', emoji: '⛓️', price: 1500, kind: 'Luxury', effects: {looks: 2, popularity: 2}},
    {id: 'sapphire', name: 'Sapphire ring', emoji: '💍', price: 3100, kind: 'Luxury', effects: {looks: 3, happiness: 2}, weight: 0.6},
    {id: 'tiara', name: 'Diamond tiara', emoji: '👑', price: 12000, kind: 'Luxury', effects: {looks: 4, popularity: 3}, weight: 0.3},
  ]},
  {id: 'art', name: 'Art gallery', emoji: '🖼️', description: 'Prints and originals that can gain value.', minAge: 18,
    names: ['{surname} Fine Art', '{bright} Gallery', 'The {animal} Studio', '{street} Contemporary'], pool: [
    {id: 'poster', name: 'Signed poster', emoji: '🖼️', price: 120, kind: 'Collectible', effects: {happiness: 2}},
    {id: 'print', name: 'Limited-edition print', emoji: '🎨', price: 850, kind: 'Collectible', effects: {happiness: 3}},
    {id: 'painting', name: 'Original painting', emoji: '🖌️', price: 6500, kind: 'Art', effects: {happiness: 4}},
    {id: 'sculpture', name: 'Bronze sculpture', emoji: '🗿', price: 26000, kind: 'Art', upkeep: 200, effects: {happiness: 5, popularity: 2}, weight: 0.6},
    {id: 'sketch', name: 'Charcoal sketch', emoji: '✏️', price: 300, kind: 'Collectible', effects: {happiness: 2}},
    {id: 'photo', name: 'Fine art photograph', emoji: '📷', price: 450, kind: 'Collectible', effects: {happiness: 2}},
    {id: 'vase', name: 'Hand-thrown vase', emoji: '🏺', price: 700, kind: 'Collectible', effects: {happiness: 2}},
    {id: 'watercolor', name: 'Watercolor landscape', emoji: '🌄', price: 2200, kind: 'Art', effects: {happiness: 3, stress: -1}},
    {id: 'tapestry', name: 'Woven tapestry', emoji: '🧵', price: 4800, kind: 'Art', effects: {happiness: 3}},
    {id: 'abstract', name: 'Large abstract canvas', emoji: '🟥', price: 15000, kind: 'Art', effects: {happiness: 4, popularity: 1}, weight: 0.7},
    {id: 'bust', name: 'Marble bust', emoji: '🗿', price: 48000, kind: 'Art', upkeep: 300, effects: {happiness: 5, popularity: 3}, weight: 0.4},
    {id: 'oldmaster', name: 'Old master painting', emoji: '🖼️', price: 250000, kind: 'Art', upkeep: 2500, effects: {happiness: 7, popularity: 6}, weight: 0.15},
  ]},
  {id: 'investments', name: 'Investment broker', emoji: '📈', description: 'Funds and bonds.', minAge: 18,
    names: ['{surname} & Partners', '{bright} Capital', '{street} Securities', '{old} Trust Co.'], pool: [
    {id: 'indexfund', name: 'Index fund', emoji: '📈', price: 500, kind: 'Stocks', weight: 1.5},
    {id: 'techstocks', name: 'Tech stocks', emoji: '💹', price: 1000, kind: 'Stocks'},
    {id: 'bonds', name: 'Government bonds', emoji: '🏛️', price: 1000, kind: 'Bonds', weight: 1.5},
    {id: 'dividendfund', name: 'Dividend fund', emoji: '💵', price: 500, kind: 'Stocks'},
    {id: 'greenshares', name: 'Green energy shares', emoji: '🌱', price: 750, kind: 'Stocks'},
    {id: 'bankshares', name: 'Bank shares', emoji: '🏦', price: 800, kind: 'Stocks'},
    {id: 'pharmashares', name: 'Pharma shares', emoji: '💊', price: 900, kind: 'Stocks'},
    {id: 'smallcap', name: 'Small-company fund', emoji: '🌰', price: 600, kind: 'Stocks'},
    {id: 'emerging', name: 'Emerging markets fund', emoji: '🌍', price: 700, kind: 'Stocks'},
    {id: 'propertyfund', name: 'Property fund', emoji: '🏘️', price: 1000, kind: 'Stocks'},
    {id: 'corpbonds', name: 'Corporate bonds', emoji: '📄', price: 1000, kind: 'Bonds'},
    {id: 'citybonds', name: 'City bonds', emoji: '🏙️', price: 1000, kind: 'Bonds'},
    {id: 'savingsbonds', name: 'Savings bonds', emoji: '🐖', price: 250, kind: 'Bonds'},
  ]},
  {id: 'realestate', name: 'Real estate agency', emoji: '🏠', description: 'Homes with 20% down and a mortgage for the rest.', minAge: 18, mortgage: true,
    names: ['{street} Realty', '{surname} Homes & Land', '{bright} Property Group', '{old} Key Estates'], homes: [
    {id: 'trailer', name: 'Mobile home', emoji: '🚐', weight: 1.3, price: [22000, 70000], beds: [1, 3], baths: [1, 1], sqft: [400, 1100], age: [5, 45], upkeep: 900, effects: {happiness: 4}},
    {id: 'studio', name: 'Studio apartment', emoji: '🏢', weight: 1.5, price: [60000, 140000], beds: [0, 0], baths: [1, 1], sqft: [350, 600], age: [2, 60], upkeep: 1800, effects: {happiness: 6}},
    {id: 'condo', name: 'City condo', emoji: '🏙️', weight: 1.5, price: [140000, 320000], beds: [1, 2], baths: [1, 2], sqft: [600, 1200], age: [0, 50], upkeep: 3200, effects: {happiness: 7}},
    {id: 'cottage', name: 'Cottage', emoji: '🛖', weight: 1, price: [150000, 340000], beds: [1, 3], baths: [1, 2], sqft: [700, 1400], age: [20, 140], upkeep: 3000, effects: {happiness: 8, stress: -2}},
    {id: 'townhouse', name: 'Townhouse', emoji: '🏘️', weight: 1.3, price: [200000, 420000], beds: [2, 4], baths: [1, 3], sqft: [1100, 2000], age: [0, 80], upkeep: 4200, effects: {happiness: 8}},
    {id: 'house', name: 'Family house', emoji: '🏡', weight: 1.6, price: [260000, 650000], beds: [3, 5], baths: [2, 3], sqft: [1500, 3200], age: [0, 90], upkeep: 5500, effects: {happiness: 9}},
    {id: 'farmhouse', name: 'Farmhouse with land', emoji: '🌾', weight: 0.7, price: [320000, 850000], beds: [3, 6], baths: [2, 4], sqft: [1800, 4000], age: [10, 150], upkeep: 6500, effects: {happiness: 9, stress: -3}},
    {id: 'beachhouse', name: 'Beach house', emoji: '🏖️', weight: 0.5, price: [500000, 1400000], beds: [2, 5], baths: [2, 4], sqft: [1200, 3500], age: [0, 60], upkeep: 9000, effects: {happiness: 10, stress: -4}},
    {id: 'mansion', name: 'Mansion', emoji: '🏛️', weight: 0.3, price: [2200000, 6500000], beds: [6, 12], baths: [5, 10], sqft: [6000, 16000], age: [0, 100], upkeep: 60000, effects: {happiness: 12, popularity: 8}},
    {id: 'castle', name: 'Castle', emoji: '🏰', weight: 0.12, price: [4000000, 15000000], beds: [8, 30], baths: [4, 15], sqft: [12000, 60000], age: [150, 800], upkeep: 150000, effects: {happiness: 13, popularity: 10}},
    {id: 'island', name: 'Private island', emoji: '🏝️', weight: 0.05, price: [15000000, 40000000], beds: [4, 12], baths: [4, 12], sqft: [3000, 12000], age: [0, 40], upkeep: 400000, effects: {happiness: 15, popularity: 15}},
  ]},
  {id: 'motorcycles', name: 'Motorcycle dealer', emoji: '🏍️', description: 'Scooters to superbikes.', minAge: 16, license: 'motorcycle',
    names: ['{surname} Moto', '{bright} Two Wheels', 'Iron {animal} Motorcycles', '{street} Throttle Shop'], makes: [
    {name: 'Waspa', tier: 'economy', kind: 'Motorcycle', weight: 1.4, models: [
      {id: 'moped', name: 'Buzz 50', emoji: '🛵', price: 2600, upkeep: 250, effects: {happiness: 5}, was: 'Moped'},
      {id: 'primadonna', name: 'Prima Donna', emoji: '🛵', price: 3400, upkeep: 280, effects: {happiness: 5, looks: 1}},
    ]},
    {name: 'Kawasnacki', tier: 'mid', kind: 'Motorcycle', weight: 1.2, models: [
      {id: 'dirtbike', name: 'Mud Muncher', emoji: '🏍️', price: 5200, upkeep: 400, effects: {happiness: 6}, was: 'Dirt bike'},
      {id: 'ninjette', name: 'Ninjette', emoji: '🏍️', price: 9000, upkeep: 600, effects: {happiness: 7}},
    ]},
    {name: 'Hardly-Ableson', tier: 'luxury', kind: 'Motorcycle', weight: 1, models: [
      {id: 'cruiser', name: 'Road Grump', emoji: '🏍️', price: 14500, upkeep: 700, effects: {happiness: 7, popularity: 2}, was: 'Cruiser motorcycle'},
      {id: 'sportscaster', name: 'Sportscaster', emoji: '🏍️', price: 11000, upkeep: 650, effects: {happiness: 7, popularity: 1}},
    ]},
    {name: 'Ducatty', tier: 'exotic', kind: 'Motorcycle', weight: 0.7, models: [
      {id: 'sportbike', name: 'Panic-gale', emoji: '🏍️', price: 19000, upkeep: 900, effects: {happiness: 8, popularity: 3}, was: 'Sport bike'},
      {id: 'monstar', name: 'Mon-Star', emoji: '🏍️', price: 13000, upkeep: 750, effects: {happiness: 7, popularity: 2}},
    ]},
  ]},
  {id: 'cars', name: 'Car dealership', emoji: '🚗', description: 'New and used cars.', minAge: 16, license: 'car',
    names: ['{surname} Motors', '{bright} Auto Mall', '{street} Car Lot', '{old} {animal} Autos'], makes: [
    {name: 'Johnda', tier: 'economy', kind: 'Car', weight: 1.5, models: [
      {id: 'hatchback', name: 'Civet', emoji: '🚗', price: 5500, upkeep: 550, effects: {happiness: 5}, was: 'Used hatchback'},
      {id: 'sedan', name: 'Discord', emoji: '🚘', price: 18500, upkeep: 900, effects: {happiness: 6}, was: 'Compact sedan'},
    ]},
    {name: 'Hyundaze', tier: 'economy', kind: 'Car', weight: 1.4, models: [
      {id: 'snoozer', name: 'Snoozer', emoji: '🚗', price: 7000, upkeep: 600, effects: {happiness: 5}},
      {id: 'sonar', name: 'Sonar', emoji: '🚘', price: 16500, upkeep: 850, effects: {happiness: 6}},
    ]},
    {name: 'Chevroleaf', tier: 'mid', kind: 'Car', weight: 1.3, models: [
      {id: 'suv', name: 'Tahoax', emoji: '🚙', price: 32000, upkeep: 1300, effects: {happiness: 6}, was: 'Family SUV'},
      {id: 'pickup', name: 'Boulderado', emoji: '🛻', price: 36000, upkeep: 1400, effects: {happiness: 6}, was: 'Pickup truck'},
      {id: 'sportscar', name: 'Coquette', emoji: '🏎️', price: 88000, upkeep: 3500, effects: {happiness: 10, looks: 2, popularity: 4}, was: 'Sports car'},
    ]},
    {name: 'Subaroo', tier: 'mid', kind: 'Car', weight: 1.1, models: [
      {id: 'outyonder', name: 'Out Yonder', emoji: '🚙', price: 29000, upkeep: 1100, effects: {happiness: 6}},
      {id: 'foresty', name: 'Foresty', emoji: '🚙', price: 31000, upkeep: 1150, effects: {happiness: 6, stress: -1}},
    ]},
    {name: 'Fezla', tier: 'mid', kind: 'Car', weight: 1, models: [
      {id: 'electric', name: 'Model Hex', emoji: '🔋', price: 42000, upkeep: 600, effects: {happiness: 7, karma: 2}, was: 'Electric car'},
      {id: 'cyberbrick', name: 'Cyberbrick', emoji: '🔋', price: 61000, upkeep: 700, effects: {happiness: 7, popularity: 2}},
    ]},
    {name: 'Lexicus', tier: 'luxury', kind: 'Car', weight: 0.8, models: [
      {id: 'thesaurus', name: 'Thesaurus', emoji: '🚘', price: 68000, upkeep: 2600, effects: {happiness: 8, popularity: 2}},
      {id: 'glossary', name: 'Glossary', emoji: '🚙', price: 72000, upkeep: 2800, effects: {happiness: 8, popularity: 2}},
    ]},
    {name: 'Merciless-Bends', tier: 'luxury', kind: 'Car', weight: 0.7, models: [
      {id: 'limousine', name: 'S-Glassy', emoji: '🚘', price: 125000, upkeep: 5000, effects: {happiness: 10, popularity: 3}, was: 'Luxury sedan'},
      {id: 'gwhiz', name: 'G-Whiz', emoji: '🚙', price: 140000, upkeep: 5500, effects: {happiness: 10, popularity: 4}},
    ]},
    {name: 'Porch', tier: 'luxury', kind: 'Car', weight: 0.6, models: [
      {id: 'nineeleven', name: '9-Eleven', emoji: '🏎️', price: 105000, upkeep: 4200, effects: {happiness: 10, looks: 2, popularity: 3}},
      {id: 'chilipepper', name: 'Chili Pepper', emoji: '🚙', price: 95000, upkeep: 3800, effects: {happiness: 9, popularity: 3}},
    ]},
    {name: 'Ferraroni', tier: 'exotic', kind: 'Car', weight: 0.25, models: [
      {id: 'testyrosa', name: 'Testy Rosa', emoji: '🏎️', price: 240000, upkeep: 12000, effects: {happiness: 12, looks: 3, popularity: 6}},
      {id: 'spaghettigt', name: 'Spaghetti GT', emoji: '🏎️', price: 180000, upkeep: 9000, effects: {happiness: 11, looks: 2, popularity: 5}},
    ]},
    {name: 'Lamburgini', tier: 'exotic', kind: 'Car', weight: 0.2, models: [
      {id: 'counthatch', name: 'Count Hatch', emoji: '🏎️', price: 260000, upkeep: 13000, effects: {happiness: 12, looks: 3, popularity: 7}},
      {id: 'hurricane', name: 'Hurricane', emoji: '🏎️', price: 210000, upkeep: 11000, effects: {happiness: 12, looks: 2, popularity: 6}},
    ]},
  ]},
  {id: 'boats', name: 'Boat dealer', emoji: '⛵', description: 'Kayaks to superyachts.', minAge: 16, license: 'boat',
    names: ['{surname} Marine', '{bright} Boatyard', 'The {animal} Marina', '{street} Harbor Sales'], makes: [
    {name: 'Old Clown', tier: 'economy', kind: 'Boat', weight: 1.4, models: [
      {id: 'kayak', name: 'Paddle Pal', emoji: '🛶', price: 650, upkeep: 0, effects: {happiness: 4, health: 2}, was: 'Kayak'},
      {id: 'canoe', name: 'River Rascal', emoji: '🛶', price: 900, upkeep: 0, effects: {happiness: 4, health: 2}},
    ]},
    {name: 'See-Dew', tier: 'mid', kind: 'Boat', weight: 1.1, models: [
      {id: 'jetski', name: 'Splashtastic', emoji: '🌊', price: 12500, upkeep: 800, effects: {happiness: 8}, was: 'Jet ski'},
      {id: 'splashpro', name: 'Splash Lite', emoji: '🌊', price: 9000, upkeep: 650, effects: {happiness: 7}},
    ]},
    {name: 'Boston Wailer', tier: 'mid', kind: 'Boat', weight: 1, models: [
      {id: 'fishingboat', name: 'Reel Deal', emoji: '🎣', price: 29000, upkeep: 1500, effects: {happiness: 6, stress: -4}, was: 'Fishing boat'},
      {id: 'montalk', name: 'Mon-Talk', emoji: '🚤', price: 38000, upkeep: 1800, effects: {happiness: 7, stress: -3}},
    ]},
    {name: 'Benny-Toe', tier: 'luxury', kind: 'Boat', weight: 0.7, models: [
      {id: 'sailboat', name: 'Breezy 36', emoji: '⛵', price: 68000, upkeep: 3500, effects: {happiness: 8, stress: -5}, was: 'Sailboat'},
      {id: 'oceanish', name: 'Ocean-ish 45', emoji: '⛵', price: 82000, upkeep: 4000, effects: {happiness: 9, stress: -5}},
    ]},
    {name: 'Cigarillo', tier: 'luxury', kind: 'Boat', weight: 0.6, models: [
      {id: 'speedboat', name: 'Top Gunwale', emoji: '🚤', price: 95000, upkeep: 5000, effects: {happiness: 10, popularity: 4}, was: 'Speedboat'},
      {id: 'smokeshow', name: 'Smokeshow', emoji: '🚤', price: 140000, upkeep: 6500, effects: {happiness: 10, popularity: 5}},
    ]},
    {name: 'Feastship', tier: 'exotic', kind: 'Boat', weight: 0.15, models: [
      {id: 'yacht', name: 'Seven Seas', emoji: '🛥️', price: 1900000, upkeep: 190000, effects: {happiness: 15, popularity: 10}, was: 'Superyacht'},
      {id: 'gigayacht', name: 'Gigayacht', emoji: '🛳️', price: 4200000, upkeep: 380000, effects: {happiness: 16, popularity: 12}},
    ]},
  ]},
  {id: 'aircraft', name: 'Aircraft dealer', emoji: '✈️', description: 'Planes and helicopters.', minAge: 17, license: 'pilot',
    names: ['{surname} Aviation', '{bright} Aero Sales', 'Flying {animal} Hangar', '{street} Airfield'], makes: [
    {name: 'Flimsy Aero', tier: 'economy', kind: 'Aircraft', weight: 1.3, models: [
      {id: 'ultralight', name: 'Featherlite', emoji: '🪂', price: 48000, upkeep: 3000, effects: {happiness: 8}, was: 'Ultralight'},
      {id: 'gnat', name: 'Gnat', emoji: '🪂', price: 62000, upkeep: 3500, effects: {happiness: 8}},
    ]},
    {name: 'Cessnot', tier: 'mid', kind: 'Aircraft', weight: 1.2, models: [
      {id: 'trainer', name: 'Skyhoggy', emoji: '🛩️', price: 160000, upkeep: 12000, effects: {happiness: 10}, was: 'Two-seat propeller plane'},
      {id: 'skylazy', name: 'Skylazy', emoji: '🛩️', price: 210000, upkeep: 14000, effects: {happiness: 10}},
    ]},
    {name: 'De Haveaguess', tier: 'mid', kind: 'Aircraft', weight: 0.8, models: [
      {id: 'seaplane', name: 'Water Weasel', emoji: '🛩️', price: 480000, upkeep: 30000, effects: {happiness: 12}, was: 'Seaplane'},
      {id: 'logflume', name: 'Log Flume', emoji: '🛩️', price: 390000, upkeep: 26000, effects: {happiness: 11}},
    ]},
    {name: 'Bellow', tier: 'luxury', kind: 'Aircraft', weight: 0.6, models: [
      {id: 'helicopter', name: 'Whirly Twirly', emoji: '🚁', price: 1250000, upkeep: 90000, effects: {happiness: 12, popularity: 6}, was: 'Helicopter'},
      {id: 'jetrancher', name: 'JetRancher', emoji: '🚁', price: 900000, upkeep: 70000, effects: {happiness: 12, popularity: 5}},
    ]},
    {name: 'Gulpsteam', tier: 'exotic', kind: 'Aircraft', weight: 0.25, models: [
      {id: 'jet', name: 'G-Whizz 550', emoji: '✈️', price: 9500000, upkeep: 600000, effects: {happiness: 15, popularity: 12}, was: 'Private jet'},
      {id: 'gwhizz650', name: 'G-Whizz 650', emoji: '✈️', price: 14000000, upkeep: 850000, effects: {happiness: 16, popularity: 14}},
    ]},
  ]},
]

export const findStore = (id: string) => stores.find(s => s.id === id)

/** Kinds that keep their full value when bought; everything else resells at 75% of the price. */
export const investmentKinds = ['Home', 'Stocks', 'Bonds', 'Art', 'Collectible']

/** Yearly value change by kind; Stocks swing randomly between 0.84 and 1.23. Unlisted kinds use 1.012. */
export const appreciation: Record<string, number> = {
  Home: 1.025, Bonds: 1.03, Art: 1.04, Collectible: 1.012, Luxury: 1.012,
  Car: 0.9, Motorcycle: 0.88, Boat: 0.9, Aircraft: 0.93, Bike: 0.85, Instrument: 0.95, Item: 0.8, Toy: 0.7,
}

/** Any item a store can sell, as one common shape: an everyday item, a kind of home (at its middle price) or a vehicle model. */
export function storeItem(storeId: string, itemId: string): StoreItem | undefined {
  const store = findStore(storeId)
  if (!store) return undefined
  const item = store.pool?.find(i => i.id === itemId)
  if (item) return item
  const home = store.homes?.find(h => h.id === itemId)
  if (home) return {id: home.id, name: home.name, emoji: home.emoji, price: Math.round((home.price[0] + home.price[1]) / 2), kind: 'Home', upkeep: home.upkeep, effects: home.effects}
  for (const make of store.makes ?? []) {
    const model = make.models.find(m => m.id === itemId)
    if (model) return {id: model.id, name: `${make.name} ${model.name}`, emoji: model.emoji, price: model.price, kind: make.kind, upkeep: model.upkeep, effects: model.effects}
  }
  return undefined
}
