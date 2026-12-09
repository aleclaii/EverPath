// Southeast Asian: Thailand, the Philippines, Malaysia, Cambodia, Laos and Brunei. Children inherit
// the father's family name. Indonesia and Myanmar use the derived region southeastAsianMononym:
// the same names, but one name and no family name.
import type {NamingRegion} from './types.ts'

export const southeastAsian: NamingRegion = {
  id: 'southeast-asian',
  label: 'Southeast Asian',
  place: 'Southeast Asia',
  order: 'given-first',
  surnames: 'inherited',
  male: ['Somchai', 'Anan', 'Niran', 'Kittisak', 'Thanawat', 'Arthit', 'Jose', 'Juan', 'Mark', 'Paolo', 'Miguel', 'Carlo', 'Ahmad', 'Hafiz', 'Faiz', 'Amirul', 'Hakim', 'Sokha', 'Dara', 'Vannak', 'Bounmy', 'Khamphet', 'Budi', 'Agus', 'Eko', 'Rizky', 'Bayu', 'Dewa', 'Joko', 'Aung', 'Kyaw', 'Thant', 'Zaw', 'Htet', 'Naing'],
  female: ['Siriporn', 'Malee', 'Ploy', 'Nicha', 'Kanya', 'Ratana', 'Maria', 'Andrea', 'Angelica', 'Kristine', 'Jasmine', 'Princess', 'Nurul', 'Siti', 'Aisyah', 'Farah', 'Aina', 'Sreymom', 'Chanthy', 'Bopha', 'Keo', 'Manivanh', 'Dewi', 'Sri', 'Putri', 'Ayu', 'Intan', 'Lestari', 'Wulan', 'Suu', 'Thida', 'Hnin', 'Khin', 'Ei', 'Nilar'],
  family: ['Saelim', 'Srisuk', 'Wongsakul', 'Chaiyaporn', 'Rattanakorn', 'Thongchai', 'Boonmee', 'Kaewkao', 'Santos', 'Reyes', 'Cruz', 'Bautista', 'Garcia', 'Mendoza', 'Ramos', 'Aquino', 'Villanueva', 'Castillo', 'Dela-Cruz', 'Flores', 'Tolentino', 'Abdullah', 'Ismail', 'Rahman', 'Hassan', 'Othman', 'Yusof', 'Hamid', 'Ibrahim', 'Sok', 'Chan', 'Kim', 'Heng', 'Phan', 'Phommachanh', 'Sisavath', 'Vongsa', 'Keomany', 'Bolkiah', 'Tan', 'Lim', 'Ong'],
  flavor: {
    festivals: ['Songkran', 'Loy Krathong', 'Sinulog', 'Pahiyas', 'Hari Raya', 'Bon Om Touk', 'the Bali Arts Festival', 'Thingyan'],
    foods: ['pad thai', 'nasi lemak', 'adobo', 'rendang', 'satay', 'amok', 'laap', 'mohinga'],
    sports: ['Muay Thai', 'basketball', 'badminton', 'sepak takraw', 'football', 'boxing'],
    holidays: ['Independence Day', 'Hari Raya Puasa', 'Chinese New Year', 'Vesak', 'Khmer New Year'],
    landmarks: ['Angkor Wat', 'the Grand Palace in Bangkok', 'the Petronas Towers', 'Borobudur', 'the Banaue Rice Terraces', 'the Shwedagon Pagoda'],
    disasters: ['storm', 'floods', 'earthquake', 'heatwave', 'drought'],
  },
}

export const southeastAsianMononym: NamingRegion = {
  ...southeastAsian,
  id: 'southeast-asian-mononym',
  label: 'Southeast Asian (single name)',
  place: 'Indonesia and Myanmar',
  parent: 'southeast-asian',
  surnames: 'given-only',
  family: [],
  flavor: undefined,
}
