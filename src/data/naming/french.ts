// French: France, Belgium, Luxembourg, Monaco, Haiti, Seychelles and Madagascar (where French given
// names are common). Children inherit the father's family name.
import type {NamingRegion} from './types.ts'

export const french: NamingRegion = {
  id: 'french',
  label: 'French',
  place: 'the French-speaking world',
  order: 'given-first',
  surnames: 'inherited',
  male: ['Gabriel', 'Louis', 'Raphaël', 'Jules', 'Adam', 'Lucas', 'Léo', 'Hugo', 'Arthur', 'Nathan', 'Théo', 'Paul', 'Mathis', 'Antoine', 'Maxime', 'Thomas', 'Nicolas', 'Julien', 'Pierre', 'Alexandre', 'Baptiste', 'Clément', 'Romain', 'Guillaume', 'Olivier', 'Mathieu', 'Benoît', 'Étienne', 'François', 'Jérôme', 'Sébastien', 'Laurent', 'Rémi', 'Noé', 'Timothée'],
  female: ['Louise', 'Emma', 'Jade', 'Alice', 'Chloé', 'Léa', 'Manon', 'Camille', 'Inès', 'Juliette', 'Zoé', 'Lina', 'Anna', 'Mila', 'Clara', 'Margaux', 'Pauline', 'Élodie', 'Mathilde', 'Céline', 'Amélie', 'Sophie', 'Aurélie', 'Claire', 'Nathalie', 'Isabelle', 'Marion', 'Océane', 'Lucie', 'Agathe', 'Romane', 'Charlotte', 'Elise', 'Margot', 'Victoire'],
  family: ['Martin', 'Bernard', 'Dubois', 'Thomas', 'Robert', 'Richard', 'Petit', 'Durand', 'Leroy', 'Moreau', 'Simon', 'Laurent', 'Lefebvre', 'Michel', 'Garcia', 'David', 'Bertrand', 'Roux', 'Vincent', 'Fournier', 'Morel', 'Girard', 'André', 'Lefèvre', 'Mercier', 'Dupont', 'Lambert', 'Bonnet', 'François', 'Martinez', 'Legrand', 'Garnier', 'Faure', 'Rousseau', 'Blanc', 'Guerin', 'Muller', 'Henry', 'Roussel', 'Nicolas', 'Perrin', 'Morin', 'Mathieu', 'Clément', 'Gauthier', 'Dumont', 'Lopez', 'Fontaine', 'Chevalier', 'Peeters'],
  flavor: {
    festivals: ['the Fête de la Musique', 'the Nice Carnival', 'the Avignon Festival', 'the Fête des Lumières in Lyon', 'the Binche Carnival', 'Kanaval in Jacmel'],
    foods: ['croissants', 'coq au vin', 'moules-frites', 'ratatouille', 'crêpes', 'cassoulet', 'griot', 'quiche lorraine'],
    sports: ['football', 'cycling', 'rugby', 'pétanque', 'tennis', 'fencing'],
    holidays: ['Bastille Day', 'Armistice Day', 'Belgian National Day', 'Haitian Independence Day', 'All Saints’ Day'],
    landmarks: ['the Eiffel Tower', 'Mont Saint-Michel', 'the Grand-Place in Brussels', 'the Citadelle Laferrière', 'the Palais du Louvre', 'the Avenue of the Baobabs'],
    disasters: ['floods', 'storm', 'heatwave', 'wildfire', 'earthquake'],
  },
}
