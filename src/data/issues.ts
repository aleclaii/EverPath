/** Things that go wrong with a home or vehicle in poor condition. `cost` is the repair bill as a share of the holding's value. */
export interface Issue {text: string; cost: number}

export const homeIssues: Issue[] = [
  {text: 'The roof started leaking', cost: 0.03},
  {text: 'The boiler gave up', cost: 0.015},
  {text: 'Damp crept up the walls', cost: 0.02},
  {text: 'A pipe burst under the floor', cost: 0.025},
  {text: 'The wiring keeps tripping the fuses', cost: 0.02},
  {text: 'Termites moved into the beams', cost: 0.04},
  {text: 'The windows rattle and let the cold in', cost: 0.015},
  {text: 'A crack opened in the foundation', cost: 0.05},
]

export const vehicleIssues: Issue[] = [
  {text: 'The engine makes a grinding noise', cost: 0.12},
  {text: 'It broke down on the highway', cost: 0.08},
  {text: 'The brakes squeal at every stop', cost: 0.05},
  {text: 'The battery keeps dying overnight', cost: 0.03},
  {text: 'Rust ate through the underside', cost: 0.1},
  {text: 'The gearbox slips between gears', cost: 0.15},
  {text: 'A warning light will not go off', cost: 0.04},
]
