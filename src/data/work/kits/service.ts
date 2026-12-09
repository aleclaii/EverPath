import type {ProjectKit} from '../types.ts'

/** Uniformed services, the outdoors and sport. */
export const serviceKits: ProjectKit[] = [
  {
    track: 'Firefighting', fields: ['emergency', 'fitness'], noun: 'mission',
    emoji: ['🚒', '🔥', '🧯', '🪜', '🚨'],
    names: ['The {place} fire drill', 'Clearing {place} brush', 'Station {number} readiness', 'The {season} safety tour'],
    companies: ['{bright} Fire Department', 'Station {number}, {bright}', 'the {bright} Fire Brigade'],
    words: {
      place: ['hillside', 'warehouse', 'school', 'harbor', 'forest road'],
      number: ['3', '8', '12', '19'],
    },
    steps: [['Inspect the hoses', 'Climb the ladder drill', 'Visit the schools', 'Answer the alarms', 'Clean the engine', 'Pass inspection']],
    special: {name: 'Run a ladder drill', emoji: '🪜', description: 'Up, down, faster.', team: true, effects: {health: 2}},
    events: [
      {title: 'A cat in a tree', text: 'Yes, really. The neighborhood cheered.', effects: {happiness: 4, karma: 2}, points: 2},
      {title: 'Firehouse chili', text: '{coworker} made the station’s legendary chili.', coworker: 5, team: 2},
    ],
    objectives: [{kind: 'stat', stat: 'health', min: 70, text: 'Fit to carry anyone: health 70% or more'}],
  },
  {
    track: 'Policing', fields: ['emergency', 'public'], noun: 'case',
    emoji: ['👮', '🚓', '🔍', '🗂️', '🧾'],
    names: ['The {crime} case', 'The {place} {crime}s', 'Operation {code}', 'Cold case: {crime}'],
    companies: ['the {bright} Police Department', 'the {bright} Precinct', '{bright} County Sheriff'],
    words: {
      crime: ['bike theft', 'jewel heist', 'graffiti', 'missing dog', 'fake ticket'],
      place: ['harbor', 'subway', 'museum', 'farmers market'],
      code: ['Lantern', 'Quiet Fox', 'Iron Gate', 'Fair Wind'],
    },
    steps: [['Take the report', 'Canvass the neighborhood', 'Follow the evidence', 'Interview suspects', 'Make the arrest', 'Write the report']],
    special: {name: 'Walk the beat', emoji: '🚶', description: 'Get to know the neighborhood.', effects: {health: 1, karma: 1}},
    events: [
      {title: 'A tip pays off', text: 'An anonymous tip cracked {project} wide open.', work: 2, points: 4},
      {title: 'Paperwork mountain', text: 'For every hour on patrol, two hours of forms.', effects: {stress: 4}},
    ],
    objectives: [{kind: 'stat', stat: 'karma', min: 60, text: 'By the book: stay kind or better'}],
  },
  {
    track: 'Military', fields: ['emergency', 'fitness', 'travel'], noun: 'operation',
    emoji: ['🎖️', '🪖', '🛡️', '⛺', '🧭'],
    names: ['Operation {code}', 'The {place} exercise', 'Relief mission to {place}', 'The {season} deployment'],
    companies: ['the {bright} Regiment', 'the {bright} Division', 'Fort {surname}'],
    words: {
      code: ['Northern Light', 'Steel Rain', 'Open Hand', 'Silent Pine', 'Long Watch'],
      place: ['the mountains', 'the coast', 'the flood zone', 'the desert base'],
    },
    steps: [['Receive orders', 'Plan the logistics', 'Train the unit', 'Deploy', 'Complete the objective', 'Return home']],
    special: {name: 'Lead morning drills', emoji: '🏃', description: 'Before sunrise, in formation.', team: true, effects: {health: 2, discipline: 2}},
    events: [
      {title: 'A medal', text: 'You were decorated for your part in {project}.', effects: {fame: 2, happiness: 5}, points: 7},
      {title: 'A long deployment', text: 'Months away from home. You wrote a lot of letters.', effects: {happiness: -4, stress: 4}, work: 1},
    ],
    objectives: [{kind: 'stat', stat: 'discipline', min: 66, text: 'Discipline above all: stay focused or better'}],
  },
  {
    track: 'Park ranger', fields: ['outdoors', 'public'], noun: 'project',
    emoji: ['🏞️', '🌲', '🦌', '🥾', '🗺️'],
    names: ['Restoring the {trail}', 'The {animal} count', 'Wildfire watch at {peak}', 'The {season} visitor guide'],
    companies: ['{bright} National Park', '{bright} State Forest', 'the {bright} Wilderness Service'],
    words: {
      trail: ['ridge trail', 'lake loop', 'old logging road', 'waterfall path'],
      animal: ['elk', 'eagle', 'black bear', 'mountain goat'],
      peak: ['Bald Knob', 'Granite Peak', 'Eagle Point', 'Fire Lookout 9'],
    },
    steps: [['Walk the area', 'Clear the debris', 'Count the wildlife', 'Repair the signs', 'Lead a guided hike', 'File the report']],
    special: {name: 'Lead a guided hike', emoji: '🥾', description: 'Point out the birds and the poison ivy.', effects: {health: 2, happiness: 1}},
    events: [
      {title: 'Lost hikers found', text: 'You found two lost hikers before dark.', effects: {karma: 3, happiness: 4}, points: 5},
      {title: 'A bear in the campsite', text: 'A bear raided the campground. You spent a week on bear-box duty.', effects: {stress: 4}, work: -1},
    ],
    objectives: [{kind: 'skill', skill: 'athletics', min: 20, text: 'Up every trail: athletics 20 or more'}],
  },
  {
    track: 'Sports', fields: ['fitness', 'media'], noun: 'season goal',
    emoji: ['🏆', '⚽', '🏀', '🏃', '🥇', '🏟️'],
    names: ['The {season} {competition}', 'Beat the {rival}', 'A {stat} record', '{competition} run', 'The {rival} rematch'],
    companies: ['{bright} Rovers', '{bright} Athletic Club', '{surname} United', 'The {bright} Hawks'],
    words: {
      competition: ['cup', 'league', 'playoffs', 'derby', 'tournament', 'showcase'],
      rival: ['Coastline Comets', 'Valley Rams', 'Harbor Kings', 'Mountain Lynx', 'City Foxes'],
      stat: ['scoring', 'assists', 'speed', 'clean-sheet', 'endurance'],
    },
    steps: [
      ['Preseason training', 'Study the film', 'Win the opener', 'Survive the slump', 'Make the playoffs', 'Win the final'],
      ['Fitness tests', 'Drill the plays', 'Scout the rival', 'Play the match', 'Celebrate the win'],
    ],
    special: {name: 'Train with the squad', emoji: '🏋️', description: 'Extra drills with your teammates.', team: true, effects: {health: 2, stress: -1}},
    events: [
      {title: 'A last-minute winner', text: 'You scored in the final seconds. The crowd went wild.', effects: {fame: 4, happiness: 6}, points: 6},
      {title: 'Benched', text: '{boss} benched you for a game after a sloppy practice.', boss: -2, effects: {happiness: -4}},
    ],
    objectives: [{kind: 'skill', skill: 'athletics', min: 40, text: 'Top form: athletics 40 or more'}],
  },
  {
    track: 'Fitness coaching', fields: ['fitness'], noun: 'client program',
    emoji: ['🏋️', '🧘', '🚴', '🤸', '💪'],
    names: ['{client}’s {goal}', 'The {season} bootcamp', 'A {goal} plan for {client}', 'The {class} class'],
    companies: ['{bright} Fitness', 'Iron {bright} Gym', '{surname} Strength Studio'],
    words: {
      client: ['a busy surgeon', 'a retired rugby player', 'a nervous beginner', 'a pop singer', 'a grandma of five'],
      goal: ['first marathon', 'strength comeback', 'flexibility plan', 'wedding-day fitness'],
      class: ['sunrise yoga', 'spin', 'kettlebell', 'dance cardio'],
    },
    steps: [['Assess fitness', 'Set the goal', 'Build the program', 'Train together', 'Check the progress', 'Hit the goal']],
    special: {name: 'Teach a group class', emoji: '📢', description: 'Loud music, louder encouragement.', effects: {health: 2, happiness: 1}},
    events: [
      {title: 'A client’s big day', text: 'Your client from {project} crossed the finish line in tears.', effects: {happiness: 6}, points: 5},
      {title: 'No-shows', text: 'Half your clients skipped sessions this month.', work: -1, pay: -0.01},
    ],
    objectives: [{kind: 'stat', stat: 'health', min: 75, text: 'Practice what you preach: health 75% or more'}],
  },
]
