// Hungarian: Hungary. The family name comes first: Nagy Péter.
import type {NamingRegion} from './types.ts'

export const hungarian: NamingRegion = {
  id: 'hungarian',
  label: 'Hungarian',
  place: 'Hungary',
  order: 'family-first',
  surnames: 'inherited',
  male: ['Bence', 'Máté', 'Levente', 'Dominik', 'Marcell', 'Ádám', 'Dániel', 'Balázs', 'Péter', 'László', 'István', 'József', 'János', 'Zoltán', 'Gábor', 'Attila', 'Tamás', 'Ferenc', 'Sándor', 'Csaba', 'Gergely', 'Zsolt', 'Norbert', 'Krisztián', 'Bálint', 'Botond', 'Olivér', 'Milán', 'Noel', 'Barnabás', 'Benedek', 'Ákos', 'Miklós', 'Imre', 'Viktor'],
  female: ['Hanna', 'Anna', 'Zoé', 'Léna', 'Luca', 'Emma', 'Boglárka', 'Lili', 'Zsófia', 'Jázmin', 'Nóra', 'Réka', 'Eszter', 'Katalin', 'Erzsébet', 'Éva', 'Ilona', 'Judit', 'Zsuzsanna', 'Ágnes', 'Krisztina', 'Andrea', 'Dóra', 'Petra', 'Fanni', 'Kitti', 'Viktória', 'Orsolya', 'Csenge', 'Dorina', 'Flóra', 'Gréta', 'Írisz', 'Panna', 'Zsófi'],
  family: ['Nagy', 'Kovács', 'Tóth', 'Szabó', 'Horváth', 'Varga', 'Kiss', 'Molnár', 'Németh', 'Farkas', 'Balogh', 'Papp', 'Takács', 'Juhász', 'Lakatos', 'Mészáros', 'Oláh', 'Simon', 'Rácz', 'Fekete', 'Szilágyi', 'Török', 'Fehér', 'Balázs', 'Gál', 'Kis', 'Szűcs', 'Kocsis', 'Orsós', 'Pintér', 'Fodor', 'Szalai', 'Sipos', 'Magyar', 'Lukács', 'Gulyás', 'Bíró', 'Király', 'László', 'Katona', 'Jakab', 'Bogdán', 'Hegedűs', 'Somogyi', 'Sándor', 'Vincze'],
  flavor: {
    festivals: ['the Sziget Festival', 'Busójárás', 'the Budapest Wine Festival', 'the Szeged Open-Air Festival', 'the Festival of Folk Arts', 'the Budapest Spring Festival'],
    foods: ['goulash', 'lángos', 'chicken paprikash', 'chimney cake', 'dobos torte', 'halászlé', 'túrós csusza', 'pörkölt'],
    sports: ['water polo', 'football', 'fencing', 'kayaking', 'handball', 'swimming'],
    holidays: ['St. Stephen’s Day', 'the 1848 Revolution Day', 'the 1956 Revolution Day', 'Easter Monday', 'Pentecost'],
    landmarks: ['the Hungarian Parliament', 'the Chain Bridge', 'Lake Balaton', 'Buda Castle', 'the Széchenyi Baths', 'Hortobágy National Park'],
    disasters: ['floods', 'heatwave', 'drought', 'storm'],
  },
}
