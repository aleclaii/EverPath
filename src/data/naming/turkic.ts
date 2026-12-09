// Turkic: Turkey, Azerbaijan, Kazakhstan, Uzbekistan, Turkmenistan and Kyrgyzstan. Turkish names stay
// the same for women; Central Asian and Azerbaijani names in -ov and -ev take a female form
// (Aliyev, Aliyeva).
import type {NamingRegion} from './types.ts'

const feminine = (family: string) => /(ov|ev|in)$/.test(family) ? family + 'a' : family

export const turkic: NamingRegion = {
  id: 'turkic',
  label: 'Turkic',
  place: 'Turkey and Central Asia',
  order: 'given-first',
  surnames: 'gendered',
  male: ['Mehmet', 'Mustafa', 'Ahmet', 'Ali', 'Hüseyin', 'Emre', 'Burak', 'Murat', 'Kerem', 'Yusuf', 'Eymen', 'Ömer', 'Arda', 'Can', 'Deniz', 'Kaan', 'Oğuz', 'Serkan', 'Tolga', 'Barış', 'Elvin', 'Rauf', 'Nurlan', 'Yerlan', 'Askar', 'Daniyar', 'Timur', 'Bekzod', 'Jasur', 'Rustam', 'Sardor', 'Azamat', 'Bakyt', 'Serdar', 'Merdan'],
  female: ['Zeynep', 'Elif', 'Ayşe', 'Fatma', 'Emine', 'Defne', 'Ecrin', 'Asel', 'Ayla', 'Selin', 'Merve', 'Esra', 'Büşra', 'Damla', 'Gizem', 'İrem', 'Nazlı', 'Sevgi', 'Leyla', 'Aysel', 'Günay', 'Aigerim', 'Aruzhan', 'Dana', 'Madina', 'Kamila', 'Dilnoza', 'Gulnara', 'Nigora', 'Shahzoda', 'Aizada', 'Cholpon', 'Jamila', 'Maral', 'Ogulgerek'],
  family: ['Yılmaz', 'Kaya', 'Demir', 'Şahin', 'Çelik', 'Yıldız', 'Yıldırım', 'Öztürk', 'Aydın', 'Özdemir', 'Arslan', 'Doğan', 'Kılıç', 'Aslan', 'Çetin', 'Kara', 'Koç', 'Kurt', 'Özkan', 'Şimşek', 'Polat', 'Erdem', 'Aksoy', 'Güneş', 'Aliyev', 'Mammadov', 'Hasanov', 'Huseynov', 'Guliyev', 'Ismayilov', 'Nurlanov', 'Akhmetov', 'Seitkali', 'Zhaksybekov', 'Abdullayev', 'Karimov', 'Rakhimov', 'Yusupov', 'Tursunov', 'Usmonov', 'Berdiyev', 'Annayev', 'Toktogulov', 'Asanov', 'Sydykov', 'Bekov'],
  feminine,
  flavor: {
    festivals: ['Nowruz', 'the Istanbul Tulip Festival', 'the Kırkpınar oil wrestling festival', 'the Sharq Taronalari music festival', 'the Golden Apricot of Central Asia', 'the World Nomad Games'],
    foods: ['kebab', 'baklava', 'plov', 'beshbarmak', 'manti', 'lahmacun', 'samsa', 'dolma'],
    sports: ['football', 'wrestling', 'kokpar', 'volleyball', 'basketball', 'weightlifting'],
    holidays: ['Republic Day', 'Nowruz', 'Independence Day', 'Kurban Bayramı', 'Victory Day'],
    landmarks: ['the Hagia Sophia', 'Cappadocia', 'the Registan', 'the Flame Towers', 'the Baiterek tower', 'Lake Issyk-Kul'],
    disasters: ['earthquake', 'floods', 'drought', 'heatwave', 'blizzard'],
  },
}
