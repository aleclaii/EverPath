// Southern African: South Africa, Zimbabwe, Botswana, Zambia, Namibia, Eswatini, Lesotho and Malawi.
// Children inherit the father's family name.
import type {NamingRegion} from './types.ts'

export const southernAfrican: NamingRegion = {
  id: 'southern-african',
  label: 'Southern African',
  place: 'Southern Africa',
  order: 'given-first',
  surnames: 'inherited',
  male: ['Sipho', 'Thabo', 'Themba', 'Bongani', 'Lwazi', 'Mandla', 'Sibusiso', 'Lungile', 'Kagiso', 'Tshepo', 'Lerato', 'Tendai', 'Tafadzwa', 'Farai', 'Tatenda', 'Kudakwashe', 'Mpho', 'Kabelo', 'Chanda', 'Mwamba', 'Bwalya', 'Mulenga', 'Chikondi', 'Kondwani', 'Pieter', 'Johan', 'Willem', 'Ruan', 'Jabu', 'Neo', 'Simphiwe', 'Musa', 'Andile', 'Kaelo', 'Tuli'],
  female: ['Nomvula', 'Thandiwe', 'Lindiwe', 'Zanele', 'Nandi', 'Ayanda', 'Nokuthula', 'Palesa', 'Refilwe', 'Naledi', 'Boitumelo', 'Dineo', 'Rudo', 'Chipo', 'Nyasha', 'Tsitsi', 'Rufaro', 'Thandeka', 'Mutinta', 'Natasha', 'Chisomo', 'Tiwonge', 'Annika', 'Elna', 'Mieke', 'Zinhle', 'Busisiwe', 'Khanyisile', 'Ntombi', 'Lesedi', 'Kefilwe', 'Masego', 'Ndapewa', 'Lulama', 'Sibongile'],
  family: ['Dlamini', 'Nkosi', 'Ndlovu', 'Khumalo', 'Mokoena', 'Mahlangu', 'Zulu', 'Mthembu', 'Ngcobo', 'Molefe', 'Sithole', 'Mabaso', 'Nkomo', 'Moyo', 'Ncube', 'Sibanda', 'Mpofu', 'Dube', 'Chikwanha', 'Mutasa', 'Banda', 'Phiri', 'Mwale', 'Tembo', 'Lungu', 'Zimba', 'Mumba', 'Chirwa', 'Mbewe', 'Masilo', 'Kgosi', 'Modise', 'Botha', 'Joubert', 'Pretorius', 'Nel', 'Venter', 'Coetzee', 'Shikongo', 'Nghipondoka', 'Thamae', 'Motsamai', 'Magagula', 'Simelane'],
  flavor: {
    festivals: ['the Cape Town Jazz Festival', 'the National Arts Festival in Makhanda', 'the Umhlanga Reed Dance', 'the Lake of Stars festival', 'the Kuomboka ceremony', 'the Harare International Festival of the Arts'],
    foods: ['braai', 'bobotie', 'bunny chow', 'pap', 'biltong', 'sadza', 'nshima', 'vetkoek'],
    sports: ['rugby', 'football', 'cricket', 'netball', 'athletics', 'boxing'],
    holidays: ['Freedom Day', 'Heritage Day', 'Independence Day', 'Africa Day', 'Youth Day'],
    landmarks: ['Table Mountain', 'Victoria Falls', 'the Okavango Delta', 'Kruger National Park', 'the Namib dunes at Sossusvlei', 'Lake Malawi'],
    disasters: ['drought', 'floods', 'storm', 'wildfire', 'heatwave'],
  },
}
