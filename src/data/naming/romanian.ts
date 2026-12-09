// Romanian: Romania and Moldova. Children inherit the father's family name.
import type {NamingRegion} from './types.ts'

export const romanian: NamingRegion = {
  id: 'romanian',
  label: 'Romanian',
  place: 'Romania and Moldova',
  order: 'given-first',
  surnames: 'inherited',
  male: ['Andrei', 'Alexandru', 'Ștefan', 'David', 'Luca', 'Mihai', 'Ioan', 'Gabriel', 'Matei', 'Cristian', 'Ionuț', 'Adrian', 'Florin', 'Marius', 'Bogdan', 'Răzvan', 'Vlad', 'Cosmin', 'Sorin', 'Dan', 'Radu', 'Gheorghe', 'Vasile', 'Nicolae', 'Constantin', 'Dumitru', 'Iulian', 'Lucian', 'Tudor', 'Sebastian', 'Darius', 'Eduard', 'Paul', 'Victor', 'Octavian'],
  female: ['Maria', 'Elena', 'Ioana', 'Andreea', 'Alexandra', 'Ana', 'Sofia', 'Antonia', 'Daria', 'Bianca', 'Cristina', 'Mihaela', 'Gabriela', 'Diana', 'Raluca', 'Roxana', 'Simona', 'Alina', 'Oana', 'Iulia', 'Larisa', 'Irina', 'Teodora', 'Camelia', 'Florentina', 'Corina', 'Lavinia', 'Adina', 'Denisa', 'Ilinca', 'Natalia', 'Doina', 'Rodica', 'Viorica', 'Ecaterina'],
  family: ['Popescu', 'Ionescu', 'Popa', 'Pop', 'Radu', 'Dumitru', 'Stan', 'Stoica', 'Gheorghe', 'Matei', 'Ciobanu', 'Constantin', 'Rusu', 'Mihai', 'Ilie', 'Munteanu', 'Marin', 'Moldovan', 'Lungu', 'Florea', 'Ene', 'Dinu', 'Nistor', 'Tudor', 'Lazăr', 'Toma', 'Barbu', 'Sandu', 'Ursu', 'Dobre', 'Neagu', 'Costea', 'Dragomir', 'Vasilescu', 'Georgescu', 'Petrescu', 'Constantinescu', 'Cojocaru', 'Țurcanu', 'Rotaru', 'Ceban', 'Bălan', 'Moraru', 'Botnaru'],
  flavor: {
    festivals: ['Mărțișor', 'the Untold festival', 'the Sibiu International Theatre Festival', 'the Transylvania Film Festival', 'the National Wine Day', 'the George Enescu Festival'],
    foods: ['sarmale', 'mămăligă', 'mici', 'papanași', 'ciorbă de burtă', 'cozonac', 'plăcinte', 'zacuscă'],
    sports: ['football', 'handball', 'gymnastics', 'tennis', 'rugby', 'rowing'],
    holidays: ['Great Union Day', 'Independence Day', 'Orthodox Easter', 'Children’s Day', 'Saint Andrew’s Day'],
    landmarks: ['Bran Castle', 'the Palace of the Parliament', 'the Painted Monasteries', 'the Transfăgărășan road', 'Peleș Castle', 'the Danube Delta'],
    disasters: ['floods', 'earthquake', 'blizzard', 'drought'],
  },
}
