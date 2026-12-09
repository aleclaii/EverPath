import type {ProjectKit} from '../types.ts'

/** Offices, money and public life. */
export const businessKits: ProjectKit[] = [
  {
    track: 'Business', fields: ['office'], noun: 'project',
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
    events: [
      {title: 'A deal on a napkin', text: 'You sketched the terms for {project} on a napkin over lunch. It worked.', work: 2, points: 3},
      {title: 'A reorg', text: '{company} reshuffled every team. You kept your desk, barely.', effects: {stress: 5}, team: -2},
    ],
    objectives: [{kind: 'skill', skill: 'leadership', min: 25, text: 'Run the room: leadership 25 or more'}],
  },
  {
    track: 'Law', fields: ['office', 'public'], noun: 'case',
    emoji: ['⚖️', '📜', '🏛️', '🗃️', '🔍', '🖋️'],
    names: ['{party} v. {party2}', 'The {matter} matter', 'In re {party}', 'The {matter} appeal', '{party} {matter} dispute'],
    companies: ['{surname} & {surname2} LLP', '{surname} Law', '{bright} Legal', '{surname}, {surname2} & Co.'],
    words: {
      party: ['Hollis', 'Marrow', 'Quint', 'Delacroix', 'Penrose', 'Vandermeer', 'Okafor', 'Lindqvist'],
      party2: ['the City', 'Northwind Inc.', 'the Harbor Board', 'Ashby Foods', 'Greer Shipping'],
      matter: ['fence line', 'trademark', 'contract', 'inheritance', 'shipping', 'noise complaint'],
      surname2: ['Morgan', 'Bennett', 'Rivera', 'Hayes', 'Patel', 'Okada', 'Chen', 'Brooks'],
    },
    steps: [
      ['Meet the client', 'Review the documents', 'Interview the witnesses', 'File the motions', 'Argue in court', 'Hear the verdict'],
      ['Open the file', 'Research precedent', 'Draft the brief', 'Negotiate a settlement', 'Close the case'],
    ],
    special: {name: 'Prepare a witness', emoji: '🗣️', description: 'Walk them through the questions.', effects: {smarts: 1, stress: 2}},
    events: [
      {title: 'A surprise witness', text: 'Opposing counsel produced a surprise witness in {project}. You rallied.', effects: {stress: 6}, points: 4},
      {title: 'Billable hours', text: '{boss} reminded everyone about billable hours. Again.', effects: {stress: 4}, work: 1},
    ],
    objectives: [{kind: 'stat', stat: 'smarts', min: 75, text: 'Out-think the other side: smarts 75% or more'}],
  },
  {
    track: 'Government', fields: ['public', 'office'], noun: 'initiative',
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
    events: [
      {title: 'A leaked memo', text: 'An early draft of {project} leaked to the press. {boss} was furious.', boss: -4, effects: {stress: 5}},
      {title: 'Ribbon cutting', text: 'The mayor showed up to praise {company}’s work.', points: 4, effects: {happiness: 3}},
    ],
    objectives: [{kind: 'skill', skill: 'writing', min: 20, text: 'Write a clear policy: writing 20 or more'}],
  },
  {
    track: 'Accounting', fields: ['office'], noun: 'audit',
    emoji: ['🧮', '📒', '🧾', '📊', '💹'],
    names: ['The {client} {filing}', '{season} {filing}', 'Untangling the {client} books', 'The {client} expense mystery'],
    companies: ['{surname} & Co. Accountants', '{bright} Tax Partners', '{surname} Ledger Group'],
    words: {
      client: ['Bakewell', 'Stonebridge', 'Larkspur', 'Hutchins', 'Merriweather', 'Quayle'],
      filing: ['tax return', 'audit', 'year-end close', 'payroll review', 'reconciliation'],
    },
    steps: [['Collect the receipts', 'Match every transaction', 'Flag the oddities', 'Ask awkward questions', 'Balance the books', 'File on time']],
    special: {name: 'Double-check the numbers', emoji: '🔎', description: 'Go through it all once more.', effects: {discipline: 2, stress: 1}},
    events: [
      {title: 'Tax season', text: 'Every client needed something yesterday. You lived on coffee.', effects: {stress: 7}, work: 2},
      {title: 'A missing zero', text: 'You caught a missing zero that would have cost {company} dearly.', points: 6, boss: 5},
    ],
    objectives: [{kind: 'stat', stat: 'discipline', min: 66, text: 'Not a cent out of place: stay focused or better'}],
  },
  {
    track: 'Finance', fields: ['office'], noun: 'portfolio',
    emoji: ['💹', '🏦', '💰', '📉', '📈'],
    names: ['The {sector} fund', 'A {risk} bet on {sector}', 'The {client} portfolio', '{season} rebalancing'],
    companies: ['{bright} Capital', '{surname} Investments', '{bright} Trust Bank', '{surname} Brothers Securities'],
    words: {
      sector: ['green energy', 'biotech', 'shipping', 'farmland', 'robotics', 'water'],
      risk: ['careful', 'bold', 'contrarian', 'long-term'],
      client: ['Pemberton', 'Ashworth', 'Silvermoon', 'Haverford', 'Ito'],
    },
    steps: [['Study the market', 'Build the model', 'Pitch the trade', 'Place the orders', 'Watch the swings', 'Report the returns']],
    special: {name: 'Read the market news', emoji: '📰', description: 'Get ahead of the morning headlines.', effects: {smarts: 1, stress: 2}},
    events: [
      {title: 'Market crash', text: 'Markets fell hard for a week. {project} took a beating.', work: -1, effects: {stress: 8}},
      {title: 'A great call', text: 'Your bet in {project} paid off. {boss} bought the team dinner.', points: 7, team: 2, pay: 0.03},
    ],
    objectives: [{kind: 'stat', stat: 'stress', max: 49, text: 'Steady nerves: stay steady or calmer'}],
  },
  {
    track: 'Marketing', fields: ['office', 'media', 'creative'], noun: 'campaign',
    emoji: ['📣', '🎯', '🛍️', '📱', '🪧'],
    names: ['The {product} {campaign}', '{season} {campaign}', 'Make {product} cool again', 'The {product} relaunch'],
    companies: ['{bright} Agency', '{surname} & Hart Marketing', 'Studio {bright}'],
    words: {
      product: ['oat milk', 'sneaker', 'banking app', 'electric scooter', 'sparkling tea', 'board game'],
      campaign: ['campaign', 'billboard blitz', 'social push', 'launch event', 'mascot contest'],
    },
    steps: [['Know the audience', 'Brainstorm slogans', 'Design the ads', 'Test with a focus group', 'Launch the campaign', 'Count the clicks']],
    special: {name: 'Run a focus group', emoji: '🗨️', description: 'Find out what people really think.', team: true, effects: {smarts: 1}},
    events: [
      {title: 'A slogan flop', text: 'The tagline for {project} meant something rude in another language.', work: -1, boss: -3},
      {title: 'A catchy jingle', text: 'Everyone at {company} is humming the jingle you wrote for {project}.', points: 5, team: 2},
    ],
    objectives: [{kind: 'skill', skill: 'writing', min: 20, text: 'Catchy copy: writing 20 or more'}],
  },
  {
    track: 'Real estate', fields: ['office'], noun: 'listing',
    emoji: ['🏠', '🏡', '🔑', '🏘️', '🏢'],
    names: ['The {style} on {street}', 'Selling the {style} {feature}', 'The {street} open house', 'A {style} for the {buyer}'],
    companies: ['{bright} Realty', '{surname} Homes', '{bright} Properties'],
    words: {
      style: ['cottage', 'loft', 'townhouse', 'farmhouse', 'penthouse', 'bungalow'],
      street: ['Maple Court', 'Seaview Road', 'Juniper Lane', 'Kingsway', 'Brook Street'],
      feature: ['with a pool', 'with a view', 'that needs love', 'with a big garden'],
      buyer: ['young couple', 'retired sailors', 'family of six', 'tech founder'],
    },
    steps: [['Meet the sellers', 'Stage the home', 'Take the photos', 'Hold the open house', 'Negotiate offers', 'Hand over the keys']],
    special: {name: 'Host an open house', emoji: '🏡', description: 'Fresh cookies and a firm handshake.', effects: {looks: 1, stress: 2}},
    events: [
      {title: 'A bidding war', text: 'Three buyers fought over {project}. Your commission went up.', pay: 0.04, points: 4},
      {title: 'The deal fell through', text: 'The buyer for {project} got cold feet at the last minute.', work: -2, effects: {stress: 5}},
    ],
    objectives: [{kind: 'stat', stat: 'looks', min: 55, text: 'First impressions: looks 55% or more'}],
  },
  {
    track: 'Politics', fields: ['public', 'media'], noun: 'campaign promise',
    emoji: ['🗳️', '🎙️', '🏛️', '📜', '🤝'],
    names: ['The {issue} bill', 'Keep the {issue} promise', 'The {place} rally', 'A deal on {issue}'],
    companies: ['the {bright} Party office', 'the {bright} Assembly', 'the office of {surname}'],
    words: {
      issue: ['school lunch', 'clean water', 'transit', 'small business', 'housing', 'parks'],
      place: ['riverfront', 'town square', 'county fair', 'union hall'],
    },
    steps: [['Poll the voters', 'Write the speech', 'Shake every hand', 'Win over rivals', 'Pass the vote', 'Hold the press conference']],
    special: {name: 'Kiss babies at a rally', emoji: '👶', description: 'Smile for the cameras.', effects: {fame: 1, looks: 1, stress: 2}},
    events: [
      {title: 'A scandal', text: 'An old photo of you resurfaced. {boss} told you to apologize fast.', effects: {fame: 2, stress: 6}, boss: -4},
      {title: 'A great debate', text: 'You won a televised debate about {project}.', effects: {fame: 4}, points: 6},
    ],
    objectives: [{kind: 'skill', skill: 'leadership', min: 30, text: 'Inspire the crowd: leadership 30 or more'}],
  },
]
