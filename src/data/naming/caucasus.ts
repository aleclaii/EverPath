// Armenian and Georgian: Armenia and Georgia. Children inherit the father's family name
// (Armenian -yan, Georgian -shvili and -dze).
import type {NamingRegion} from './types.ts'

export const caucasus: NamingRegion = {
  id: 'caucasus',
  label: 'Armenian and Georgian',
  place: 'the Caucasus',
  order: 'given-first',
  surnames: 'inherited',
  male: ['Davit', 'Aram', 'Tigran', 'Armen', 'Narek', 'Hayk', 'Gor', 'Levon', 'Karen', 'Arsen', 'Vahan', 'Sargis', 'Grigor', 'Hovhannes', 'Artur', 'Ashot', 'Giorgi', 'Luka', 'Levan', 'Nikoloz', 'Irakli', 'Zurab', 'Lasha', 'Sandro', 'Tornike', 'Giga', 'Beka', 'Otar', 'Vakhtang', 'Revaz', 'Shota', 'Gela', 'Mamuka', 'Ilia', 'Tamaz'],
  female: ['Anahit', 'Ani', 'Mariam', 'Lilit', 'Nare', 'Gayane', 'Armine', 'Siranush', 'Hasmik', 'Lusine', 'Tatevik', 'Nune', 'Arpi', 'Sona', 'Astghik', 'Milena', 'Nino', 'Tamar', 'Ana', 'Mari', 'Ketevan', 'Salome', 'Elene', 'Natia', 'Mzia', 'Nana', 'Tiko', 'Khatia', 'Eka', 'Lika', 'Sopo', 'Teona', 'Nutsa', 'Tekla', 'Manana'],
  family: ['Grigoryan', 'Sargsyan', 'Harutyunyan', 'Hovhannisyan', 'Khachatryan', 'Petrosyan', 'Vardanyan', 'Gevorgyan', 'Karapetyan', 'Avetisyan', 'Mkrtchyan', 'Hakobyan', 'Poghosyan', 'Davtyan', 'Martirosyan', 'Ghazaryan', 'Manukyan', 'Asatryan', 'Galstyan', 'Simonyan', 'Beridze', 'Kapanadze', 'Gelashvili', 'Maisuradze', 'Giorgadze', 'Lomidze', 'Tsiklauri', 'Bolkvadze', 'Tsereteli', 'Nozadze', 'Abuladze', 'Khutsishvili', 'Mikeladze', 'Tabatadze', 'Chikovani', 'Japaridze', 'Lomsadze', 'Kiknadze', 'Mchedlishvili', 'Gogoladze', 'Dolidze', 'Kurtanidze', 'Jgerenaia', 'Natsvlishvili'],
  flavor: {
    festivals: ['Vardavar', 'Tbilisoba', 'Rtveli', 'the Yerevan Wine Days', 'Alaverdoba', 'the Areni Wine Festival'],
    foods: ['khachapuri', 'khinkali', 'dolma', 'lavash', 'khorovats', 'churchkhela', 'badrijani', 'harissa'],
    sports: ['wrestling', 'football', 'rugby', 'chess', 'weightlifting', 'judo'],
    holidays: ['Independence Day', 'Armenian Christmas', 'Saint George’s Day', 'Mother’s Day', 'Genocide Remembrance Day'],
    landmarks: ['Mount Ararat', 'Lake Sevan', 'the Gergeti Trinity Church', 'Old Tbilisi', 'Geghard Monastery', 'the cave city of Vardzia'],
    disasters: ['earthquake', 'floods', 'blizzard', 'drought'],
  },
}
