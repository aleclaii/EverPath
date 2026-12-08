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
}

export interface Store {
  id: string
  name: string
  emoji: string
  description: string
  minAge: number
  license?: License
  /** Homes are paid 20% down, with the rest as a mortgage at 4%. */
  mortgage?: boolean
  /** Only for players who have a pet. */
  needsPet?: boolean
  items: StoreItem[]
}

/** Shops in the marketplace (Assets → Visit the marketplace). Add a store or an item here and it appears automatically. */
export const stores: Store[] = [
  {id: 'candy', name: 'Candy shop', emoji: '🍬', description: 'Sweets and treats.', minAge: 4, items: [
    {id: 'lollipop', name: 'Lollipop', emoji: '🍭', price: 1, effects: {happiness: 2}, outcome: 'You made it last the whole afternoon.'},
    {id: 'chocolate', name: 'Chocolate bar', emoji: '🍫', price: 2, effects: {happiness: 3, health: -1}},
    {id: 'icecream', name: 'Ice cream cone', emoji: '🍦', price: 4, effects: {happiness: 4}, outcome: 'Most of it made it into your mouth.'},
    {id: 'gummy', name: 'Giant gummy bear', emoji: '🐻', price: 8, effects: {happiness: 5, health: -2}, outcome: 'It was bigger than your head. You regret nothing.'},
  ]},
  {id: 'toys', name: 'Toy store', emoji: '🧸', description: 'Games, plushies and building sets.', minAge: 3, items: [
    {id: 'teddy', name: 'Teddy bear', emoji: '🧸', price: 15, kind: 'Toy', effects: {happiness: 4}},
    {id: 'boardgame', name: 'Board game', emoji: '🎲', price: 25, kind: 'Toy', effects: {happiness: 3, smarts: 1}},
    {id: 'buildingset', name: 'Building set', emoji: '🧱', price: 45, kind: 'Toy', effects: {happiness: 3}, skills: {crafts: 3}},
    {id: 'scooter', name: 'Kick scooter', emoji: '🛴', price: 55, kind: 'Toy', effects: {happiness: 4, health: 1}},
    {id: 'rccar', name: 'Remote-control car', emoji: '🏎️', price: 70, kind: 'Toy', effects: {happiness: 5}},
    {id: 'dollhouse', name: 'Dollhouse', emoji: '🏡', price: 95, kind: 'Toy', effects: {happiness: 5}, skills: {performance: 1}},
  ]},
  {id: 'books', name: 'Bookstore', emoji: '📚', description: 'Comics, novels and reference books.', minAge: 5, items: [
    {id: 'comic', name: 'Comic book', emoji: '💥', price: 5, effects: {happiness: 3, smarts: 1}},
    {id: 'notebook', name: 'Fancy notebook', emoji: '📓', price: 10, effects: {happiness: 1}, skills: {writing: 2}},
    {id: 'novel', name: 'Bestselling novel', emoji: '📕', price: 16, effects: {smarts: 2, stress: -2}, skills: {writing: 1}},
    {id: 'encyclopedia', name: 'Encyclopedia set', emoji: '📚', price: 140, kind: 'Collectible', effects: {smarts: 5}, skills: {science: 2}},
  ]},
  {id: 'bikes', name: 'Bike shop', emoji: '🚲', description: 'Wheels for every age.', minAge: 5, items: [
    {id: 'helmet', name: 'Helmet', emoji: '⛑️', price: 45, kind: 'Item', effects: {health: 1}},
    {id: 'kidsbike', name: 'Kids’ bike', emoji: '🚲', price: 130, kind: 'Bike', effects: {happiness: 5}},
    {id: 'bmx', name: 'BMX bike', emoji: '🚴', price: 300, kind: 'Bike', effects: {happiness: 5, popularity: 1}, skills: {athletics: 1}},
    {id: 'mountainbike', name: 'Mountain bike', emoji: '🚵', price: 680, kind: 'Bike', effects: {happiness: 5, health: 2}},
    {id: 'roadbike', name: 'Road bike', emoji: '🚴', price: 1150, kind: 'Bike', effects: {happiness: 4, health: 2}},
    {id: 'ebike', name: 'Electric bike', emoji: '⚡', price: 2300, kind: 'Bike', upkeep: 40, effects: {happiness: 6}},
  ]},
  {id: 'sports', name: 'Sports store', emoji: '⚽', description: 'Gear for every game.', minAge: 6, items: [
    {id: 'ball', name: 'Basketball', emoji: '🏀', price: 25, kind: 'Item', effects: {happiness: 2}, skills: {athletics: 2}},
    {id: 'skateboard', name: 'Skateboard', emoji: '🛹', price: 85, kind: 'Item', effects: {happiness: 3, popularity: 1}, skills: {athletics: 2}},
    {id: 'racket', name: 'Tennis racket', emoji: '🎾', price: 120, kind: 'Item', effects: {health: 1}, skills: {athletics: 3}},
    {id: 'surfboard', name: 'Surfboard', emoji: '🏄', price: 480, kind: 'Item', effects: {happiness: 4}, skills: {athletics: 3}},
    {id: 'golfclubs', name: 'Golf clubs', emoji: '⛳', price: 950, kind: 'Item', effects: {happiness: 3}, skills: {athletics: 2}},
    {id: 'homegym', name: 'Home gym', emoji: '🏋️', price: 1600, kind: 'Item', effects: {health: 4, looks: 2}},
  ]},
  {id: 'music', name: 'Music store', emoji: '🎸', description: 'Instruments and gear.', minAge: 6, items: [
    {id: 'ukulele', name: 'Ukulele', emoji: '🪕', price: 65, kind: 'Instrument', effects: {happiness: 3}, skills: {music: 3}},
    {id: 'guitar', name: 'Acoustic guitar', emoji: '🎸', price: 260, kind: 'Instrument', effects: {happiness: 3}, skills: {music: 4}},
    {id: 'keyboard', name: 'Keyboard', emoji: '🎹', price: 420, kind: 'Instrument', effects: {happiness: 3}, skills: {music: 4}},
    {id: 'violin', name: 'Violin', emoji: '🎻', price: 640, kind: 'Instrument', effects: {discipline: 2}, skills: {music: 5}},
    {id: 'drums', name: 'Drum kit', emoji: '🥁', price: 950, kind: 'Instrument', effects: {happiness: 5, stress: -3}, skills: {music: 4}, outcome: 'You bought a drum kit. The neighbors have been informed.'},
  ]},
  {id: 'pets', name: 'Pet supplies', emoji: '🐾', description: 'Treats and toys for your pets.', minAge: 6, needsPet: true, items: [
    {id: 'treats', name: 'Pet treats', emoji: '🦴', price: 8, petBond: 3, effects: {happiness: 2}, outcome: 'Your pets lined up for treats.'},
    {id: 'pettoy', name: 'Squeaky toy', emoji: '🧶', price: 12, petBond: 4, effects: {happiness: 2}, outcome: 'The squeaking has not stopped since.'},
    {id: 'petbed', name: 'Cozy pet bed', emoji: '🛏️', price: 70, kind: 'Item', petBond: 8, effects: {happiness: 2}, outcome: 'Your pets ignored the bed for a day, then refused to leave it.'},
  ]},
  {id: 'mall', name: 'Shopping mall', emoji: '🛍️', description: 'Clothes, gadgets and everyday things.', minAge: 10, items: [
    {id: 'tshirt', name: 'Graphic T-shirt', emoji: '👕', price: 20, effects: {looks: 1, happiness: 2}},
    {id: 'backpack', name: 'Backpack', emoji: '🎒', price: 45, kind: 'Item', effects: {happiness: 1}},
    {id: 'sunglasses', name: 'Sunglasses', emoji: '🕶️', price: 60, kind: 'Item', effects: {looks: 2, popularity: 1}},
    {id: 'perfume', name: 'Perfume', emoji: '🌸', price: 75, effects: {looks: 2, happiness: 2}},
    {id: 'jeans', name: 'Designer jeans', emoji: '👖', price: 95, kind: 'Item', effects: {looks: 3, popularity: 1}},
    {id: 'sneakers', name: 'Limited sneakers', emoji: '👟', price: 160, kind: 'Item', effects: {looks: 2, popularity: 3}},
    {id: 'smartwatch', name: 'Smartwatch', emoji: '⌚', price: 260, kind: 'Item', effects: {happiness: 3}},
    {id: 'phone', name: 'Smartphone', emoji: '📱', price: 720, kind: 'Item', upkeep: 240, effects: {happiness: 5, popularity: 3}, outcome: 'You bought a new phone. The group chat welcomes you.'},
  ]},
  {id: 'electronics', name: 'Electronics store', emoji: '💻', description: 'Consoles, computers and cameras.', minAge: 10, items: [
    {id: 'headphones', name: 'Noise-canceling headphones', emoji: '🎧', price: 160, kind: 'Item', effects: {happiness: 3, stress: -2}},
    {id: 'console', name: 'Game console', emoji: '🎮', price: 460, kind: 'Item', effects: {happiness: 6}, skills: {technology: 1}},
    {id: 'tablet', name: 'Tablet', emoji: '📲', price: 520, kind: 'Item', effects: {happiness: 3, smarts: 1}},
    {id: 'camera', name: 'Mirrorless camera', emoji: '📷', price: 850, kind: 'Item', effects: {happiness: 3}, skills: {art: 4}},
    {id: 'drone', name: 'Camera drone', emoji: '🛸', price: 900, kind: 'Item', effects: {happiness: 4}, skills: {technology: 2}},
    {id: 'laptop', name: 'Laptop', emoji: '💻', price: 1150, kind: 'Item', effects: {smarts: 2}, skills: {technology: 3}},
    {id: 'tv', name: 'Big-screen TV', emoji: '📺', price: 1300, kind: 'Item', effects: {happiness: 4}},
  ]},
  {id: 'pawn', name: 'Pawn shop', emoji: '🏷️', description: 'Bargains, oddities and mystery boxes.', minAge: 16, items: [
    {id: 'oldrecord', name: 'Vintage record', emoji: '💿', price: 30, kind: 'Collectible', effects: {happiness: 2}},
    {id: 'oldcamera', name: 'Film camera', emoji: '📸', price: 75, kind: 'Collectible', skills: {art: 2}},
    {id: 'mystery', name: 'Mystery box', emoji: '🎁', price: 50, mystery: true},
  ]},
  {id: 'jewelry', name: 'Jewelry store', emoji: '💎', description: 'Rings, necklaces and fine watches.', minAge: 16, items: [
    {id: 'necklace', name: 'Silver necklace', emoji: '📿', price: 160, kind: 'Luxury', effects: {looks: 2}},
    {id: 'ring', name: 'Gold ring', emoji: '💍', price: 650, kind: 'Luxury', effects: {looks: 2, happiness: 2}},
    {id: 'earrings', name: 'Diamond earrings', emoji: '💎', price: 2600, kind: 'Luxury', effects: {looks: 4, happiness: 3}},
    {id: 'watch', name: 'Luxury watch', emoji: '⌚', price: 8500, kind: 'Luxury', upkeep: 60, effects: {looks: 3, happiness: 4}},
  ]},
  {id: 'motorcycles', name: 'Motorcycle dealer', emoji: '🏍️', description: 'Scooters to superbikes.', minAge: 16, license: 'motorcycle', items: [
    {id: 'moped', name: 'Moped', emoji: '🛵', price: 2600, kind: 'Motorcycle', upkeep: 250, effects: {happiness: 5}},
    {id: 'dirtbike', name: 'Dirt bike', emoji: '🏍️', price: 5200, kind: 'Motorcycle', upkeep: 400, effects: {happiness: 6}},
    {id: 'cruiser', name: 'Cruiser motorcycle', emoji: '🏍️', price: 14500, kind: 'Motorcycle', upkeep: 700, effects: {happiness: 7, popularity: 2}},
    {id: 'sportbike', name: 'Sport bike', emoji: '🏍️', price: 19000, kind: 'Motorcycle', upkeep: 900, effects: {happiness: 8, popularity: 3}},
  ]},
  {id: 'cars', name: 'Car dealership', emoji: '🚗', description: 'New and used cars.', minAge: 16, license: 'car', items: [
    {id: 'hatchback', name: 'Used hatchback', emoji: '🚗', price: 5500, kind: 'Car', upkeep: 550, effects: {happiness: 5}},
    {id: 'sedan', name: 'Compact sedan', emoji: '🚘', price: 18500, kind: 'Car', upkeep: 900, effects: {happiness: 6}},
    {id: 'suv', name: 'Family SUV', emoji: '🚙', price: 32000, kind: 'Car', upkeep: 1300, effects: {happiness: 6}},
    {id: 'pickup', name: 'Pickup truck', emoji: '🛻', price: 36000, kind: 'Car', upkeep: 1400, effects: {happiness: 6}},
    {id: 'electric', name: 'Electric car', emoji: '🔋', price: 42000, kind: 'Car', upkeep: 600, effects: {happiness: 7, karma: 2}},
    {id: 'sportscar', name: 'Sports car', emoji: '🏎️', price: 88000, kind: 'Car', upkeep: 3500, effects: {happiness: 10, looks: 2, popularity: 4}},
    {id: 'limousine', name: 'Luxury sedan', emoji: '🚘', price: 125000, kind: 'Car', upkeep: 5000, effects: {happiness: 10, popularity: 3}},
  ]},
  {id: 'boats', name: 'Boat dealer', emoji: '⛵', description: 'Kayaks to superyachts.', minAge: 16, license: 'boat', items: [
    {id: 'kayak', name: 'Kayak', emoji: '🛶', price: 650, kind: 'Boat', effects: {happiness: 4, health: 2}},
    {id: 'jetski', name: 'Jet ski', emoji: '🌊', price: 12500, kind: 'Boat', upkeep: 800, effects: {happiness: 8}},
    {id: 'fishingboat', name: 'Fishing boat', emoji: '🎣', price: 29000, kind: 'Boat', upkeep: 1500, effects: {happiness: 6, stress: -4}},
    {id: 'sailboat', name: 'Sailboat', emoji: '⛵', price: 68000, kind: 'Boat', upkeep: 3500, effects: {happiness: 8, stress: -5}},
    {id: 'speedboat', name: 'Speedboat', emoji: '🚤', price: 95000, kind: 'Boat', upkeep: 5000, effects: {happiness: 10, popularity: 4}},
    {id: 'yacht', name: 'Superyacht', emoji: '🛥️', price: 1900000, kind: 'Boat', upkeep: 190000, effects: {happiness: 15, popularity: 10}},
  ]},
  {id: 'aircraft', name: 'Aircraft dealer', emoji: '✈️', description: 'Planes and helicopters.', minAge: 17, license: 'pilot', items: [
    {id: 'ultralight', name: 'Ultralight', emoji: '🪂', price: 48000, kind: 'Aircraft', upkeep: 3000, effects: {happiness: 8}},
    {id: 'trainer', name: 'Two-seat propeller plane', emoji: '🛩️', price: 160000, kind: 'Aircraft', upkeep: 12000, effects: {happiness: 10}},
    {id: 'seaplane', name: 'Seaplane', emoji: '🛩️', price: 480000, kind: 'Aircraft', upkeep: 30000, effects: {happiness: 12}},
    {id: 'helicopter', name: 'Helicopter', emoji: '🚁', price: 1250000, kind: 'Aircraft', upkeep: 90000, effects: {happiness: 12, popularity: 6}},
    {id: 'jet', name: 'Private jet', emoji: '✈️', price: 9500000, kind: 'Aircraft', upkeep: 600000, effects: {happiness: 15, popularity: 12}},
  ]},
  {id: 'art', name: 'Art gallery', emoji: '🖼️', description: 'Prints and originals that can gain value.', minAge: 18, items: [
    {id: 'poster', name: 'Signed poster', emoji: '🖼️', price: 120, kind: 'Collectible', effects: {happiness: 2}},
    {id: 'print', name: 'Limited-edition print', emoji: '🎨', price: 850, kind: 'Collectible', effects: {happiness: 3}},
    {id: 'painting', name: 'Original painting', emoji: '🖌️', price: 6500, kind: 'Art', effects: {happiness: 4}},
    {id: 'sculpture', name: 'Bronze sculpture', emoji: '🗿', price: 26000, kind: 'Art', upkeep: 200, effects: {happiness: 5, popularity: 2}},
  ]},
  {id: 'investments', name: 'Investment broker', emoji: '📈', description: 'Funds and bonds.', minAge: 18, items: [
    {id: 'indexfund', name: 'Index fund', emoji: '📈', price: 500, kind: 'Stocks'},
    {id: 'techstocks', name: 'Tech stocks', emoji: '💹', price: 1000, kind: 'Stocks'},
    {id: 'bonds', name: 'Government bonds', emoji: '🏛️', price: 1000, kind: 'Bonds'},
  ]},
  {id: 'realestate', name: 'Real estate agency', emoji: '🏠', description: 'Homes with 20% down and a mortgage for the rest.', minAge: 18, mortgage: true, items: [
    {id: 'studio', name: 'Studio apartment', emoji: '🏢', price: 75000, kind: 'Home', upkeep: 1800, effects: {happiness: 6}},
    {id: 'condo', name: 'City condo', emoji: '🏙️', price: 185000, kind: 'Home', upkeep: 3200, effects: {happiness: 7}},
    {id: 'townhouse', name: 'Townhouse', emoji: '🏘️', price: 270000, kind: 'Home', upkeep: 4200, effects: {happiness: 8}},
    {id: 'house', name: 'Family house', emoji: '🏡', price: 390000, kind: 'Home', upkeep: 5500, effects: {happiness: 9}},
    {id: 'farmhouse', name: 'Farmhouse with land', emoji: '🌾', price: 520000, kind: 'Home', upkeep: 6500, effects: {happiness: 9, stress: -3}},
    {id: 'beachhouse', name: 'Beach house', emoji: '🏖️', price: 780000, kind: 'Home', upkeep: 9000, effects: {happiness: 10, stress: -4}},
    {id: 'mansion', name: 'Mansion', emoji: '🏰', price: 3600000, kind: 'Home', upkeep: 60000, effects: {happiness: 12, popularity: 8}},
    {id: 'island', name: 'Private island', emoji: '🏝️', price: 26000000, kind: 'Home', upkeep: 400000, effects: {happiness: 15, popularity: 15}},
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
