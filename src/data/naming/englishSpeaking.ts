// English-speaking: the United States, the United Kingdom, Ireland, Canada, Australia, New Zealand,
// and the English-speaking Caribbean and Africa where English names dominate.
import type {NamingRegion} from './types.ts'

export const englishSpeaking: NamingRegion = {
  id: 'english-speaking',
  label: 'English-speaking',
  place: 'the English-speaking world',
  order: 'given-first',
  surnames: 'inherited',
  male: ['James', 'Oliver', 'William', 'Jack', 'Henry', 'Thomas', 'George', 'Noah', 'Liam', 'Ethan', 'Samuel', 'Daniel', 'Benjamin', 'Lucas', 'Mason', 'Logan', 'Owen', 'Connor', 'Ryan', 'Nathan', 'Caleb', 'Isaac', 'Leo', 'Charlie', 'Harry', 'Michael', 'David', 'Joseph', 'Andrew', 'Matthew', 'Aiden', 'Callum', 'Declan', 'Elijah', 'Wyatt'],
  female: ['Olivia', 'Emma', 'Charlotte', 'Amelia', 'Ava', 'Sophia', 'Isla', 'Grace', 'Ruby', 'Chloe', 'Emily', 'Lily', 'Hannah', 'Abigail', 'Ella', 'Mia', 'Harper', 'Zoe', 'Evie', 'Poppy', 'Sienna', 'Madison', 'Hazel', 'Freya', 'Matilda', 'Erin', 'Niamh', 'Sarah', 'Jessica', 'Megan', 'Lucy', 'Aoife', 'Brooke', 'Paige', 'Willow'],
  family: ['Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Miller', 'Davis', 'Wilson', 'Taylor', 'Anderson', 'Thomas', 'Moore', 'Martin', 'Thompson', 'White', 'Harris', 'Clark', 'Lewis', 'Walker', 'Hall', 'Allen', 'Young', 'King', 'Wright', 'Scott', 'Green', 'Baker', 'Adams', 'Nelson', 'Hill', 'Campbell', 'Mitchell', 'Roberts', 'Carter', 'Phillips', 'Evans', 'Turner', 'Parker', 'Collins', 'Edwards', 'Stewart', 'Murphy', 'Kelly', 'Walsh', 'Byrne', 'Brooks', 'Bennett', 'Hughes', 'Foster', 'Bell'],
  flavor: {
    festivals: ['Thanksgiving parades', 'the Edinburgh Fringe', 'Glastonbury', 'Mardi Gras in New Orleans', 'the Calgary Stampede', 'Crop Over in Barbados'],
    foods: ['fish and chips', 'apple pie', 'meat pies', 'barbecue ribs', 'pancakes with maple syrup', 'jerk chicken', 'pavlova', 'a Sunday roast'],
    sports: ['football', 'basketball', 'cricket', 'rugby', 'baseball', 'ice hockey'],
    holidays: ['Thanksgiving', 'Boxing Day', 'Canada Day', 'Australia Day', 'Saint Patrick’s Day'],
    landmarks: ['the Statue of Liberty', 'Big Ben', 'the Sydney Opera House', 'Niagara Falls', 'the Grand Canyon', 'the Cliffs of Moher'],
    disasters: ['storm', 'wildfire', 'floods', 'blizzard', 'heatwave', 'earthquake'],
  },
}
