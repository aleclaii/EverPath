import type {FieldPool} from './types.ts'

/**
 * Fields group careers that overlap. Every career in a field can draw its projects, milestones,
 * yearly events and bonus objectives from the field's pool, as well as from its own kit.
 * Templates here may use only this pool's words and the shared words.
 */
export const fieldPools: FieldPool[] = [
  {
    id: 'office', label: 'Business and money', emoji: '💼',
    names: ['The {quarter} {report}', 'Fix the {dept} {report}', 'The {client} account review'],
    words: {
      quarter: ['first-quarter', 'year-end', 'midyear', 'fall'],
      report: ['budget', 'forecast', 'audit', 'strategy deck', 'cost review'],
      dept: ['sales', 'finance', 'operations', 'customer'],
      client: ['Rowan', 'Alder', 'Fairmont', 'Wexley', 'Calloway'],
    },
    steps: [['Pull the spreadsheets', 'Find the problem', 'Draft the recommendations', 'Get sign-off', 'Present the plan', 'Follow up']],
    events: [
      {title: 'The printer jammed', text: 'The office printer ate the {project} handouts an hour before the meeting.', effects: {stress: 4}, work: -1},
      {title: 'An office birthday', text: 'The team chipped in for cake for {coworker}. Morale went up.', team: 3, effects: {happiness: 2}},
      {title: 'A surprise audit', text: 'Compliance came knocking at {company}. Your records were in order, and {boss} noticed.', boss: 5, effects: {stress: 3}},
      {title: 'A spreadsheet hero', text: 'You found the formula error that had been haunting {project} for weeks.', work: 2, points: 4},
    ],
    objectives: [
      {kind: 'stat', stat: 'discipline', min: 66, text: 'Stay organized: stay focused or better'},
      {kind: 'skill', skill: 'leadership', min: 20, text: 'Lead the room: leadership 20 or more'},
    ],
  },
  {
    id: 'creative', label: 'Creative arts', emoji: '🎨',
    names: ['The {mood} {piece}', 'A {mood} {piece} for {patron}', '{patron}’s {piece}'],
    words: {
      mood: ['bold', 'dreamy', 'minimal', 'retro', 'playful', 'moody'],
      piece: ['collection', 'commission', 'portfolio piece', 'showcase', 'concept'],
      patron: ['a gallery', 'a festival', 'an old friend', 'a big client', 'the city'],
    },
    steps: [['Find inspiration', 'Sketch ideas', 'Make the first draft', 'Get feedback', 'Polish the details', 'Reveal it']],
    events: [
      {title: 'Creative block', text: 'Nothing worked on {project} for a whole month. Then, in the shower, an idea.', effects: {stress: 5, happiness: -2}, work: 1},
      {title: 'A gallery shoutout', text: 'A local critic praised your work on {project}.', effects: {happiness: 4, fame: 2}, points: 5},
      {title: 'Stolen idea', text: 'Someone online copied your style. {coworker} helped you document the original.', coworker: 6, effects: {stress: 3}},
      {title: 'Studio jam session', text: 'The team stayed late riffing on ideas for {project}.', team: 3, work: 1},
    ],
    objectives: [
      {kind: 'skill', skill: 'art', min: 25, text: 'Bring your eye: art 25 or more'},
      {kind: 'solo', text: 'Make it entirely your own: no collaborators'},
    ],
  },
  {
    id: 'media', label: 'Media and spotlight', emoji: '📣',
    names: ['The {topic} {format}', 'A {topic} exclusive', 'Going live: {topic}'],
    words: {
      topic: ['city hall', 'celebrity', 'climate', 'local hero', 'tech scandal', 'sports upset'],
      format: ['special', 'feature', 'segment', 'campaign', 'series'],
    },
    steps: [['Pitch the angle', 'Book the interviews', 'Record the footage', 'Cut it together', 'Go live', 'Answer the comments']],
    events: [
      {title: 'Went viral', text: 'A clip from {project} spread everywhere overnight.', effects: {fame: 4, happiness: 3}, points: 6},
      {title: 'A bad review', text: 'Online critics tore into {project}. {boss} told you not to read the comments.', effects: {happiness: -3, stress: 4}},
      {title: 'Interview request', text: 'A podcast asked you to talk about {project}.', effects: {fame: 2}, boss: 3},
      {title: 'Deadline crunch', text: 'The whole team pulled an all-nighter for {project}.', work: 2, team: 2, effects: {stress: 6, health: -2}},
    ],
    objectives: [
      {kind: 'stat', stat: 'looks', min: 60, text: 'Camera ready: looks 60% or more'},
      {kind: 'skill', skill: 'writing', min: 20, text: 'Find the words: writing 20 or more'},
    ],
  },
  {
    id: 'care', label: 'Health and care', emoji: '🩹',
    names: ['The {ward} {program}', 'A {season} {program}', 'Caring for {patient}'],
    words: {
      ward: ['night-shift', 'children’s ward', 'clinic', 'community', 'recovery'],
      program: ['care plan', 'outreach program', 'checkup drive', 'wellness week'],
      patient: ['a long-term patient', 'a nervous newcomer', 'a big family', 'a retired teacher'],
    },
    steps: [['Meet the patient', 'Assess their needs', 'Make a care plan', 'Check in daily', 'Review progress', 'Celebrate recovery']],
    events: [
      {title: 'A thank-you card', text: 'A family you cared for sent a card to {company}. {boss} pinned it to the wall.', effects: {happiness: 5, karma: 2}, boss: 4},
      {title: 'A double shift', text: '{coworker} called in sick, so you covered a double shift.', coworker: 5, effects: {stress: 6, health: -2}, work: 1},
      {title: 'Flu season', text: 'Half the team caught the flu. You kept going on {project}.', effects: {health: -3}, work: 1, points: 3},
      {title: 'A calm night', text: 'For once, nothing went wrong. The team shared stories over vending-machine snacks.', team: 3, effects: {stress: -4}},
    ],
    objectives: [
      {kind: 'stat', stat: 'stress', max: 49, text: 'Keep your cool: stay steady or calmer'},
      {kind: 'stat', stat: 'karma', min: 60, text: 'Lead with kindness: stay kind or better'},
    ],
  },
  {
    id: 'emergency', label: 'Emergency services', emoji: '🚨',
    names: ['The {district} {drill}', 'Operation {code}', '{season} {drill}'],
    words: {
      district: ['downtown', 'harbor', 'north side', 'hill country', 'airport'],
      drill: ['response drill', 'safety campaign', 'readiness review', 'training week'],
      code: ['Red Kite', 'Steady Hand', 'Night Watch', 'Clear Path'],
    },
    steps: [['Brief the crew', 'Check the gear', 'Run the drill', 'Review the response', 'Fix the gaps', 'Pass the inspection']],
    events: [
      {title: 'A dramatic rescue', text: 'Your quick thinking during a call made the local news.', effects: {fame: 3, happiness: 4, karma: 3}, points: 6, boss: 4},
      {title: 'A long night', text: 'Calls came in all night. {coworker} kept you going with terrible jokes.', coworker: 6, effects: {stress: 6, health: -2}},
      {title: 'New equipment', text: '{company} finally replaced the old gear. Training on it moved {project} along.', work: 1, effects: {happiness: 2}},
      {title: 'A close call', text: 'Something went wrong during a call. Nobody was hurt, but it shook you.', effects: {stress: 8, happiness: -3}},
    ],
    objectives: [
      {kind: 'stat', stat: 'health', min: 65, text: 'Stay fit for duty: health 65% or more'},
      {kind: 'team', count: 3, text: 'Train as a unit: collaborate with 3 coworkers'},
    ],
  },
  {
    id: 'public', label: 'Public service', emoji: '🏛️',
    names: ['The {place} {initiative}', 'A new {issue} plan', 'The {season} {initiative}'],
    words: {
      place: ['Riverside', 'Old Town', 'Eastgate', 'Mill District', 'Harborview'],
      initiative: ['outreach day', 'review board', 'community forum', 'reform plan'],
      issue: ['safety', 'housing', 'literacy', 'transit', 'park'],
    },
    steps: [['Gather the facts', 'Hear from the public', 'Draft the proposal', 'Win support', 'Put it in place', 'Report back']],
    events: [
      {title: 'A heated meeting', text: 'A public meeting about {project} turned into a shouting match.', effects: {stress: 5}, work: -1},
      {title: 'Red tape', text: 'A form for {project} needed three signatures and a stamp nobody could find.', effects: {stress: 3}, work: -1},
      {title: 'A community thank-you', text: 'Neighbors wrote to {company} praising your work.', effects: {karma: 3, happiness: 3}, boss: 4, points: 3},
      {title: 'Budget approved', text: 'The money for {project} finally came through.', work: 2, effects: {happiness: 2}},
    ],
    objectives: [
      {kind: 'stat', stat: 'karma', min: 60, text: 'Earn public trust: stay kind or better'},
      {kind: 'boss', min: 75, text: 'Have leadership firmly behind you: boss 75% or more'},
    ],
  },
  {
    id: 'tech', label: 'Science and technology', emoji: '🧪',
    names: ['The {system} {upgrade}', '{system} {version}', 'Project {code}'],
    words: {
      system: ['Billing', 'Sensor', 'Routing', 'Cloud', 'Search', 'Robotics'],
      upgrade: ['migration', 'overhaul', 'prototype', 'security patch'],
      version: ['2.0', 'Next', 'Lite', 'X'],
      code: ['Falcon', 'Ember', 'Glacier', 'Vortex', 'Pixel'],
    },
    steps: [['Scope the problem', 'Write the design doc', 'Build a prototype', 'Test everything', 'Fix the edge cases', 'Launch']],
    events: [
      {title: 'A server outage', text: 'Everything went down at 3 a.m. You and {coworker} got it back up.', coworker: 6, effects: {stress: 6}, points: 4},
      {title: 'A hackathon win', text: 'Your weekend hack for {company} won the internal hackathon.', effects: {happiness: 4, smarts: 2}, points: 6, boss: 3},
      {title: 'Scope creep', text: '{boss} added three “small” features to {project}.', work: -1, effects: {stress: 4}},
      {title: 'Clean code', text: 'You refactored the messiest part of {project}. Everything got faster.', work: 2, effects: {smarts: 1}},
    ],
    objectives: [
      {kind: 'skill', skill: 'technology', min: 30, text: 'Know the stack: technology 30 or more'},
      {kind: 'stat', stat: 'smarts', min: 70, text: 'Think it through: smarts 70% or more'},
    ],
  },
  {
    id: 'research', label: 'Research', emoji: '🔬',
    names: ['A study of {subject}', 'The {subject} survey', 'Mapping {subject}'],
    words: {
      subject: ['migration patterns', 'memory', 'soil health', 'ocean currents', 'sleep', 'tiny fossils'],
    },
    steps: [['Review the literature', 'Design the study', 'Collect the data', 'Run the analysis', 'Write it up', 'Survive peer review']],
    events: [
      {title: 'Grant approved', text: 'The funding for {project} came through.', work: 2, effects: {happiness: 4}, boss: 3},
      {title: 'Contaminated samples', text: 'A batch of samples for {project} was ruined. Back to square one on that step.', work: -2, effects: {stress: 5}},
      {title: 'A conference talk', text: 'You presented early results from {project} to a packed room.', effects: {fame: 2, smarts: 1}, points: 5},
      {title: 'Eureka', text: 'The data finally made sense. You and {coworker} celebrated with terrible coffee.', coworker: 5, work: 1, effects: {happiness: 3}},
    ],
    objectives: [
      {kind: 'skill', skill: 'science', min: 30, text: 'Rigorous methods: science 30 or more'},
      {kind: 'stat', stat: 'discipline', min: 66, text: 'Record everything: stay focused or better'},
    ],
  },
  {
    id: 'trades', label: 'Skilled trades', emoji: '🧰',
    names: ['The {building} {job}', '{client} family {job}', 'Emergency {job} on {street}'],
    words: {
      building: ['farmhouse', 'corner shop', 'old library', 'duplex', 'community center'],
      job: ['repair', 'renovation', 'rebuild', 'fix-up', 'install'],
      client: ['Okafor', 'Lindgren', 'Takahashi', 'Delgado', 'Murphy'],
      street: ['Cherry Lane', 'Quarry Road', 'Fifth Street', 'Bayview Drive'],
    },
    steps: [['Look over the job', 'Write the quote', 'Get the materials', 'Do the work', 'Check it twice', 'Get paid']],
    events: [
      {title: 'A missing part', text: 'The supplier lost the order for {project}. A week of waiting.', work: -1, effects: {stress: 3}},
      {title: 'A grateful customer', text: 'A customer left a glowing review for {company}.', boss: 5, effects: {happiness: 3}, pay: 0.01},
      {title: 'A sore back', text: 'A long week of lifting caught up with you.', effects: {health: -3, stress: 2}},
      {title: 'A neat trick', text: '{coworker} showed you a shortcut that saved hours on {project}.', coworker: 5, work: 2},
    ],
    objectives: [
      {kind: 'skill', skill: 'crafts', min: 25, text: 'Do it right: crafts 25 or more'},
      {kind: 'stat', stat: 'health', min: 60, text: 'Stay strong: health 60% or more'},
    ],
  },
  {
    id: 'food', label: 'Food and hospitality', emoji: '🍽️',
    names: ['A {season} menu', 'The {event} spread', 'A new {treat} for the counter'],
    words: {
      event: ['wedding', 'graduation', 'charity gala', 'street fair', 'family reunion'],
      treat: ['bread', 'pie', 'jam', 'soup', 'salad'],
    },
    steps: [['Dream up the menu', 'Shop the market', 'Test the recipes', 'Prep all morning', 'Serve the crowd', 'Clean the kitchen']],
    events: [
      {title: 'A food critic visits', text: 'A critic came in unannounced and loved {project}.', effects: {fame: 2, happiness: 4}, points: 6, boss: 4},
      {title: 'The walk-in froze', text: 'The fridge broke overnight and the prep for {project} was lost.', work: -1, effects: {stress: 5}},
      {title: 'Family meal', text: 'You cooked staff lunch. {coworker} asked for the recipe.', coworker: 5, team: 2},
      {title: 'A packed weekend', text: 'Every table was full all weekend.', effects: {stress: 5}, pay: 0.015, points: 3},
    ],
    objectives: [
      {kind: 'skill', skill: 'crafts', min: 20, text: 'Steady hands: crafts 20 or more'},
      {kind: 'team', count: 3, text: 'Run a tight line: collaborate with 3 coworkers'},
    ],
  },
  {
    id: 'outdoors', label: 'Outdoors and animals', emoji: '🌲',
    names: ['The {season} {survey}', 'Protecting the {habitat}', 'The {animal} {survey}'],
    words: {
      survey: ['count', 'survey', 'rescue', 'restoration'],
      habitat: ['wetlands', 'old forest', 'meadow', 'tide pools', 'river bend'],
      animal: ['owl', 'beaver', 'salmon', 'fox', 'honeybee'],
    },
    steps: [['Scout the area', 'Pack the gear', 'Work in the field', 'Log the findings', 'Write the report', 'Share the results']],
    events: [
      {title: 'A muddy week', text: 'It rained every day of fieldwork for {project}.', effects: {happiness: -2, health: 1}, work: 1},
      {title: 'A rare sighting', text: 'You and {coworker} spotted something nobody had seen here in years.', coworker: 6, effects: {happiness: 5}, points: 4},
      {title: 'Lost in the hills', text: 'A wrong turn cost the team a day. {boss} was not amused.', boss: -4, work: -1},
      {title: 'Fresh air', text: 'A season outdoors left you feeling great.', effects: {health: 4, stress: -4}},
    ],
    objectives: [
      {kind: 'stat', stat: 'health', min: 60, text: 'Field fit: health 60% or more'},
      {kind: 'skill', skill: 'athletics', min: 15, text: 'Rugged legs: athletics 15 or more'},
    ],
  },
  {
    id: 'fitness', label: 'Sports and fitness', emoji: '🏅',
    names: ['The {season} {challenge}', 'Road to the {event}', 'The {challenge} challenge'],
    words: {
      challenge: ['strength', 'endurance', 'comeback', 'personal-best', 'team-building'],
      event: ['regionals', 'nationals', 'charity race', 'big match', 'finals'],
    },
    steps: [['Set the goal', 'Build a plan', 'Train hard', 'Rest and recover', 'Peak at the right time', 'Compete']],
    events: [
      {title: 'A pulled muscle', text: 'You overdid it in training and pulled a muscle.', effects: {health: -5, happiness: -2}, work: -1},
      {title: 'A new record', text: 'You beat your personal best. {coworker} filmed it.', coworker: 4, effects: {happiness: 5}, points: 5},
      {title: 'Sponsor interest', text: 'A sportswear brand reached out about {project}.', effects: {fame: 3}, pay: 0.02},
      {title: 'Team retreat', text: '{company} took everyone on a weekend retreat.', team: 4, effects: {stress: -4}},
    ],
    objectives: [
      {kind: 'stat', stat: 'health', min: 75, text: 'Peak condition: health 75% or more'},
      {kind: 'skill', skill: 'athletics', min: 35, text: 'Elite form: athletics 35 or more'},
    ],
  },
  {
    id: 'travel', label: 'Travel and transport', emoji: '✈️',
    names: ['The {route} {mission}', 'A {mission} to {place}', '{season} {mission}'],
    words: {
      route: ['northern', 'overnight', 'coastal', 'long-haul', 'mountain'],
      mission: ['run', 'expedition', 'deployment', 'route survey'],
      place: ['the islands', 'the far north', 'the capital', 'the coast', 'the high desert'],
    },
    steps: [['Plan the route', 'Check the weather', 'Load up', 'Make the trip', 'Handle the surprises', 'Arrive safely']],
    events: [
      {title: 'Grounded by weather', text: 'A storm delayed {project} by a week.', work: -1, effects: {stress: 3}},
      {title: 'A perfect landing', text: 'Everything about the last leg of {project} went smoothly.', points: 4, boss: 3},
      {title: 'Jet lag', text: 'Too many time zones in one month.', effects: {health: -3, happiness: -1}},
      {title: 'A new city', text: 'A layover turned into a day of exploring with {coworker}.', coworker: 6, effects: {happiness: 4}},
    ],
    objectives: [
      {kind: 'skill', skill: 'languages', min: 20, text: 'Speak the local tongue: languages 20 or more'},
      {kind: 'stat', stat: 'stress', max: 49, text: 'Calm under pressure: stay steady or calmer'},
    ],
  },
  {
    id: 'streets', label: 'Off the books', emoji: '🕶️',
    names: ['The {place} score', 'A quiet word with {rival}', 'Clean up the {place} mess'],
    words: {
      place: ['pier', 'nightclub', 'scrapyard', 'card room', 'train depot'],
      rival: ['the Ferrante brothers', 'Old Moira', 'the Docksiders', 'Slim Castellan'],
    },
    steps: [['Ask around', 'Find the weak spot', 'Pay off a lookout', 'Make the move', 'Cover your tracks', 'Collect']],
    events: [
      {title: 'Heat from the police', text: 'Detectives started asking about {project}. Everyone went quiet for a while.', work: -1, effects: {stress: 6}},
      {title: 'A loyal crew', text: '{coworker} kept your name out of it when it counted.', coworker: 8, effects: {stress: -2}},
      {title: 'A rival crew', text: 'Another crew moved in on your turf. {boss} wants it handled.', boss: -3, effects: {stress: 5}},
      {title: 'A fat envelope', text: 'An old debt got paid back with interest.', pay: 0.03, effects: {karma: -2}},
    ],
    objectives: [
      {kind: 'solo', text: 'Fewer witnesses: work alone'},
      {kind: 'stat', stat: 'stress', max: 49, text: 'Nerves of steel: stay steady or calmer'},
    ],
  },
]

export const findField = (id: string) => fieldPools.find(f => f.id === id)
