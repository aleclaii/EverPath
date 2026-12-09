// East African: Kenya, Tanzania, Uganda, Rwanda, Burundi and South Sudan. Children inherit the
// father's family name.
import type {NamingRegion} from './types.ts'

export const eastAfrican: NamingRegion = {
  id: 'east-african',
  label: 'East African',
  place: 'East Africa',
  order: 'given-first',
  surnames: 'inherited',
  male: ['Juma', 'Baraka', 'Otieno', 'Ochieng', 'Kamau', 'Mwangi', 'Kiprono', 'Kipchoge', 'Barasa', 'Wanjala', 'Mugisha', 'Habimana', 'Niyonzima', 'Jabari', 'Hamisi', 'Rashidi', 'Salim', 'Musa', 'Daudi', 'Brian', 'Kevin', 'Dennis', 'Collins', 'Isaac', 'Peter', 'John', 'Joseph', 'Emmanuel', 'Deng', 'Garang', 'Akol', 'Makur', 'Ssemakula', 'Kato', 'Ndayishimiye'],
  female: ['Wanjiru', 'Njeri', 'Achieng', 'Akinyi', 'Atieno', 'Chebet', 'Jepkosgei', 'Nafula', 'Wairimu', 'Mumbua', 'Neema', 'Rehema', 'Zawadi', 'Amani', 'Imani', 'Upendo', 'Halima', 'Mwanaisha', 'Uwase', 'Ineza', 'Keza', 'Nakato', 'Babirye', 'Nabukenya', 'Faith', 'Mercy', 'Joy', 'Esther', 'Agnes', 'Nyandeng', 'Achol', 'Abuk', 'Nyaboke', 'Kemunto', 'Mwajuma'],
  family: ['Otieno', 'Odhiambo', 'Ochieng', 'Onyango', 'Kamau', 'Mwangi', 'Njoroge', 'Kariuki', 'Wanjiku', 'Kimani', 'Mutua', 'Musyoka', 'Kiprotich', 'Kiplagat', 'Cheruiyot', 'Rotich', 'Wafula', 'Barasa', 'Mwakilema', 'Mushi', 'Massawe', 'Kimaro', 'Mrema', 'Lyimo', 'Mollel', 'Juma', 'Salim', 'Okello', 'Ouma', 'Mugabi', 'Nsubuga', 'Kizza', 'Ssali', 'Tumusiime', 'Uwimana', 'Mukamana', 'Niyonsenga', 'Hakizimana', 'Nkurunziza', 'Deng', 'Garang', 'Majok', 'Lual', 'Mayen'],
  flavor: {
    festivals: ['the Lamu Cultural Festival', 'Sauti za Busara', 'the Kampala City Festival', 'Kwita Izina', 'the Mombasa Carnival', 'the Bayimba Festival'],
    foods: ['ugali', 'nyama choma', 'pilau', 'chapati', 'sukuma wiki', 'rolex', 'matoke', 'mandazi'],
    sports: ['distance running', 'football', 'rugby sevens', 'cricket', 'volleyball', 'boxing'],
    holidays: ['Independence Day', 'Madaraka Day', 'Mashujaa Day', 'Union Day', 'Liberation Day'],
    landmarks: ['Mount Kilimanjaro', 'the Maasai Mara', 'Lake Victoria', 'Stone Town', 'the Serengeti', 'the source of the Nile'],
    disasters: ['drought', 'floods', 'heatwave', 'storm'],
  },
}
