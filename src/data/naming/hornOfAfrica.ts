// Horn of Africa: Ethiopia, Eritrea, Somalia and Djibouti. A child's second name is the father's
// given name, for sons and daughters alike: Abebe's children are Selam Abebe and Dawit Abebe.
import type {NamingRegion} from './types.ts'

export const hornOfAfrica: NamingRegion = {
  id: 'horn-of-africa',
  label: 'Horn of Africa',
  place: 'the Horn of Africa',
  order: 'given-first',
  surnames: 'patronymic',
  male: ['Abebe', 'Dawit', 'Tesfaye', 'Bekele', 'Kebede', 'Haile', 'Yohannes', 'Solomon', 'Mulugeta', 'Getachew', 'Tadesse', 'Girma', 'Alemayehu', 'Berhane', 'Mekonnen', 'Yonas', 'Biniam', 'Samuel', 'Elias', 'Fikru', 'Henok', 'Kidus', 'Natnael', 'Robel', 'Mohamed', 'Abdi', 'Ahmed', 'Hassan', 'Omar', 'Yusuf', 'Ali', 'Abdirahman', 'Farah', 'Ismail', 'Hamza'],
  female: ['Selam', 'Hiwot', 'Meron', 'Tigist', 'Bethlehem', 'Mekdes', 'Hana', 'Liya', 'Saba', 'Rahel', 'Tsion', 'Eden', 'Marta', 'Almaz', 'Aster', 'Genet', 'Ruth', 'Kidist', 'Feven', 'Helen', 'Mahlet', 'Yordanos', 'Senait', 'Amina', 'Fadumo', 'Hodan', 'Ayaan', 'Hibo', 'Sahra', 'Ifrah', 'Nasra', 'Ubah', 'Khadija', 'Deeqa', 'Asha'],
  family: [],
  flavor: {
    festivals: ['Meskel', 'Timkat', 'Irreechaa', 'Enkutatash', 'the Hargeisa Book Fair', 'Fichee Chambalaalla'],
    foods: ['injera', 'doro wat', 'shiro', 'kitfo', 'canjeero', 'bariis iskukaris', 'tibs', 'buna coffee'],
    sports: ['distance running', 'football', 'cycling', 'genna', 'basketball', 'athletics'],
    holidays: ['Ethiopian New Year', 'Adwa Victory Day', 'Independence Day', 'Eid al-Fitr', 'Somali Independence Day'],
    landmarks: ['the rock churches of Lalibela', 'the Simien Mountains', 'the castles of Gondar', 'the Danakil Depression', 'Laas Geel', 'the obelisks of Aksum'],
    disasters: ['drought', 'floods', 'heatwave', 'earthquake'],
  },
  patronym: father => father,
}
