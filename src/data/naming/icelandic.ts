// Icelandic: Iceland. Children take the father's given name: Jón's son is Jónsson, his daughter
// Jónsdóttir, and a nonbinary child Jónsbur.
import type {NamingRegion} from './types.ts'

/** Names whose patronym form doesn't follow the rules below: [before -son, before -dóttir]. */
const irregular: Record<string, [string, string]> = {
  Sigurður: ['Sigurðs', 'Sigurðar'],
  Þórður: ['Þórðar', 'Þórðar'],
  Hörður: ['Harðar', 'Harðar'],
  Pétur: ['Péturs', 'Péturs'],
  Baldur: ['Baldurs', 'Baldurs'],
  Egill: ['Egils', 'Egils'],
}

/** The father's name as it goes before -son or -dóttir: Ólafur → Ólafs, Jón → Jóns, Magnús → Magnús, Árni → Árna. */
const genitive = (father: string, daughter: boolean) => {
  if (irregular[father]) return irregular[father][daughter ? 1 : 0]
  if (father.endsWith('i')) return father.slice(0, -1) + 'a'
  const stem = father.endsWith('ur') ? father.slice(0, -2) : father
  return stem.endsWith('s') ? stem : stem + 's'
}

export const icelandic: NamingRegion = {
  id: 'icelandic',
  label: 'Icelandic',
  place: 'Iceland',
  order: 'given-first',
  surnames: 'patronymic',
  male: ['Jón', 'Sigurður', 'Guðmundur', 'Gunnar', 'Ólafur', 'Einar', 'Kristján', 'Magnús', 'Stefán', 'Jóhann', 'Björn', 'Árni', 'Bjarni', 'Helgi', 'Halldór', 'Ragnar', 'Pétur', 'Þórður', 'Egill', 'Aron', 'Arnar', 'Daníel', 'Elías', 'Hörður', 'Kári', 'Viktor', 'Snorri', 'Gísli', 'Haukur', 'Ari', 'Baldur', 'Atli', 'Óskar', 'Davíð', 'Hrafn'],
  female: ['Guðrún', 'Anna', 'Sigríður', 'Kristín', 'Margrét', 'Helga', 'Sigrún', 'Ingibjörg', 'María', 'Jóhanna', 'Katrín', 'Elín', 'Hildur', 'Ásta', 'Lilja', 'Ragnheiður', 'Steinunn', 'Bryndís', 'Eva', 'Sara', 'Embla', 'Freyja', 'Sóley', 'Hekla', 'Birna', 'Ragna', 'Þóra', 'Sólveig', 'Auður', 'Edda', 'Brynja', 'Harpa', 'Íris', 'Unnur', 'Vigdís'],
  family: [],
  flavor: {
    festivals: ['Þorrablót', 'the Westman Islands festival', 'Iceland Airwaves', 'Menningarnótt', 'the Reykjavík Pride parade', 'Sjómannadagurinn'],
    foods: ['plokkfiskur', 'skyr', 'lamb soup', 'hangikjöt', 'rúgbrauð', 'pylsur'],
    sports: ['handball', 'football', 'swimming', 'glíma', 'strongman contests', 'golf'],
    holidays: ['National Day', 'the First Day of Summer', 'Bolludagur', 'Sprengidagur', 'Christmas Eve'],
    landmarks: ['the Blue Lagoon', 'Gullfoss', 'Hallgrímskirkja', 'Þingvellir', 'the Jökulsárlón lagoon', 'Strokkur geyser'],
    disasters: ['blizzard', 'storm', 'earthquake', 'floods'],
  },
  patronym: (father, gender) => genitive(father, gender === 'Female') + (gender === 'Female' ? 'dóttir' : gender === 'Male' ? 'son' : 'bur'),
}
