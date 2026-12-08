export interface Species {name: string; emoji: string; lifespan: number; price: number; upkeep: number; walks?: boolean}

export const species: Species[] = [
  {name: 'Dog', emoji: '🐶', lifespan: 13, price: 300, upkeep: 450, walks: true},
  {name: 'Cat', emoji: '🐱', lifespan: 15, price: 150, upkeep: 350},
  {name: 'Rabbit', emoji: '🐰', lifespan: 9, price: 80, upkeep: 150},
  {name: 'Hamster', emoji: '🐹', lifespan: 3, price: 30, upkeep: 60},
  {name: 'Guinea pig', emoji: '🐹', lifespan: 6, price: 50, upkeep: 100},
  {name: 'Goldfish', emoji: '🐠', lifespan: 7, price: 15, upkeep: 30},
  {name: 'Parakeet', emoji: '🦜', lifespan: 9, price: 60, upkeep: 80},
  {name: 'Turtle', emoji: '🐢', lifespan: 35, price: 60, upkeep: 70},
  {name: 'Lizard', emoji: '🦎', lifespan: 14, price: 100, upkeep: 120},
]

export const petNames = ['Biscuit', 'Pepper', 'Mochi', 'Noodle', 'Luna', 'Ziggy', 'Pickles', 'Maple', 'Clover', 'Waffles', 'Juniper', 'Sprout', 'Bean', 'Comet', 'Olive', 'Toast']

export const findSpecies = (name: string) => species.find(s => s.name === name)!
