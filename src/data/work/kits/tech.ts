import type {ProjectKit} from '../types.ts'

/** Software, science and engineering. */
export const techKits: ProjectKit[] = [
  {
    track: 'Technology', fields: ['tech'], noun: 'project',
    emoji: ['💻', '🛠️', '📱', '🧩', '🚀', '🖥️'],
    names: ['{product} {version}', 'Project {codename}', 'The {product} rewrite', '{product} for {platform}', '{bright} {product}'],
    companies: ['{bright} Labs', '{bright} Software', '{surname} Systems', 'Byte{tail}'],
    words: {
      product: ['Checkout', 'Search', 'Payments', 'Photo sync', 'Chat', 'Dashboard', 'Login', 'Map tiles', 'Playlist'],
      version: ['2.0', 'Lite', 'Pro', 'Next', 'v3', 'Beta'],
      codename: ['Otter', 'Comet', 'Pebble', 'Sparrow', 'Nimbus', 'Basil', 'Quartz'],
      platform: ['phones', 'watches', 'cars', 'the web', 'tablets'],
      tail: ['wise', 'forge', 'nest', 'loop', 'field'],
    },
    steps: [
      ['Write the spec', 'Sketch the design', 'Build the prototype', 'Fix the bugs', 'Pass code review', 'Ship it'],
      ['Plan the sprint', 'Set up the servers', 'Write the tests', 'Load-test it', 'Roll it out'],
    ],
    special: {name: 'Pair-program with a teammate', emoji: '👩‍💻', description: 'Two people, one keyboard.', team: true, effects: {smarts: 1}},
    events: [
      {title: 'It works on my machine', text: '{project} worked for you and nobody else. You and {coworker} tracked it down.', coworker: 4, effects: {stress: 4}},
      {title: 'A smooth launch', text: '{project}’s beta went out without a single bug report.', points: 5, boss: 4},
    ],
    objectives: [{kind: 'skill', skill: 'technology', min: 35, text: 'Senior-level code: technology 35 or more'}],
  },
  {
    track: 'Science', fields: ['research', 'tech'], noun: 'experiment',
    emoji: ['🔬', '🧪', '🧫', '🔭', '🧬', '⚗️'],
    names: ['The {subject} study', 'Mapping {subject}', 'A {adjective} {subject} trial', 'Project {codename}', '{subject} under {condition}'],
    companies: ['the {bright} Institute', '{surname} Research Lab', '{bright} BioWorks', 'the {surname} Foundation'],
    words: {
      subject: ['deep-sea microbes', 'bee navigation', 'solar cells', 'glacier melt', 'sleep cycles', 'soil fungi', 'comet dust'],
      adjective: ['long-term', 'double-blind', 'field', 'pilot', 'cold-weather'],
      codename: ['Halcyon', 'Fernlight', 'Tidepool', 'Aurora', 'Lumen'],
      condition: ['pressure', 'moonlight', 'zero gravity', 'the microscope'],
    },
    steps: [
      ['Form a hypothesis', 'Write the grant', 'Collect samples', 'Run the trials', 'Analyze the data', 'Publish the paper'],
      ['Calibrate the equipment', 'Set up the lab', 'Gather results', 'Peer review', 'Present at a conference'],
    ],
    special: {name: 'Brainstorm at the whiteboard', emoji: '🧠', description: 'Throw ideas around with the lab.', team: true, effects: {smarts: 2}},
    events: [
      {title: 'A lab fire drill', text: 'The alarm went off mid-experiment. {project} lost a day.', work: -1, effects: {stress: 3}},
      {title: 'Cited by a rival', text: 'A famous lab cited your work on {project}.', effects: {fame: 2, happiness: 4}, points: 5},
    ],
    objectives: [{kind: 'skill', skill: 'science', min: 35, text: 'Publishable work: science 35 or more'}],
  },
  {
    track: 'Cybersecurity', fields: ['tech'], noun: 'security audit',
    emoji: ['🔐', '🛡️', '🕵️', '💾', '🧑‍💻'],
    names: ['Locking down {target}', 'The {threat} response', 'Red team: {target}', 'Operation {codename}'],
    companies: ['{bright} Security', '{surname} Cyber Defense', 'Fort{tail}'],
    words: {
      target: ['the bank app', 'the hospital network', 'the city’s traffic lights', 'a smart fridge fleet', 'the voting system'],
      threat: ['phishing', 'ransomware', 'password leak', 'botnet'],
      codename: ['Iron Key', 'Night Owl', 'Firewall', 'Deadbolt'],
      tail: ['gate', 'lock', 'vault', 'wall'],
    },
    steps: [['Map the systems', 'Hunt for weaknesses', 'Write the exploit', 'Patch the holes', 'Train the staff', 'Sign off the audit']],
    special: {name: 'Run a phishing test', emoji: '🎣', description: 'See who clicks the fake email.', effects: {smarts: 1, karma: -1}},
    events: [
      {title: 'A real attack', text: 'Hackers hit {company} for real. You stopped them at 2 a.m.', effects: {stress: 7}, points: 7, boss: 5},
      {title: 'Password123', text: 'You found {boss}’s password on a sticky note. Awkward.', boss: -2, effects: {happiness: 2}},
    ],
    objectives: [{kind: 'skill', skill: 'technology', min: 40, text: 'Think like an attacker: technology 40 or more'}],
  },
  {
    track: 'Data science', fields: ['tech', 'research'], noun: 'model',
    emoji: ['📊', '🤖', '📈', '🧮', '🗃️'],
    names: ['Predicting {target}', 'The {target} dashboard', 'Cleaning the {dataset} data', 'A model for {target}'],
    companies: ['{bright} Analytics', '{surname} Data', '{bright} Insights'],
    words: {
      target: ['bus delays', 'ice cream sales', 'flu season', 'customer churn', 'crop yields', 'traffic jams'],
      dataset: ['weather', 'census', 'sales', 'sensor', 'survey'],
    },
    steps: [['Ask the right question', 'Gather the data', 'Clean the mess', 'Train the model', 'Check for bias', 'Present the findings']],
    special: {name: 'Clean a messy dataset', emoji: '🧹', description: 'Ninety percent of the job, honestly.', effects: {discipline: 2, stress: 1}},
    events: [
      {title: 'Garbage in', text: 'The data for {project} turned out to be half duplicates.', work: -1, effects: {stress: 4}},
      {title: 'A chart that changed minds', text: 'Your chart for {project} made the executives change course.', points: 6, boss: 4},
    ],
    objectives: [{kind: 'stat', stat: 'smarts', min: 75, text: 'See the signal: smarts 75% or more'}],
  },
  {
    track: 'Aerospace engineering', fields: ['tech', 'research', 'travel'], noun: 'mission',
    emoji: ['🚀', '🛰️', '✈️', '🛸', '🌍'],
    names: ['The {craft} {mission}', '{codename} launch', 'Testing the {part}', 'A {craft} for {destination}'],
    companies: ['{bright} Aerospace', '{surname} Rocketworks', 'the {bright} Space Agency'],
    words: {
      craft: ['satellite', 'lunar lander', 'cargo drone', 'weather balloon', 'solar glider'],
      mission: ['mission', 'prototype', 'test flight', 'redesign'],
      codename: ['Kestrel', 'Polaris', 'Halley', 'Tern', 'Seraph'],
      part: ['heat shield', 'fuel pump', 'landing legs', 'guidance chip'],
      destination: ['the Moon', 'Mars orbit', 'the arctic', 'deep space'],
    },
    steps: [['Set the requirements', 'Run the simulations', 'Build the parts', 'Test in the wind tunnel', 'Fix what broke', 'Launch']],
    special: {name: 'Run a wind-tunnel test', emoji: '🌬️', description: 'Watch smoke curl over your design.', effects: {smarts: 2}},
    events: [
      {title: 'Scrubbed launch', text: 'The launch for {project} was scrubbed for weather.', work: -1, effects: {stress: 4}},
      {title: 'Liftoff', text: 'The test flight for {project} went perfectly. The control room cheered.', effects: {happiness: 7, fame: 2}, points: 7, team: 3},
    ],
    objectives: [{kind: 'skill', skill: 'science', min: 40, text: 'Rocket science: science 40 or more'}],
  },
  {
    track: 'Marine biology', fields: ['research', 'outdoors', 'travel'], noun: 'expedition',
    emoji: ['🐋', '🐠', '🐙', '🦈', '🪸', '🌊'],
    names: ['The {creature} study', 'Diving the {place}', 'Saving the {place}', 'Tagging {creature}s'],
    companies: ['the {bright} Oceanographic Institute', '{bright} Marine Lab', 'the {surname} Aquarium'],
    words: {
      creature: ['humpback whale', 'octopus', 'sea turtle', 'manta ray', 'seahorse'],
      place: ['coral reef', 'kelp forest', 'deep trench', 'mangroves', 'tide pools'],
    },
    steps: [['Plan the dive', 'Charter the boat', 'Collect samples', 'Tag the animals', 'Analyze the results', 'Share the findings']],
    special: {name: 'Go on a research dive', emoji: '🤿', description: 'Bubbles, fish and clipboards.', effects: {health: 2, happiness: 2}},
    events: [
      {title: 'Seasick', text: 'Rough seas made the whole crew of {project} miserable.', effects: {health: -2, happiness: -2}},
      {title: 'A whale breached beside you', text: 'A whale breached right next to the boat. The footage went viral.', effects: {fame: 3, happiness: 6}, points: 4},
    ],
    objectives: [{kind: 'skill', skill: 'athletics', min: 20, text: 'Strong swimmer: athletics 20 or more'}],
  },
]
