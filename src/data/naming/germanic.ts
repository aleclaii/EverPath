// Germanic: Germany, Austria, Switzerland, the Netherlands, Liechtenstein and Suriname (Dutch names).
// Children inherit the father's family name.
import type {NamingRegion} from './types.ts'

export const germanic: NamingRegion = {
  id: 'germanic',
  label: 'Germanic',
  place: 'Central Europe',
  order: 'given-first',
  surnames: 'inherited',
  male: ['Lukas', 'Leon', 'Finn', 'Jonas', 'Elias', 'Paul', 'Felix', 'Maximilian', 'Noah', 'Ben', 'Luca', 'Tim', 'Jan', 'Niklas', 'Moritz', 'Florian', 'Tobias', 'Stefan', 'Markus', 'Andreas', 'Michael', 'Thomas', 'Matthias', 'Sebastian', 'Daniel', 'Johannes', 'Fabian', 'Daan', 'Sem', 'Bram', 'Thijs', 'Ruben', 'Lars', 'Jannik', 'Henrik'],
  female: ['Mia', 'Emma', 'Hannah', 'Sophia', 'Lena', 'Lea', 'Anna', 'Marie', 'Leonie', 'Lina', 'Laura', 'Julia', 'Sarah', 'Lisa', 'Katharina', 'Johanna', 'Clara', 'Charlotte', 'Greta', 'Frieda', 'Ida', 'Sabine', 'Petra', 'Andrea', 'Claudia', 'Susanne', 'Stefanie', 'Anke', 'Fenna', 'Sanne', 'Lotte', 'Fleur', 'Maud', 'Jasmijn', 'Selina'],
  family: ['Müller', 'Schmidt', 'Schneider', 'Fischer', 'Weber', 'Meyer', 'Wagner', 'Becker', 'Schulz', 'Hoffmann', 'Schäfer', 'Koch', 'Bauer', 'Richter', 'Klein', 'Wolf', 'Schröder', 'Neumann', 'Schwarz', 'Zimmermann', 'Braun', 'Krüger', 'Hofmann', 'Hartmann', 'Lange', 'Schmitt', 'Werner', 'Krause', 'Meier', 'Lehmann', 'Huber', 'Gruber', 'Steiner', 'Moser', 'Keller', 'Brunner', 'Bakker', 'Visser', 'Smit', 'Mulder', 'Bos', 'Vos', 'Peters', 'Hendriks', 'Dekker', 'Jansen', 'Kramer', 'Vogel'],
  flavor: {
    festivals: ['Oktoberfest', 'King’s Day', 'the Cologne Carnival', 'the Salzburg Festival', 'Fasnacht in Basel', 'the Christmas markets'],
    foods: ['bratwurst', 'pretzels', 'schnitzel', 'stroopwafels', 'fondue', 'apple strudel', 'sauerkraut', 'bitterballen'],
    sports: ['football', 'skiing', 'handball', 'speed skating', 'cycling', 'ice hockey'],
    holidays: ['German Unity Day', 'Swiss National Day', 'Austrian National Day', 'King’s Day', 'Liberation Day'],
    landmarks: ['the Brandenburg Gate', 'Neuschwanstein Castle', 'the Matterhorn', 'the Rijksmuseum', 'Schönbrunn Palace', 'the Kinderdijk windmills'],
    disasters: ['floods', 'storm', 'blizzard', 'heatwave'],
  },
}
