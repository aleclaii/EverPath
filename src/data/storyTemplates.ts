// Story templates for the generator (sim/generate.ts). Each fills its slots from the flavor pack
// of the region the player lives in, so the same template reads differently in Lagos and in Oslo.
//
// Slots: {festival}, {food}, {sport}, {holiday}, {landmark} (from the region's flavor pack),
// {city} (a city in the player's country), {country} and {local} (a local person's full name).
// Flavor phrases are lowercase ("the Edinburgh Fringe"); the generator capitalizes the start of a
// sentence. Phrases may start with "the" or "a", so never put an article or a word like "some" before
// a flavor slot (tests check). Templates never use `about` or `bond`: the people they name are passing strangers.
import type {Story} from '../sim/types.ts'

export interface StoryTemplate extends Omit<Story, 'id'> {
  id: string
}

export const storyTemplates: StoryTemplate[] = [
  // Hopeful
  {id: 'festival_trip', title: 'A weekend at {festival}', description: 'Friends have a spare place for a weekend at {festival}. It means a long trip and very little sleep.', category: 'Lifestyle', minAge: 16, weight: 2, mood: 'hopeful', choices: [
    {text: 'Go', outcome: 'You came back sunburnt, hoarse and happy, with a story you’ll tell for years.', effects: {happiness: 7, stress: -4, money: -250}},
    {text: 'Go for one day', outcome: 'One perfect day, then your own bed. The best of both.', effects: {happiness: 4, stress: -2, money: -80}},
  ]},
  {id: 'cook_off', title: 'The street cook-off', description: 'Your street is holding a cook-off, and this year the challenge is {food}.', category: 'Community', minAge: 12, weight: 2, mood: 'hopeful', choices: [
    {text: 'Enter with a family recipe', outcome: 'You came second, beaten by an old man who has won eleven years running. Everyone wanted your recipe.', effects: {happiness: 6, karma: 2, smarts: 1}},
    {text: 'Be a judge', outcome: 'You tasted fourteen plates and diplomatically loved them all.', effects: {happiness: 5, health: -1, stress: -2}},
  ]},
  {id: 'local_team_final', title: 'The {city} team reaches the final', description: 'The local {sport} team has made it to the final for the first time in decades. {city} is painted in its colours.', category: 'Community', minAge: 6, weight: 2, mood: 'hopeful', choices: [
    {text: 'Watch in the town square', outcome: 'Ten thousand people held their breath at once. They won, and you hugged strangers.', effects: {happiness: 8, stress: -3}},
    {text: 'Get a ticket somehow', outcome: 'It cost far too much, and you’d pay it again.', effects: {happiness: 10, money: -300, stress: -3}},
  ]},
  {id: 'holiday_kindness', title: 'A surprise on {holiday}', description: 'On {holiday}, {local} from down the street knocks with an invitation to share {food}.', category: 'Community', minAge: 6, weight: 2, mood: 'hopeful', choices: [
    {text: 'Go round for dinner', outcome: 'You stayed until midnight. You have a new friend in the neighbourhood.', effects: {happiness: 7, karma: 2, stress: -3, discipline: -1}},
    {text: 'Return the favour', outcome: 'You baked something the next week and took it round. It became a tradition.', effects: {happiness: 5, karma: 4, money: -20}},
  ]},
  {id: 'landmark_visit', title: 'A trip to see {landmark}', description: 'You finally have the chance to see {landmark}, which you have only seen in pictures.', category: 'Travel', minAge: 10, weight: 2, mood: 'hopeful', choices: [
    {text: 'Go at sunrise', outcome: 'You had it nearly to yourself as the light came up. You didn’t take a single photo for the first ten minutes.', effects: {happiness: 8, stress: -5, money: -200}},
    {text: 'Take the guided tour', outcome: 'The guide knew a hundred stories. You remember most of them.', effects: {happiness: 5, smarts: 3, money: -150}},
  ]},
  {id: 'local_mentor', title: 'Advice from {local}', description: '{local}, who has run a small shop in {city} for forty years, offers to teach you the trade on Saturdays.', category: 'Career', minAge: 14, weight: 2, mood: 'hopeful', choices: [
    {text: 'Say yes', outcome: 'You learned to keep books, charm customers and spot a bargain.', effects: {smarts: 4, discipline: 3, happiness: 3, stress: 3}},
    {text: 'Take their best tip and go', outcome: 'One piece of advice, written on the back of a receipt. You still have it.', effects: {smarts: 2, happiness: 2}},
  ]},
  {id: 'sport_club', title: 'Try {sport} at a club', description: 'A club in {city} is looking for new members to take up {sport}. No experience needed, they say.', category: 'Lifestyle', minAge: 8, weight: 2, mood: 'hopeful', choices: [
    {text: 'Sign up', outcome: 'You were terrible for a month and decent by spring. The team became your people.', effects: {health: 4, happiness: 5, discipline: 2, money: -40}},
    {text: 'Just watch the matches', outcome: 'You became the club’s loudest supporter.', effects: {happiness: 4, stress: -3}},
  ]},
  {id: 'festival_volunteer_gen', title: 'Volunteering at {festival}', description: 'The organisers of {festival} need volunteers, and they’ll feed you.', category: 'Community', minAge: 14, weight: 2, mood: 'hopeful', choices: [
    {text: 'Volunteer', outcome: 'You worked long shifts and saw the whole thing from behind the scenes.', effects: {happiness: 6, karma: 4, stress: 1}},
    {text: 'Help on the last day', outcome: 'You packed up with the crew and got the leftover food.', effects: {happiness: 4, karma: 2}},
  ]},
  {id: 'found_wallet_local', title: 'A wallet on the pavement', description: 'You find a wallet outside a café in {city}. The card inside says it belongs to {local}.', category: 'Community', minAge: 10, weight: 2, mood: 'hopeful', choices: [
    {text: 'Return it', outcome: 'They insisted on buying you lunch. It was a very good lunch.', effects: {karma: 6, happiness: 4, stress: 2}},
    {text: 'Hand it in at the station', outcome: 'You never heard what happened, but you know you did right.', effects: {karma: 4, happiness: 2}},
  ]},
  {id: 'holiday_reunion', title: '{holiday} with everyone', description: 'For once, the whole family has made it home for {holiday}.', category: 'Family', minAge: 5, weight: 2, mood: 'hopeful', choices: [
    {text: 'Organise the meal', outcome: 'It was chaos, it was loud, and it was the best day of the year.', effects: {happiness: 8, stress: 2, karma: 2}},
    {text: 'Take a family photo', outcome: 'Everyone was blinking in one, laughing in the other. Both are on the fridge.', effects: {happiness: 6, stress: -3}},
  ]},
  {id: 'street_food_stall', title: 'A market stall', description: 'A friend wants help selling {food} at the market in {city} for the summer.', category: 'Finances', minAge: 15, weight: 2, mood: 'hopeful', choices: [
    {text: 'Run it with them', outcome: 'Long days and greasy hands, and a tidy profit at the end.', effects: {money: 800, discipline: 3, stress: 3, happiness: 3}},
    {text: 'Help on weekends', outcome: 'A bit of extra money, and you never paid for {food} all summer.', effects: {money: 300, happiness: 3}},
  ]},
  // Hard
  {id: 'festival_lost', title: 'Lost at {festival}', description: 'Your phone died somewhere in the crowds at {festival}, and you’ve lost your friends.', category: 'Lifestyle', minAge: 14, weight: 2, mood: 'hard', choices: [
    {text: 'Wait at the meeting point', outcome: 'Three hours by the information tent. They turned up eventually, very sorry.', effects: {stress: 6, happiness: -3}},
    {text: 'Find your own way home', outcome: 'Two buses and a long walk. You made it home at dawn.', effects: {stress: 7, discipline: 2, health: -2}},
  ]},
  {id: 'food_poisoning', title: 'Something you ate', description: 'You bought {food} from a stall in {city}, and it tasted a little off. By midnight, you knew it.', category: 'Health', minAge: 8, weight: 2, mood: 'hard', choices: [
    {text: 'Ride it out at home', outcome: 'Two terrible days. You won’t eat {food} for a while.', effects: {health: -5, stress: 4, happiness: -3}},
    {text: 'See a doctor', outcome: 'It cost a bit, but the medicine helped quickly.', effects: {health: -2, money: -100, stress: 2}},
  ]},
  {id: 'sport_injury', title: 'Hurt playing {sport}', description: 'A friendly game of {sport} in a park in {city} ended with you on the ground, holding your ankle.', category: 'Health', minAge: 10, weight: 2, mood: 'hard', choices: [
    {text: 'Rest it properly', outcome: 'Six weeks of crutches and boredom. It healed well.', effects: {health: -4, stress: 4, discipline: 2}},
    {text: 'Play on through it', outcome: 'It got worse before it got better. Lesson learned.', effects: {health: -8, stress: 3}},
  ]},
  {id: 'holiday_argument', title: 'An argument over dinner', description: 'Dinner on {holiday} turned sour when an old family argument came back to the table.', category: 'Family', minAge: 10, weight: 2, mood: 'hard', choices: [
    {text: 'Try to make peace', outcome: 'You got everyone to the dessert without anyone leaving. Barely.', effects: {stress: 6, karma: 3, happiness: -2}},
    {text: 'Leave early', outcome: 'You walked home in the cold, feeling bad and relieved at once.', effects: {stress: 4, happiness: -5}},
  ]},
  {id: 'landmark_crowds', title: 'The crowds at {landmark}', description: 'You saved for months to see {landmark}, and so, it seems, did everyone else.', category: 'Travel', minAge: 12, weight: 2, mood: 'hard', choices: [
    {text: 'Queue for hours anyway', outcome: 'Four hours in line for twenty minutes inside. Worth it, probably.', effects: {stress: 6, money: -200, happiness: -1}},
    {text: 'Give up and explore elsewhere', outcome: 'You found a quiet café instead. Not the trip you planned.', effects: {happiness: -3, stress: 3, money: -100}},
  ]},
  {id: 'scam_city', title: 'Cheated in {city}', description: 'A friendly stranger in {city} offered to help you, and then your money was gone.', category: 'Finances', minAge: 16, weight: 2, mood: 'hard', choices: [
    {text: 'Report it to the police', outcome: 'They took notes and shrugged. You never saw the money again.', effects: {money: -300, stress: 6, smarts: 1, karma: 2}},
    {text: 'Learn from it', outcome: 'It stung, but you have never fallen for it since.', effects: {money: -300, stress: 4, smarts: 2}},
  ]},
  {id: 'noisy_neighbour', title: 'The neighbour’s music', description: 'Your new neighbour, {local}, plays loud music until three in the morning, every night.', category: 'Lifestyle', minAge: 16, weight: 2, mood: 'hard', choices: [
    {text: 'Knock and ask nicely', outcome: 'They turned it down for a week, then forgot. You bought earplugs.', effects: {stress: 5, happiness: -2, karma: 1}},
    {text: 'Complain to the landlord', outcome: 'It worked, but the hallway is very frosty now.', effects: {stress: 4, happiness: -3}},
  ]},
  {id: 'team_loses', title: 'The heartbreak final', description: 'The {city} {sport} team lost the final in the last minute. The whole city is in mourning.', category: 'Community', minAge: 6, weight: 2, mood: 'hard', choices: [
    {text: 'Mourn with everyone', outcome: 'The pubs and cafés were full of long faces. You felt it for a week.', effects: {happiness: -5, stress: 1}},
    {text: 'Remind everyone there’s next year', outcome: 'You were not thanked for this.', effects: {happiness: -3, stress: 2, karma: 1, popularity: -1}},
  ]},
  {id: 'festival_rain', title: 'Rain at {festival}', description: 'You finally made it to {festival}, and it has rained every single day.', category: 'Lifestyle', minAge: 14, weight: 2, mood: 'hard', choices: [
    {text: 'Stay and dance in the mud', outcome: 'Your shoes never recovered. Neither, quite, did your cold.', effects: {health: -3, happiness: -1, stress: 3}},
    {text: 'Go home early', outcome: 'You watched the rest from your sofa, dry and grumpy.', effects: {happiness: -4, money: -150}},
  ]},
  {id: 'rent_rise', title: 'The rent goes up', description: 'Your landlord in {city} has raised the rent, again.', category: 'Finances', minAge: 18, weight: 2, requires: ['adult'], mood: 'hard', choices: [
    {text: 'Pay it and cut back', outcome: 'Fewer dinners out, more noodles in. You made it work.', effects: {money: -600, stress: 5, discipline: 2}},
    {text: 'Negotiate', outcome: 'You talked them down by half. It was a tense conversation.', effects: {money: -300, stress: 6, smarts: 1}},
  ]},
]
