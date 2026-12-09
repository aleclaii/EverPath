import type {ProjectKit} from '../types.ts'

/** Health, care and teaching. */
export const careKits: ProjectKit[] = [
  {
    track: 'Healthcare', fields: ['care', 'research'], noun: 'case',
    emoji: ['🩺', '🏥', '💊', '🫀', '🧬', '🩻'],
    names: ['The {patient} case', 'A {condition} puzzle', 'Ward {ward} rounds', '{season} {program}', 'The {condition} study'],
    companies: ['{bright} General Hospital', '{surname} Medical Center', '{bright} Clinic', 'St. {surname} Hospital'],
    words: {
      patient: ['marathon runner', 'twins', 'night-shift baker', 'retired pilot', 'youth soccer', 'mystery fever'],
      condition: ['rare rash', 'stubborn cough', 'sleep', 'heart rhythm', 'allergy', 'knee'],
      ward: ['3B', '7', 'East', 'North', '12'],
      program: ['flu clinic', 'screening drive', 'checkup week', 'wellness program'],
    },
    steps: [
      ['Take the history', 'Order the tests', 'Read the scans', 'Consult a specialist', 'Start treatment', 'Discharge the patient'],
      ['Review the charts', 'Train the nurses', 'Set up the clinic', 'See the patients', 'Report the results'],
    ],
    special: {name: 'Consult with the team', emoji: '🧑‍⚕️', description: 'Talk the case through over coffee.', team: true, effects: {smarts: 1, stress: -1}},
    events: [
      {title: 'A medical mystery solved', text: 'You cracked the diagnosis in {project} that had stumped everyone.', points: 6, boss: 4, effects: {smarts: 1}},
      {title: 'On call all weekend', text: 'Your pager went off every two hours.', effects: {stress: 7, health: -2}, work: 1},
    ],
    objectives: [{kind: 'skill', skill: 'science', min: 30, text: 'Know your medicine: science 30 or more'}],
  },
  {
    track: 'Education', fields: ['public'], noun: 'lesson plan',
    emoji: ['📚', '🍎', '✏️', '🧪', '🗺️', '🎒'],
    names: ['The {subject} unit', '{season} {event}', 'A {subject} field trip', 'The {grade} {event}', '{subject} by {method}'],
    companies: ['{bright} Elementary', '{surname} Middle School', '{bright} High School', '{bright} Academy'],
    words: {
      subject: ['Volcano', 'Fractions', 'Poetry', 'Ancient Rome', 'Planets', 'Plant life', 'Map reading', 'Civics'],
      event: ['science fair', 'reading month', 'spelling bee', 'exam prep', 'class play', 'museum week'],
      grade: ['fourth-grade', 'seventh-grade', 'senior', 'freshman'],
      method: ['song', 'board games', 'cooking', 'puppets', 'experiments'],
    },
    steps: [
      ['Plan the lessons', 'Gather the supplies', 'Teach the first class', 'Grade the homework', 'Help the stragglers', 'Give the final test'],
      ['Book the bus', 'Collect permission slips', 'Prep the worksheets', 'Lead the trip', 'Write the reports'],
    ],
    special: {name: 'Hold office hours', emoji: '🙋', description: 'Stay late for students who need help.', effects: {karma: 2, stress: 2}},
    events: [
      {title: 'A lightbulb moment', text: 'A student who had struggled all year finally got it.', effects: {happiness: 6, karma: 2}, points: 3},
      {title: 'Parent-teacher night', text: 'Three hours of parents, one of them very upset about a B-minus.', effects: {stress: 5}},
    ],
    objectives: [{kind: 'stat', stat: 'stress', max: 49, text: 'Patience of a saint: stay steady or calmer'}],
  },
  {
    track: 'Nursing', fields: ['care'], noun: 'care plan',
    emoji: ['💉', '🩹', '🏥', '🌡️', '🩺'],
    names: ['Room {room}: {patient}', 'The {ward} {program}', 'Getting {patient} home', 'The {season} vaccine drive'],
    companies: ['{bright} Memorial Hospital', '{bright} Care Home', '{surname} Community Clinic'],
    words: {
      room: ['112', '7B', '305', '21', '418'],
      patient: ['Mrs. Abernathy', 'the jazz pianist', 'a newborn', 'a stubborn grandpa', 'the twins'],
      ward: ['maternity', 'pediatric', 'surgical', 'emergency'],
      program: ['rotation', 'discharge plan', 'night watch', 'safety audit'],
    },
    steps: [['Check the vitals', 'Give the medication', 'Update the chart', 'Talk to the family', 'Hand over to the next shift', 'Send them home']],
    special: {name: 'Cover a colleague’s shift', emoji: '🔄', description: 'You’ll be tired. They’ll be grateful.', team: true, effects: {stress: 3, karma: 1}},
    events: [
      {title: 'Twelve-hour shift', text: 'The ward was short-staffed again. You kept everyone safe.', effects: {stress: 6, health: -2}, points: 4},
      {title: 'A patient remembers you', text: 'A former patient stopped by {company} just to say thank you.', effects: {happiness: 6, karma: 2}},
    ],
    objectives: [{kind: 'stat', stat: 'health', min: 60, text: 'On your feet all day: health 60% or more'}],
  },
  {
    track: 'Veterinary medicine', fields: ['care', 'outdoors'], noun: 'patient',
    emoji: ['🐶', '🐱', '🐴', '🦜', '🐄', '🐢'],
    names: ['{pet} with a {problem}', 'The {farm} herd checkup', 'Saving the {wild}', '{pet}’s surgery'],
    companies: ['{bright} Animal Hospital', '{surname} Veterinary Clinic', 'the {bright} Wildlife Center'],
    words: {
      pet: ['A greedy beagle', 'A grumpy cat', 'A racing pigeon', 'A tortoise', 'A show pony', 'A ferret'],
      problem: ['swallowed sock', 'sore paw', 'mystery cough', 'broken wing', 'toothache'],
      farm: ['dairy', 'goat', 'alpaca', 'sheep'],
      wild: ['injured owl', 'stranded seal', 'orphaned fawn', 'tangled turtle'],
    },
    steps: [['Calm the animal', 'Examine it', 'Run the tests', 'Treat it', 'Monitor recovery', 'Send it home']],
    special: {name: 'Do a farm call', emoji: '🚜', description: 'Muddy boots, grateful farmers.', effects: {health: 1, happiness: 1}},
    events: [
      {title: 'A nip on the hand', text: 'A frightened patient bit you. It happens.', effects: {health: -2, stress: 3}},
      {title: 'A miracle recovery', text: 'Nobody thought {project} would pull through. It did.', effects: {happiness: 6}, points: 5, boss: 3},
    ],
    objectives: [{kind: 'stat', stat: 'karma', min: 60, text: 'Gentle hands: stay kind or better'}],
  },
  {
    track: 'Psychology', fields: ['care', 'research'], noun: 'case',
    emoji: ['🧠', '🛋️', '📓', '💭', '🫂'],
    names: ['Helping {client} with {issue}', 'The {issue} support group', 'A study on {issue}', 'The {season} wellbeing program'],
    companies: ['{bright} Counseling', 'the {surname} Practice', '{bright} Wellbeing Center'],
    words: {
      client: ['a burnt-out chef', 'a teenage chess star', 'a retired soldier', 'a new dad', 'a stage actor'],
      issue: ['anxiety', 'grief', 'sleep troubles', 'stage fright', 'big life changes'],
    },
    steps: [['Build trust', 'Listen closely', 'Spot the patterns', 'Try new strategies', 'Track progress', 'Celebrate a breakthrough']],
    special: {name: 'Supervision session', emoji: '🗂️', description: 'Talk through tough cases with a mentor.', effects: {smarts: 1, stress: -2}},
    events: [
      {title: 'A breakthrough', text: 'A client in {project} made a big step forward.', effects: {happiness: 5}, work: 1, points: 3},
      {title: 'Taking it home', text: 'A hard week of sessions followed you home.', effects: {stress: 6, happiness: -2}},
    ],
    objectives: [{kind: 'stat', stat: 'stress', max: 49, text: 'Look after yourself first: stay steady or calmer'}],
  },
  {
    track: 'Paramedic', fields: ['emergency', 'care'], noun: 'shift goal',
    emoji: ['🚑', '🩺', '🚨', '❤️‍🩹', '📟'],
    names: ['The {district} night shift', 'Response times on {road}', 'The {season} {program}', 'Station {number} upgrade'],
    companies: ['{bright} Ambulance Service', '{bright} EMS', 'the {surname} Rescue Squad'],
    words: {
      district: ['downtown', 'river', 'highway', 'stadium', 'old quarter'],
      road: ['Route 9', 'the ring road', 'Bridge Street', 'the coast highway'],
      program: ['CPR training', 'first-aid drive', 'ambulance refit'],
      number: ['4', '11', '17', '23'],
    },
    steps: [['Stock the ambulance', 'Check the radio', 'Answer the calls', 'Stabilize patients', 'Hand over at the hospital', 'Debrief the crew']],
    special: {name: 'Run a CPR drill', emoji: '❤️', description: 'Practice until it’s automatic.', team: true, effects: {health: 1, discipline: 1}},
    events: [
      {title: 'A baby born in the ambulance', text: 'You delivered a baby on the way to the hospital.', effects: {happiness: 7, fame: 1}, points: 5},
      {title: 'Stuck in traffic', text: 'A call took forever because nobody moved over. {boss} filed a complaint.', effects: {stress: 5}},
    ],
    objectives: [{kind: 'stat', stat: 'discipline', min: 66, text: 'Follow protocol: stay focused or better'}],
  },
]
