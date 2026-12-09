// West and Central African: Nigeria, Ghana, Senegal, Côte d'Ivoire, Mali, Burkina Faso, Niger, Benin,
// Togo, Guinea, Sierra Leone, Liberia, Gambia, Cameroon, Chad, Central African Republic, Gabon, the
// Republic of the Congo and the Democratic Republic of the Congo. Children inherit the father's
// family name.
import type {NamingRegion} from './types.ts'

export const westAfrican: NamingRegion = {
  id: 'west-african',
  label: 'West and Central African',
  place: 'West and Central Africa',
  order: 'given-first',
  surnames: 'inherited',
  male: ['Chinedu', 'Emeka', 'Oluwaseun', 'Tunde', 'Babajide', 'Ifeanyi', 'Kwame', 'Kofi', 'Kwabena', 'Yaw', 'Kojo', 'Mamadou', 'Moussa', 'Ousmane', 'Abdoulaye', 'Ibrahima', 'Cheikh', 'Seydou', 'Amadou', 'Boubacar', 'Issa', 'Yao', 'Koffi', 'Didier', 'Serge', 'Patrice', 'Jean-Pierre', 'Samuel', 'Emmanuel', 'Chukwuma', 'Femi', 'Musa', 'Lamine', 'Sekou', 'Fodé'],
  female: ['Chiamaka', 'Ngozi', 'Adaeze', 'Folake', 'Yetunde', 'Funmilayo', 'Abena', 'Akosua', 'Ama', 'Efua', 'Esi', 'Adwoa', 'Aminata', 'Fatou', 'Awa', 'Mariama', 'Aissatou', 'Kadiatou', 'Ramatou', 'Adjoa', 'Aya', 'Mireille', 'Clarisse', 'Grace', 'Blessing', 'Chioma', 'Nneka', 'Temitope', 'Zainab', 'Hauwa', 'Binta', 'Coumba', 'Nafissatou', 'Josiane', 'Mbali'],
  family: ['Okafor', 'Okeke', 'Adeyemi', 'Okonkwo', 'Eze', 'Nwosu', 'Adebayo', 'Ogunleye', 'Balogun', 'Bello', 'Mensah', 'Owusu', 'Boateng', 'Asante', 'Appiah', 'Osei', 'Agyeman', 'Darko', 'Diallo', 'Diop', 'Ndiaye', 'Fall', 'Sow', 'Ba', 'Traoré', 'Keita', 'Coulibaly', 'Touré', 'Cissé', 'Konaté', 'Ouédraogo', 'Sawadogo', 'Kaboré', 'Koné', 'Kouassi', 'Kouamé', 'Yeboah', 'Adjei', 'Fofana', 'Bangura', 'Kamara', 'Sesay', 'Jallow', 'Ceesay', 'Mbala', 'Nkoulou', 'Mbemba', 'Ilunga', 'Tshibangu', 'Kalala'],
  flavor: {
    festivals: ['the Osun-Osogbo Festival', 'Homowo', 'the Festival in the Desert', 'the Calabar Carnival', 'Panafest', 'the Fête des Masques'],
    foods: ['jollof rice', 'fufu', 'egusi soup', 'suya', 'thieboudienne', 'attiéké', 'kelewele', 'yassa chicken'],
    sports: ['football', 'wrestling', 'athletics', 'boxing', 'basketball', 'handball'],
    holidays: ['Independence Day', 'Eid al-Fitr', 'Tabaski', 'Christmas', 'Democracy Day'],
    landmarks: ['the Great Mosque of Djenné', 'Cape Coast Castle', 'Gorée Island', 'Zuma Rock', 'the Basilica of Our Lady of Peace', 'the Congo River'],
    disasters: ['floods', 'drought', 'heatwave', 'storm'],
  },
}
