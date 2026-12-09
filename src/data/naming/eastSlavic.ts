// East Slavic: Russia, Ukraine and Belarus. Family names take a female form: Ivanov, Ivanova.
import type {NamingRegion} from './types.ts'

export const eastSlavic: NamingRegion = {
  id: 'east-slavic',
  label: 'East Slavic',
  place: 'Eastern Europe',
  order: 'given-first',
  surnames: 'gendered',
  male: ['Ivan', 'Dmitri', 'Alexei', 'Sergei', 'Andrei', 'Mikhail', 'Nikolai', 'Pavel', 'Vladimir', 'Yuri', 'Oleg', 'Igor', 'Maxim', 'Artem', 'Kirill', 'Roman', 'Denis', 'Anton', 'Viktor', 'Bogdan', 'Taras', 'Yaroslav', 'Matvei', 'Timofei', 'Egor', 'Ilya', 'Konstantin', 'Leonid', 'Stepan', 'Fyodor', 'Gleb', 'Arseni', 'Vadim', 'Ruslan', 'Mykola'],
  female: ['Anna', 'Maria', 'Elena', 'Olga', 'Natalia', 'Tatiana', 'Irina', 'Svetlana', 'Ekaterina', 'Anastasia', 'Daria', 'Sofia', 'Polina', 'Alina', 'Victoria', 'Ksenia', 'Yulia', 'Valentina', 'Oksana', 'Larisa', 'Vera', 'Nadezhda', 'Lyudmila', 'Galina', 'Kira', 'Milana', 'Varvara', 'Zlata', 'Yana', 'Veronika', 'Alisa', 'Marina', 'Lesya', 'Halyna', 'Arina'],
  family: ['Ivanov', 'Smirnov', 'Kuznetsov', 'Popov', 'Vasiliev', 'Petrov', 'Sokolov', 'Mikhailov', 'Novikov', 'Fedorov', 'Morozov', 'Volkov', 'Alekseev', 'Lebedev', 'Semenov', 'Egorov', 'Pavlov', 'Kozlov', 'Stepanov', 'Nikolaev', 'Orlov', 'Andreev', 'Makarov', 'Nikitin', 'Zakharov', 'Zaitsev', 'Solovyov', 'Borisov', 'Yakovlev', 'Grigoriev', 'Romanov', 'Vorobyov', 'Sergeev', 'Frolov', 'Belov', 'Gusev', 'Titov', 'Kovalev', 'Belinsky', 'Kovalsky', 'Shevchenko', 'Bondarenko', 'Tkachenko', 'Kravchenko', 'Savchenko', 'Melnyk', 'Kovalchuk'],
  flavor: {
    festivals: ['Maslenitsa', 'Ivana Kupala', 'the Scarlet Sails festival', 'the Kyiv Book Arsenal', 'Vyshyvanka Day', 'the Slavianski Bazaar in Vitebsk'],
    foods: ['borscht', 'pelmeni', 'varenyky', 'blini', 'draniki', 'olivier salad', 'syrniki', 'shashlik'],
    sports: ['ice hockey', 'football', 'figure skating', 'chess', 'gymnastics', 'boxing'],
    holidays: ['New Year’s Eve', 'Orthodox Christmas', 'Independence Day', 'Victory Day', 'Women’s Day'],
    landmarks: ['Red Square', 'the Hermitage', 'Saint Sophia’s Cathedral in Kyiv', 'Lake Baikal', 'the Mir Castle', 'Lviv Old Town'],
    disasters: ['blizzard', 'floods', 'wildfire', 'heatwave'],
  },
  feminine: family => /(ov|ev|in)$/.test(family) ? family + 'a' : /skiy$/.test(family) ? family.slice(0, -4) + 'skaya' : /sky$/.test(family) ? family.slice(0, -3) + 'skaya' : family,
  masculine: family => /skaya$/.test(family) ? family.slice(0, -5) + 'sky' : /(ova|eva|ina)$/.test(family) ? family.slice(0, -1) : family,
}
