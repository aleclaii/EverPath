// West Slavic and Baltic: Poland, Czechia, Slovakia, Lithuania and Latvia. Family names take a
// female form: Kowalski, Kowalska; Novák, Nováková; Kazlauskas, Kazlauskaitė; Ozols, Ozola.
import type {NamingRegion} from './types.ts'

const czechSlovak = new Set(['Novák', 'Svoboda', 'Novotný', 'Dvořák', 'Černý', 'Procházka', 'Kučera', 'Veselý', 'Horák', 'Němec', 'Marek', 'Pokorný', 'Hájek', 'Král', 'Jelínek', 'Růžička', 'Beneš', 'Fiala', 'Sedláček', 'Horváth', 'Kováč', 'Varga', 'Tóth', 'Baláž'])
const latvian = new Set(['Bērziņš', 'Kalniņš', 'Ozols', 'Liepiņš', 'Krūmiņš', 'Balodis', 'Kļaviņš'])

function feminine(family: string) {
  if (family.endsWith('ski')) return family.slice(0, -1) + 'a'
  if (family.endsWith('cki')) return family.slice(0, -1) + 'a'
  if (czechSlovak.has(family)) {
    if (family.endsWith('ý')) return family.slice(0, -1) + 'á'
    if (family.endsWith('a')) return family.slice(0, -1) + 'ová'
    return family + 'ová'
  }
  if (latvian.has(family)) return family.endsWith('is') ? family.slice(0, -2) + 'e' : family.slice(0, -1) + 'a'
  if (family.endsWith('as')) return family.slice(0, -2) + 'aitė'
  if (family.endsWith('is')) return family.slice(0, -2) + 'ytė'
  if (family.endsWith('us')) return family.slice(0, -2) + 'utė'
  return family
}

export const westSlavicBaltic: NamingRegion = {
  id: 'west-slavic-baltic',
  label: 'West Slavic and Baltic',
  place: 'the Baltic and Central Europe',
  order: 'given-first',
  surnames: 'gendered',
  male: ['Jakub', 'Jan', 'Antoni', 'Szymon', 'Filip', 'Kacper', 'Mateusz', 'Michał', 'Piotr', 'Tomasz', 'Paweł', 'Krzysztof', 'Łukasz', 'Marcin', 'Wojciech', 'Adam', 'Bartosz', 'Dawid', 'Kamil', 'Ondřej', 'Vojtěch', 'Lukáš', 'Matěj', 'Tomáš', 'Martin', 'Peter', 'Marek', 'Juraj', 'Lukas', 'Mantas', 'Tadas', 'Jonas', 'Dovydas', 'Artūrs', 'Jānis', 'Kārlis'],
  female: ['Zuzanna', 'Julia', 'Maja', 'Zofia', 'Hanna', 'Lena', 'Alicja', 'Maria', 'Amelia', 'Oliwia', 'Natalia', 'Aleksandra', 'Agnieszka', 'Katarzyna', 'Magdalena', 'Małgorzata', 'Joanna', 'Tereza', 'Eliška', 'Anna', 'Adéla', 'Klára', 'Barbora', 'Kateřina', 'Veronika', 'Lucia', 'Simona', 'Zuzana', 'Emilija', 'Gabija', 'Austėja', 'Ugnė', 'Rūta', 'Anete', 'Elīza', 'Līga'],
  family: ['Kowalski', 'Nowak', 'Wiśniewski', 'Wójcik', 'Kowalczyk', 'Kamiński', 'Lewandowski', 'Zieliński', 'Szymański', 'Woźniak', 'Dąbrowski', 'Kozłowski', 'Jankowski', 'Mazur', 'Kwiatkowski', 'Krawczyk', 'Piotrowski', 'Grabowski', 'Nowakowski', 'Pawłowski', 'Michalski', 'Nowicki', 'Adamczyk', 'Dudek', 'Zając', 'Wieczorek', 'Jabłoński', 'Król', 'Majewski', 'Olszewski', 'Jaworski', 'Wróbel', 'Malinowski', 'Pawlak', 'Witkowski', 'Walczak', 'Stępień', 'Górski', 'Rutkowski', 'Sikora', ...czechSlovak, ...latvian, 'Kazlauskas', 'Jankauskas', 'Petrauskas', 'Stankevičius', 'Vasiliauskas', 'Žukauskas', 'Butkus', 'Paulauskas', 'Urbonas', 'Kavaliauskas', 'Petraitis', 'Balčiūnas'],
  feminine,
  flavor: {
    festivals: ['Wianki', 'the Prague Spring festival', 'Užgavėnės', 'Jāņi', 'the Kraków Christmas cribs', 'Juwenalia'],
    foods: ['pierogi', 'bigos', 'svíčková', 'bryndzové halušky', 'cepelinai', 'trdelník', 'grey peas with bacon', 'żurek'],
    sports: ['football', 'ice hockey', 'basketball', 'volleyball', 'ski jumping', 'speedway'],
    holidays: ['Independence Day', 'Constitution Day', 'Statehood Day', 'Midsummer', 'All Saints’ Day'],
    landmarks: ['Wawel Castle', 'Charles Bridge', 'the Hill of Crosses', 'the High Tatras', 'Riga Old Town', 'Malbork Castle'],
    disasters: ['floods', 'blizzard', 'storm', 'heatwave'],
  },
}
