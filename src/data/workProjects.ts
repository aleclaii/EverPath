import type {Effects} from '../sim/types.ts'
import {lastNames} from './people.ts'

/**
 * Everything a career needs to generate projects, companies and its special work action.
 * Templates fill each {slot} with a random word from the kit's `words`, or from `sharedWords`.
 * To add variety, add templates or words; to add a career, add a kit with the career's track name.
 */
export interface ProjectKit {
  /** Track name from careers.ts. */
  track: string
  /** What this career calls a project: "project", "dish", "case", "job". */
  noun: string
  /** One is picked for each project. */
  emoji: string[]
  /** Project name templates. */
  names: string[]
  /** Employer name templates; one is picked when the player is hired. */
  companies: string[]
  words: Record<string, string[]>
  /**
   * Milestone sets, each in order with at least 5 steps. A project uses 2 to 5 of a set's steps,
   * always keeping the first and the last.
   */
  steps: string[][]
  /** A second work action only this career has. It adds one unit of work. */
  special: {
    name: string
    emoji: string
    description: string
    /** Every coworker likes the player a little more. */
    team?: boolean
    effects?: Effects
  }
}

/** Words any template can use. */
export const sharedWords: Record<string, string[]> = {
  surname: lastNames,
  season: ['Spring', 'Summer', 'Autumn', 'Winter'],
  bright: ['Bright', 'North', 'Silver', 'Summit', 'Harbor', 'Cedar', 'Blue Lake', 'Evergreen', 'Copper', 'Lantern', 'Meadow', 'Ridge'],
}

export const projectKits: ProjectKit[] = [
  {
    track: 'Business',
    noun: 'project',
    emoji: ['📊', '📈', '💼', '🤝', '📑', '🗂️'],
    names: ['The {client} {deal}', '{season} {deal}', 'Operation {codename}', '{bright} {deal}', 'The {client} turnaround'],
    companies: ['{surname} & Partners', '{bright} Holdings', '{bright} Group', '{surname} Consulting'],
    words: {
      client: ['Harlow', 'Pinecrest', 'Vantage', 'Morrow', 'Quill', 'Ostrander', 'Brightwell', 'Kestrel'],
      deal: ['Merger', 'Pitch', 'Rebrand', 'Expansion', 'Budget review', 'Sales push', 'Launch plan', 'Partnership'],
      codename: ['Bluebird', 'Granite', 'Lighthouse', 'Paper Crane', 'Northstar', 'Clockwork'],
    },
    steps: [
      ['Research the market', 'Draft the proposal', 'Run the numbers', 'Win over the stakeholders', 'Present to the board', 'Close the deal'],
      ['Gather requirements', 'Build the forecast', 'Line up vendors', 'Negotiate terms', 'Sign the contract'],
    ],
    special: {name: 'Network at a mixer', emoji: '🥂', description: 'Trade business cards and favors.', effects: {happiness: 2, stress: 2}},
  },
  {
    track: 'Technology',
    noun: 'project',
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
  },
  {
    track: 'Healthcare',
    noun: 'case',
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
  },
  {
    track: 'Education',
    noun: 'lesson plan',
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
  },
  {
    track: 'Entertainment',
    noun: 'production',
    emoji: ['🎬', '🎭', '🎤', '📽️', '🎞️', '🌟'],
    names: ['{title}: the {format}', 'The {title} {format}', '{season} of {title}', 'A {genre} {format}', '{title} live'],
    companies: ['{bright} Pictures', '{surname} Studios', '{bright} Theater Company', 'Studio {surname}'],
    words: {
      title: ['Paper Moons', 'The Last Ferry', 'Midnight Garden', 'Glass Hearts', 'Neon Orchard', 'Small Town Comets'],
      format: ['film', 'musical', 'series', 'stage show', 'music video', 'tour'],
      genre: ['heist', 'romantic', 'space', 'detective', 'comedy'],
    },
    steps: [
      ['Learn the script', 'Audition', 'Rehearse', 'Shoot the scenes', 'Do the press tour', 'Premiere night'],
      ['Read through', 'Block the scenes', 'Dress rehearsal', 'Opening night', 'Closing night'],
    ],
    special: {name: 'Run lines with the cast', emoji: '🎭', description: 'Practice scenes after hours.', team: true, effects: {looks: 1}},
  },
  {
    track: 'Sports',
    noun: 'season goal',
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
  },
  {
    track: 'Law',
    noun: 'case',
    emoji: ['⚖️', '📜', '🏛️', '🗃️', '🔍', '🖋️'],
    names: ['{party} v. {party2}', 'The {matter} matter', 'In re {party}', 'The {matter} appeal', '{party} {matter} dispute'],
    companies: ['{surname} & {surname2} LLP', '{surname} Law', '{bright} Legal', '{surname}, {surname2} & Co.'],
    words: {
      party: ['Hollis', 'Marrow', 'Quint', 'Delacroix', 'Penrose', 'Vandermeer', 'Okafor', 'Lindqvist'],
      party2: ['the City', 'Northwind Inc.', 'the Harbor Board', 'Ashby Foods', 'Greer Shipping'],
      matter: ['fence line', 'trademark', 'contract', 'inheritance', 'shipping', 'noise complaint'],
      surname2: lastNames,
    },
    steps: [
      ['Meet the client', 'Review the documents', 'Interview the witnesses', 'File the motions', 'Argue in court', 'Hear the verdict'],
      ['Open the file', 'Research precedent', 'Draft the brief', 'Negotiate a settlement', 'Close the case'],
    ],
    special: {name: 'Prepare a witness', emoji: '🗣️', description: 'Walk them through the questions.', effects: {smarts: 1, stress: 2}},
  },
  {
    track: 'Government',
    noun: 'initiative',
    emoji: ['🏛️', '📋', '🗳️', '🚌', '🌳', '📣'],
    names: ['The {place} {plan}', '{season} {plan}', 'A new {thing} policy', 'The {bright} {plan}', 'Fixing {place} {thing}'],
    companies: ['the City of {bright}', '{bright} County Council', 'the Department of {dept}', 'the {bright} Planning Office'],
    words: {
      place: ['Riverside', 'Old Town', 'Market Street', 'Harbor', 'East End', 'Hillcrest'],
      plan: ['park plan', 'bus route', 'budget', 'bike lane', 'library levy', 'cleanup'],
      thing: ['parking', 'recycling', 'streetlight', 'housing', 'pothole', 'noise'],
      dept: ['Transport', 'Parks', 'Housing', 'Public Works', 'Culture'],
    },
    steps: [
      ['Draft the memo', 'Hold a public meeting', 'Collect feedback', 'Revise the plan', 'Win the vote', 'Cut the ribbon'],
      ['Survey residents', 'Write the budget', 'Brief the council', 'Hire contractors', 'Open it to the public'],
    ],
    special: {name: 'Hold a town hall', emoji: '📣', description: 'Hear residents out, politely.', effects: {karma: 1, stress: 3, happiness: 1}},
  },
  {
    track: 'Science',
    noun: 'experiment',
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
  },
  {
    track: 'Skilled trades',
    noun: 'job',
    emoji: ['🔧', '⚡', '🧰', '🏗️', '🔌', '🪛'],
    names: ['Rewire the {building}', 'The {street} {fix}', '{building} {fix}', 'The {client} remodel', 'Storm repairs on {street}'],
    companies: ['{surname} Electric', '{bright} Contractors', '{surname} & Sons', '{bright} Power and Light'],
    words: {
      building: ['old bakery', 'school gym', 'corner bar', 'clock tower', 'farmhouse', 'apartment block'],
      street: ['Elm Street', 'Dockside', 'Mill Lane', 'Station Road', 'Orchard Way'],
      fix: ['panel upgrade', 'rewiring', 'lighting job', 'solar install', 'emergency call'],
      client: ['Nakamura', 'Fitzgerald', 'Moreau', 'Haddad', 'Brennan'],
    },
    steps: [
      ['Inspect the site', 'Order the parts', 'Run the wiring', 'Install the fixtures', 'Pass inspection', 'Hand over the keys'],
      ['Quote the job', 'Pull the permits', 'Strip the old wiring', 'Test every circuit', 'Clean up'],
    ],
    special: {name: 'Teach an apprentice', emoji: '🧑‍🔧', description: 'Show someone the ropes.', team: true, effects: {karma: 1}},
  },
  {
    track: 'Hospitality',
    noun: 'dish',
    emoji: ['🍲', '🍝', '🥘', '🍰', '🍣', '🥗'],
    names: ['{style} {dish} for {occasion}', 'The {season} {dish}', '{style} {dish}', 'A {occasion} tasting menu', 'Chef’s {dish} special'],
    companies: ['{bright} Bistro', 'Café {surname}', 'The {bright} Kitchen', '{surname}’s Table'],
    words: {
      style: ['Smoky', 'Citrus', 'Slow-braised', 'Crispy', 'Herb-crusted', 'Spiced', 'Charred', 'Golden'],
      dish: ['risotto', 'dumplings', 'tart', 'noodle bowl', 'roast', 'chowder', 'tacos', 'soufflé'],
      occasion: ['a wedding', 'a food critic', 'the harvest festival', 'opening night', 'a birthday banquet', 'the mayor'],
    },
    steps: [
      ['Plan the menu', 'Source the ingredients', 'Prep the station', 'Perfect the recipe', 'Cook service', 'Plate it beautifully'],
      ['Test a recipe', 'Order produce', 'Train the line', 'Run a soft opening', 'Serve the guests'],
    ],
    special: {name: 'Taste-test with the team', emoji: '🥄', description: 'Everyone gets a spoon and an opinion.', team: true, effects: {happiness: 2}},
  },
  {
    track: 'Underworld',
    noun: 'job',
    emoji: ['🕶️', '💰', '🗝️', '🚐', '🎲', '💼'],
    names: ['The {target} job', 'Operation {codename}', 'A {cargo} run', 'The {place} drop', 'Settle the {target} debt'],
    companies: ['the {bright} Crew', 'the {surname} Outfit', 'the {bright} Syndicate', 'the Back Room'],
    words: {
      target: ['casino', 'warehouse', 'art gallery', 'harbor', 'card game', 'jewelry'],
      codename: ['Velvet', 'Lowtide', 'Magpie', 'Blackout', 'Silent Bell'],
      cargo: ['midnight', 'watch', 'perfume', 'tire', 'vinyl'],
      place: ['dockyard', 'train yard', 'parking garage', 'laundromat', 'bowling alley'],
    },
    steps: [
      ['Case the place', 'Recruit a driver', 'Get the blueprints', 'Pull the job', 'Lose the tail', 'Split the take'],
      ['Find a buyer', 'Arrange the meet', 'Move the goods', 'Count the cash', 'Lie low'],
    ],
    special: {name: 'Call in a favor', emoji: '📞', description: 'Someone owes you. Remind them.', effects: {karma: -2, stress: 2}},
  },
]

export const findKit = (track: string) => projectKits.find(k => k.track === track)
