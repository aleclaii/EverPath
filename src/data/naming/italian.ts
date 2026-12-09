// Italian: Italy, San Marino, Vatican City and Malta (whose names are close to Italian).
// Children inherit the father's family name.
import type {NamingRegion} from './types.ts'

export const italian: NamingRegion = {
  id: 'italian',
  label: 'Italian',
  place: 'the Italian peninsula',
  order: 'given-first',
  surnames: 'inherited',
  male: ['Leonardo', 'Francesco', 'Alessandro', 'Lorenzo', 'Mattia', 'Andrea', 'Gabriele', 'Riccardo', 'Tommaso', 'Edoardo', 'Matteo', 'Giuseppe', 'Antonio', 'Marco', 'Luca', 'Giovanni', 'Roberto', 'Stefano', 'Paolo', 'Davide', 'Simone', 'Federico', 'Filippo', 'Pietro', 'Salvatore', 'Vincenzo', 'Enrico', 'Fabio', 'Massimo', 'Nicola', 'Emanuele', 'Diego', 'Daniele', 'Jacopo', 'Christian'],
  female: ['Sofia', 'Giulia', 'Aurora', 'Alice', 'Ginevra', 'Emma', 'Giorgia', 'Greta', 'Beatrice', 'Anna', 'Chiara', 'Francesca', 'Sara', 'Martina', 'Elisa', 'Valentina', 'Federica', 'Alessia', 'Silvia', 'Laura', 'Paola', 'Roberta', 'Elena', 'Ilaria', 'Camilla', 'Noemi', 'Vittoria', 'Matilde', 'Ludovica', 'Rebecca', 'Serena', 'Monica', 'Antonella', 'Lucia', 'Marta'],
  family: ['Rossi', 'Russo', 'Ferrari', 'Esposito', 'Bianchi', 'Romano', 'Colombo', 'Ricci', 'Marino', 'Greco', 'Bruno', 'Gallo', 'Conti', 'Santini', 'Mancini', 'Costa', 'Giordano', 'Rizzo', 'Lombardi', 'Moretti', 'Barbieri', 'Fontana', 'Santoro', 'Mariani', 'Rinaldi', 'Caruso', 'Ferrara', 'Galli', 'Martini', 'Leone', 'Longo', 'Gentile', 'Martinelli', 'Vitale', 'Lombardo', 'Serra', 'Coppola', 'Bellini', 'Marchetti', 'Parisi', 'Villa', 'Conte', 'Ferraro', 'Ferri', 'Borg', 'Camilleri', 'Vella', 'Farrugia', 'Zammit', 'Galea'],
  flavor: {
    festivals: ['the Venice Carnival', 'the Palio di Siena', 'the Infiorata', 'the Festa di San Gennaro', 'the Ivrea Battle of the Oranges', 'Maltese village festa'],
    foods: ['risotto', 'lasagne', 'pizza margherita', 'gelato', 'tiramisu', 'arancini', 'pastizzi', 'cacio e pepe'],
    sports: ['football', 'cycling', 'volleyball', 'motor racing', 'water polo', 'fencing'],
    holidays: ['Republic Day', 'Ferragosto', 'Liberation Day', 'Epiphany', 'Sette Giugno'],
    landmarks: ['the Colosseum', 'the Leaning Tower of Pisa', 'St. Peter’s Basilica', 'the Amalfi Coast', 'the Grand Canal', 'the walls of Valletta'],
    disasters: ['earthquake', 'floods', 'heatwave', 'wildfire'],
  },
}
