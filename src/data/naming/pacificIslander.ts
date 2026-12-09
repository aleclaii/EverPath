// Pacific Islander: Fiji, Papua New Guinea, Samoa, Tonga, Vanuatu, the Solomon Islands, Kiribati,
// Micronesia, the Marshall Islands, Nauru, Palau and Tuvalu. Children inherit the father's family name.
import type {NamingRegion} from './types.ts'

export const pacificIslander: NamingRegion = {
  id: 'pacific-islander',
  label: 'Pacific Islander',
  place: 'the Pacific Islands',
  order: 'given-first',
  surnames: 'inherited',
  male: ['Sione', 'Tevita', 'Viliami', 'Semisi', 'Sefo', 'Tavita', 'Ioane', 'Losa', 'Malakai', 'Isikeli', 'Josefa', 'Ratu', 'Waisale', 'Peni', 'Mosese', 'Tomasi', 'Siaosi', 'Kalani', 'Manu', 'Fetu', 'Tui', 'Lemeki', 'Aisea', 'Taniela', 'Kaveinga', 'Junior', 'Kevin', 'John', 'Peter', 'Michael', 'Tarau', 'Teiti', 'Baraniko', 'Kabua', 'Tetaua'],
  female: ['Mele', 'Losana', 'Salote', 'Ana', 'Litia', 'Seini', 'Ofa', 'Lupe', 'Malia', 'Sina', 'Talia', 'Moana', 'Leota', 'Fiafia', 'Ema', 'Adi', 'Mere', 'Asenaca', 'Unaisi', 'Vika', 'Kalesi', 'Siteri', 'Elenoa', 'Mary', 'Grace', 'Rose', 'Esther', 'Ruth', 'Tiare', 'Teuila', 'Fetu', 'Nalani', 'Kiele', 'Tebwa', 'Rerei'],
  family: ['Taufa', 'Tupou', 'Fifita', 'Havili', 'Vainikolo', 'Kioa', 'Moala', 'Latu', 'Folau', 'Mahe', 'Tuilagi', 'Faleolo', 'Leavasa', 'Fuimaono', 'Aiono', 'Sapolu', 'Tuimavave', 'Vaai', 'Naidu', 'Naivalu', 'Seru', 'Tuivaga', 'Waqa', 'Nadolo', 'Koroi', 'Vunibaka', 'Kila', 'Tau', 'Kapi', 'Kuman', 'Tavake', 'Kalo', 'Tari', 'Tabe', 'Kauona', 'Tekeraoi', 'Teinaki', 'Kaiea', 'Ngirmang', 'Lomae', 'Jibas', 'Taafaki', 'Talake'],
  flavor: {
    festivals: ['the Teuila Festival', 'the Heilala Festival', 'the Hibiscus Festival', 'the Goroka Show', 'the Pacific Festival of Arts', 'the Mount Hagen Show'],
    foods: ['kokoda', 'lu pulu', 'palusami', 'taro', 'cassava cake', 'lovo', 'mumu', 'ota ika'],
    sports: ['rugby', 'rugby sevens', 'outrigger canoeing', 'cricket', 'netball', 'football'],
    holidays: ['Independence Day', 'Constitution Day', 'Fiji Day', 'White Sunday', 'Christmas'],
    landmarks: ['the Rock Islands of Palau', 'the To Sua Ocean Trench', 'the Kokoda Track', 'Mount Yasur', 'the Mamanuca Islands', 'Nan Madol'],
    disasters: ['storm', 'floods', 'earthquake', 'drought'],
  },
}
