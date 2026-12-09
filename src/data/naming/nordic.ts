// Nordic: Sweden, Norway, Denmark, Finland and Estonia (Finnic names). Children inherit the
// father's family name.
import type {NamingRegion} from './types.ts'

export const nordic: NamingRegion = {
  id: 'nordic',
  label: 'Nordic',
  place: 'the Nordic countries',
  order: 'given-first',
  surnames: 'inherited',
  male: ['Erik', 'Lars', 'Anders', 'Johan', 'Magnus', 'Nils', 'Oskar', 'William', 'Liam', 'Elias', 'Hugo', 'Axel', 'Emil', 'Isak', 'Filip', 'Mikkel', 'Rasmus', 'Mads', 'Søren', 'Henrik', 'Ole', 'Bjørn', 'Sindre', 'Jakob', 'Aksel', 'Mikael', 'Juha', 'Matti', 'Eero', 'Ville', 'Onni', 'Väinö', 'Leevi', 'Kristjan', 'Tanel'],
  female: ['Astrid', 'Ingrid', 'Freja', 'Saga', 'Alva', 'Ella', 'Maja', 'Elsa', 'Ebba', 'Wilma', 'Agnes', 'Linnea', 'Sigrid', 'Ida', 'Nora', 'Emma', 'Sofie', 'Karin', 'Kirsten', 'Mette', 'Hanne', 'Solveig', 'Ingeborg', 'Thea', 'Tuva', 'Aino', 'Helmi', 'Aada', 'Venla', 'Eevi', 'Sanna', 'Liisa', 'Kaisa', 'Kati', 'Maarja'],
  family: ['Andersson', 'Johansson', 'Karlsson', 'Nilsson', 'Eriksson', 'Larsson', 'Olsson', 'Persson', 'Svensson', 'Gustafsson', 'Lindberg', 'Lindqvist', 'Berg', 'Holm', 'Lund', 'Sandberg', 'Hansen', 'Johansen', 'Olsen', 'Larsen', 'Andersen', 'Pedersen', 'Nielsen', 'Jensen', 'Christensen', 'Rasmussen', 'Haugen', 'Bakken', 'Dahl', 'Moen', 'Virtanen', 'Korhonen', 'Mäkinen', 'Nieminen', 'Mäkelä', 'Hämäläinen', 'Laine', 'Heikkinen', 'Koskinen', 'Järvinen', 'Lehtonen', 'Tamm', 'Saar', 'Sepp', 'Mägi', 'Kask', 'Rebane'],
  flavor: {
    festivals: ['Midsummer', 'Roskilde Festival', 'Lucia Day', 'the Ruisrock festival', 'the Song Festival in Tallinn', 'Walpurgis Night'],
    foods: ['smørrebrød', 'meatballs', 'cinnamon buns', 'gravlax', 'karelian pies', 'pickled herring', 'brunost', 'kanelbullar'],
    sports: ['cross-country skiing', 'ice hockey', 'handball', 'orienteering', 'football', 'biathlon'],
    holidays: ['Constitution Day', 'Midsummer Eve', 'Independence Day', 'National Day', 'Christmas Eve'],
    landmarks: ['the Geirangerfjord', 'Nyhavn', 'the Vasa Museum', 'Suomenlinna', 'the Old Town of Tallinn', 'the Little Mermaid'],
    disasters: ['blizzard', 'storm', 'floods', 'wildfire'],
  },
}
