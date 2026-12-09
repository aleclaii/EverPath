// Mongolian: Mongolia. The father's given name comes first, then the person's own: Batbayar's son
// Bold is Batbayar Bold. Nothing passes on to grandchildren.
import type {NamingRegion} from './types.ts'

export const mongolian: NamingRegion = {
  id: 'mongolian',
  label: 'Mongolian',
  place: 'Mongolia',
  order: 'family-first',
  surnames: 'patronymic',
  male: ['Bat', 'Bold', 'Batbayar', 'Ganbaatar', 'Erdene', 'Tömör', 'Nyam', 'Sükhbaatar', 'Bayar', 'Dorj', 'Ganzorig', 'Batzorig', 'Enkhbayar', 'Khuder', 'Munkh', 'Naran', 'Otgon', 'Purev', 'Tsogt', 'Altangerel', 'Baatar', 'Chinbat', 'Davaa', 'Erdenebat', 'Gantulga', 'Jargal', 'Khangai', 'Lkhagva', 'Nergui', 'Ochir', 'Sukh', 'Temuulen', 'Tuvshin', 'Ulzii', 'Zolboo'],
  female: ['Altantsetseg', 'Anar', 'Ariunaa', 'Bolormaa', 'Chimeg', 'Enkhjargal', 'Gerel', 'Khulan', 'Mönkhtsetseg', 'Narantuya', 'Nomin', 'Oyun', 'Saran', 'Solongo', 'Tsetseg', 'Tuya', 'Uranchimeg', 'Yanjmaa', 'Zaya', 'Altan', 'Bayarmaa', 'Delger', 'Enkhtuya', 'Gerelmaa', 'Khongorzul', 'Michid', 'Nandin', 'Odval', 'Sarnai', 'Tsolmon', 'Ulaan', 'Unur', 'Undral', 'Dulmaa', 'Maral'],
  family: [],
  patronym: father => father,
  flavor: {
    festivals: ['Naadam', 'Tsagaan Sar', 'the Golden Eagle Festival', 'the Ice Festival at Lake Khövsgöl', 'the Thousand Camel Festival', 'the Playtime music festival'],
    foods: ['buuz', 'khuushuur', 'tsuivan', 'boodog', 'airag', 'süütei tsai', 'bansh', 'khorkhog'],
    sports: ['Mongolian wrestling', 'horse racing', 'archery', 'knucklebone shooting', 'judo', 'basketball'],
    holidays: ['Naadam', 'Tsagaan Sar', 'Independence Day', 'Chinggis Khaan’s Birthday', 'Constitution Day'],
    landmarks: ['the Gobi Desert', 'Lake Khövsgöl', 'the Genghis Khan Equestrian Statue', 'Erdene Zuu Monastery', 'the Flaming Cliffs', 'Gandan Monastery'],
    disasters: ['blizzard', 'drought', 'storm', 'heatwave'],
  },
}
