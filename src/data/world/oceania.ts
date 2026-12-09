import type {CountrySeed} from '../countries.ts'

export const oceania: CountrySeed[] = [
  // Detailed.
  {name: 'Australia', iso: 'AU', currency: 'AUD', exchange: 1.53, income: 65, tax: 0.24, medical: 30, cities: {
    'New South Wales': ['Sydney', 'Newcastle'],
    'Victoria': ['Melbourne', 'Geelong'],
    'Queensland': ['Brisbane', 'Gold Coast', 'Cairns'],
    'Western Australia': ['Perth'],
    'South Australia': ['Adelaide'],
    'Tasmania': ['Hobart'],
    'Australian Capital Territory': ['Canberra'],
    'Northern Territory': ['Darwin'],
  }},
  {name: 'New Zealand', iso: 'NZ', currency: 'NZD', exchange: 1.68, income: 52, tax: 0.22, medical: 35, cities: ['Auckland', 'Wellington', 'Christchurch', 'Hamilton', 'Dunedin', 'Queenstown']},
  {name: 'Fiji', iso: 'FJ', currency: 'FJD', exchange: 2.25, income: 14, tax: 0.15, medical: 10, cities: ['Suva', 'Lautoka', 'Nadi', 'Labasa', 'Savusavu', 'Sigatoka', 'Nausori']},
  {name: 'Papua New Guinea', iso: 'PG', currency: 'PGK', exchange: 4.1, income: 4.5, tax: 0.15, medical: 8, cities: ['Port Moresby', 'Lae', 'Mount Hagen', 'Madang', 'Goroka', 'Wewak', 'Kokopo']},
  {name: 'Samoa', iso: 'WS', currency: 'WST', exchange: 2.75, income: 7, tax: 0.15, medical: 8, cities: ['Apia', 'Vaitele', 'Faleasiu', 'Salelologa', 'Leulumoega', 'Asau', 'Safotu']},
  {name: 'Tonga', iso: 'TO', currency: 'TOP', exchange: 2.35, income: 7.5, tax: 0.15, medical: 8, cities: ['Nukuʻalofa', 'Neiafu', 'Haveluloto', 'Pangai', "'Ohonua", 'Kolovai', 'Kolonga']},
  {name: 'Vanuatu', iso: 'VU', currency: 'VUV', exchange: 120, income: 3.5, tax: 0, medical: 10, cities: ['Port Vila', 'Luganville', 'Isangel', 'Lakatoro', 'Norsup', 'Sola', 'Port Olry']},
  {name: 'Solomon Islands', iso: 'SB', currency: 'SBD', exchange: 8.4, income: 2.7, tax: 0.15, medical: 6, cities: ['Honiara', 'Auki', 'Gizo', 'Noro', 'Buala', 'Tulagi', 'Kirakira']},
  {name: 'Kiribati', iso: 'KI', currency: 'AUD', exchange: 1.53, income: 2.5, tax: 0.15, medical: 5, cities: ['South Tarawa', 'Betio', 'Bikenibeu', 'Kiritimati', 'Tabwakea', 'Bairiki', 'Banana']},
  {name: 'Micronesia', iso: 'FM', currency: 'USD', exchange: 1, income: 4, tax: 0.1, medical: 10, cities: ['Palikir', 'Weno', 'Kolonia', 'Tofol', 'Lelu', 'Madolenihmw', 'Kitti']},

  // Scaffolds.
  {name: 'Marshall Islands', iso: 'MH', currency: 'USD', exchange: 1, income: 7, cities: ['Majuro', 'Ebeye', 'Laura', 'Jaluit', 'Wotje', 'Arno', 'Mili']},
  {name: 'Nauru', iso: 'NR', currency: 'AUD', exchange: 1.53, income: 13, cities: ['Yaren', 'Denigomodu', 'Aiwo', 'Boe', 'Meneng', 'Anabar']},
  {name: 'Palau', iso: 'PW', currency: 'USD', exchange: 1, income: 18, cities: ['Ngerulmud', 'Koror', 'Airai', 'Melekeok', 'Kloulklubed', 'Ngaraard']},
  {name: 'Tuvalu', iso: 'TV', currency: 'AUD', exchange: 1.53, income: 6, cities: ['Funafuti', 'Vaitupu', 'Nukufetau', 'Nanumea', 'Nui', 'Niutao', 'Nukulaelae']},
]
