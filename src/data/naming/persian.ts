// Persian: Iran, Afghanistan and Tajikistan. Iranian and Afghan names stay the same for women;
// Tajik names in -ov and -ev take a female form (Rahimov, Rahimova).
import type {NamingRegion} from './types.ts'

const feminine = (family: string) => /(ov|ev)$/.test(family) ? family + 'a' : family

export const persian: NamingRegion = {
  id: 'persian',
  label: 'Persian',
  place: 'the Persian-speaking world',
  order: 'given-first',
  surnames: 'gendered',
  male: ['Ali', 'Reza', 'Mohammad', 'Hossein', 'Mehdi', 'Amir', 'Hamid', 'Saeed', 'Behnam', 'Dariush', 'Kourosh', 'Arash', 'Babak', 'Farhad', 'Kian', 'Navid', 'Omid', 'Parsa', 'Payam', 'Ramin', 'Shahram', 'Siavash', 'Sina', 'Vahid', 'Ahmad', 'Jawad', 'Mustafa', 'Wahid', 'Zubair', 'Farid', 'Firdavs', 'Rustam', 'Sohrab', 'Behrouz', 'Kamran'],
  female: ['Fatemeh', 'Zahra', 'Maryam', 'Shirin', 'Parisa', 'Nasrin', 'Leila', 'Mina', 'Sara', 'Niloufar', 'Roya', 'Azadeh', 'Golnaz', 'Mahsa', 'Shabnam', 'Yasaman', 'Ziba', 'Bahar', 'Laleh', 'Mitra', 'Neda', 'Pegah', 'Setareh', 'Taraneh', 'Hasti', 'Kimia', 'Sahar', 'Farzaneh', 'Zarina', 'Malalai', 'Nargis', 'Shabana', 'Mehrangiz', 'Anahita', 'Donya'],
  family: ['Hosseini', 'Mohammadi', 'Rezaei', 'Ahmadi', 'Moradi', 'Karimi', 'Rahimi', 'Jafari', 'Hashemi', 'Mousavi', 'Ghorbani', 'Sadeghi', 'Heidari', 'Azizi', 'Kazemi', 'Abbasi', 'Rostami', 'Taheri', 'Amini', 'Ebrahimi', 'Ansari', 'Farahani', 'Shirazi', 'Tehrani', 'Esfahani', 'Najafi', 'Alavi', 'Bahrami', 'Daneshvar', 'Zand', 'Popal', 'Durrani', 'Sultani', 'Wardak', 'Stanikzai', 'Rahmonov', 'Rahimov', 'Nazarov', 'Saidov', 'Sharipov', 'Safarov', 'Odinaev', 'Kholov'],
  feminine,
  flavor: {
    festivals: ['Nowruz', 'Yalda Night', 'Chaharshanbe Suri', 'Sizdah Bedar', 'the Fajr Film Festival', 'Mehregan'],
    foods: ['tahdig', 'ghormeh sabzi', 'kabuli palaw', 'fesenjan', 'ash reshteh', 'bolani', 'qurutob', 'sholeh zard'],
    sports: ['wrestling', 'football', 'buzkashi', 'volleyball', 'futsal', 'cricket'],
    holidays: ['Nowruz', 'Eid al-Fitr', 'Independence Day', 'Ashura', 'Yalda'],
    landmarks: ['Naqsh-e Jahan Square', 'Persepolis', 'the Band-e Amir lakes', 'the Azadi Tower', 'the Pamir Highway', 'the Blue Mosque of Mazar-i-Sharif'],
    disasters: ['earthquake', 'drought', 'floods', 'heatwave'],
  },
}
