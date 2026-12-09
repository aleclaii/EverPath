// South Slavic: Serbia, Croatia, Bosnia and Herzegovina, Slovenia, Montenegro, North Macedonia and
// Bulgaria. Names in -ić stay the same for women; Bulgarian and Macedonian -ov, -ev and -ski take a
// female form (Petrov, Petrova; Stojanovski, Stojanovska).
import type {NamingRegion} from './types.ts'

const feminine = (family: string) =>
  /(ov|ev|in)$/.test(family) ? family + 'a' : family.endsWith('ski') ? family.slice(0, -1) + 'a' : family

export const southSlavic: NamingRegion = {
  id: 'south-slavic',
  label: 'South Slavic',
  place: 'the Balkans',
  order: 'given-first',
  surnames: 'gendered',
  male: ['Luka', 'Marko', 'Nikola', 'Stefan', 'Filip', 'Ivan', 'Petar', 'Aleksandar', 'Milan', 'Dragan', 'Nenad', 'Goran', 'Zoran', 'Dejan', 'Miloš', 'Vuk', 'Lazar', 'Matej', 'Jakov', 'Ante', 'Josip', 'Tomislav', 'Davor', 'Mirza', 'Emir', 'Amar', 'Haris', 'Žiga', 'Jure', 'Bojan', 'Georgi', 'Dimitar', 'Hristo', 'Viktor', 'Boris'],
  female: ['Ana', 'Milica', 'Jovana', 'Sara', 'Teodora', 'Marija', 'Jelena', 'Ivana', 'Katarina', 'Nina', 'Maja', 'Tamara', 'Dragana', 'Snežana', 'Mirjana', 'Lana', 'Petra', 'Ema', 'Lucija', 'Mia', 'Amila', 'Lejla', 'Ajla', 'Selma', 'Nika', 'Zala', 'Špela', 'Desislava', 'Radka', 'Elena', 'Vesna', 'Biljana', 'Gordana', 'Kristina', 'Iskra'],
  family: ['Jovanović', 'Petrović', 'Nikolić', 'Marković', 'Đorđević', 'Stojanović', 'Ilić', 'Pavlović', 'Savić', 'Popović', 'Kovačević', 'Horvat', 'Babić', 'Marić', 'Novak', 'Jurić', 'Knežević', 'Vuković', 'Perić', 'Tomić', 'Hodžić', 'Hadžić', 'Delić', 'Mehmedović', 'Begić', 'Kovač', 'Krajnc', 'Zupančič', 'Potočnik', 'Mlakar', 'Vukčević', 'Radović', 'Ivanov', 'Georgiev', 'Dimitrov', 'Petrov', 'Nikolov', 'Hristov', 'Todorov', 'Stoyanov', 'Angelov', 'Stojanovski', 'Trajkovski', 'Nikolovski', 'Petrovski', 'Dimovski'],
  feminine,
  flavor: {
    festivals: ['the EXIT festival', 'the Guča Trumpet Festival', 'the Sarajevo Film Festival', 'the Rose Festival in Kazanlak', 'the Dubrovnik Summer Festival', 'Kurentovanje'],
    foods: ['ćevapi', 'burek', 'sarma', 'ajvar', 'banitsa', 'shopska salad', 'pljeskavica', 'tavče gravče'],
    sports: ['football', 'basketball', 'water polo', 'handball', 'tennis', 'volleyball'],
    holidays: ['Statehood Day', 'Liberation Day', 'Baba Marta', 'Orthodox Christmas', 'Bajram'],
    landmarks: ['the Old Bridge in Mostar', 'the walls of Dubrovnik', 'Lake Bled', 'the Bay of Kotor', 'Rila Monastery', 'Lake Ohrid'],
    disasters: ['earthquake', 'floods', 'wildfire', 'heatwave'],
  },
}
