// Arabic: Egypt, Morocco, Algeria, Tunisia, Libya, Sudan, Mauritania, Comoros, Iraq, Jordan, Lebanon,
// Palestine, Syria, Saudi Arabia, the United Arab Emirates, Bahrain, Kuwait, Oman, Qatar and Yemen.
// Children inherit the father's family name.
import type {NamingRegion} from './types.ts'

export const arabic: NamingRegion = {
  id: 'arabic',
  label: 'Arabic',
  place: 'the Arab world',
  order: 'given-first',
  surnames: 'inherited',
  male: ['Mohammed', 'Ahmed', 'Ali', 'Omar', 'Youssef', 'Khaled', 'Hassan', 'Hussein', 'Ibrahim', 'Mahmoud', 'Mustafa', 'Abdullah', 'Karim', 'Tariq', 'Faisal', 'Saeed', 'Nasser', 'Hamza', 'Bilal', 'Adel', 'Rami', 'Samir', 'Walid', 'Ziad', 'Fadi', 'Yazan', 'Majid', 'Sultan', 'Rashid', 'Amir', 'Anas', 'Hadi', 'Jamal', 'Nabil', 'Zayed'],
  female: ['Fatima', 'Aisha', 'Mariam', 'Nour', 'Layla', 'Sara', 'Huda', 'Hana', 'Amira', 'Yasmin', 'Rania', 'Salma', 'Dina', 'Lina', 'Reem', 'Noura', 'Zainab', 'Khadija', 'Malak', 'Jana', 'Farah', 'Mona', 'Samira', 'Rasha', 'Nadia', 'Leen', 'Habiba', 'Shahd', 'Dalia', 'Ghada', 'Lubna', 'Asma', 'Rana', 'Hiba', 'Joud'],
  family: ['Haddad', 'Khoury', 'Mansour', 'Hassan', 'Ibrahim', 'Saleh', 'Nasser', 'Khalil', 'Darwish', 'Haddadin', 'Aziz', 'Farouk', 'Suleiman', 'Abdallah', 'Hamdan', 'Qasim', 'Rahman', 'Karam', 'Najjar', 'Sabbagh', 'Shami', 'Masri', 'Halabi', 'Tamimi', 'Otaibi', 'Qahtani', 'Ghamdi', 'Zahrani', 'Shamsi', 'Mazrouei', 'Kaabi', 'Hashemi', 'Bakri', 'Jaber', 'Yousef', 'Mahmoud', 'Bennani', 'Alaoui', 'Benali', 'Bouzid', 'Belkacem', 'Trabelsi', 'Gharbi', 'Jaziri', 'Sayed', 'Fathy', 'Shawky', 'Zaki'],
  flavor: {
    festivals: ['the Jerash Festival', 'the Mawazine festival', 'the Fes Festival of World Sacred Music', 'the Dubai Shopping Festival', 'the Carthage Festival', 'Janadriyah'],
    foods: ['hummus', 'falafel', 'mansaf', 'couscous', 'tagine', 'shawarma', 'kunafa', 'machboos'],
    sports: ['football', 'camel racing', 'falconry', 'handball', 'squash', 'basketball'],
    holidays: ['Eid al-Fitr', 'Eid al-Adha', 'the Prophet’s Birthday', 'Islamic New Year', 'National Day'],
    landmarks: ['the Pyramids of Giza', 'Petra', 'the Burj Khalifa', 'the Hassan II Mosque', 'the Citadel of Aleppo', 'the Baalbek temples'],
    disasters: ['drought', 'heatwave', 'floods', 'earthquake', 'storm'],
  },
}
