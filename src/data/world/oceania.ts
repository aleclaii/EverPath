import type {CountrySeed} from '../countries.ts'

export const oceania: CountrySeed[] = [
  // Detailed.
  {name: 'Australia', iso: 'AU', naming: 'english-speaking', diverse: true, currency: 'AUD', exchange: 1.53, income: 65, tax: 0.24, medical: 30, cities: {
    'New South Wales': ['Sydney', 'Newcastle'],
    'Victoria': ['Melbourne', 'Geelong'],
    'Queensland': ['Brisbane', 'Gold Coast', 'Cairns'],
    'Western Australia': ['Perth'],
    'South Australia': ['Adelaide'],
    'Tasmania': ['Hobart'],
    'Australian Capital Territory': ['Canberra'],
    'Northern Territory': ['Darwin'],
  }},
  {name: 'New Zealand', iso: 'NZ', naming: 'english-speaking', diverse: true, currency: 'NZD', exchange: 1.68, income: 52, tax: 0.22, medical: 35, cities: ['Auckland', 'Wellington', 'Christchurch', 'Hamilton', 'Dunedin', 'Queenstown']},
  {name: 'Fiji', iso: 'FJ', naming: 'pacific-islander', currency: 'FJD', exchange: 2.25, income: 14, tax: 0.15, medical: 10, cities: ['Suva', 'Lautoka', 'Nadi', 'Labasa', 'Savusavu', 'Sigatoka', 'Nausori']},
  {name: 'Papua New Guinea', iso: 'PG', naming: 'pacific-islander', currency: 'PGK', exchange: 4.1, income: 4.5, tax: 0.15, medical: 8, cities: ['Port Moresby', 'Lae', 'Mount Hagen', 'Madang', 'Goroka', 'Wewak', 'Kokopo']},
  {name: 'Samoa', iso: 'WS', naming: 'pacific-islander', currency: 'WST', exchange: 2.75, income: 7, tax: 0.15, medical: 8, cities: ['Apia', 'Vaitele', 'Faleasiu', 'Salelologa', 'Leulumoega', 'Asau', 'Safotu']},
  {name: 'Tonga', iso: 'TO', naming: 'pacific-islander', currency: 'TOP', exchange: 2.35, income: 7.5, tax: 0.15, medical: 8, cities: ['Nukuʻalofa', 'Neiafu', 'Haveluloto', 'Pangai', "'Ohonua", 'Kolovai', 'Kolonga']},
  {name: 'Vanuatu', iso: 'VU', naming: 'pacific-islander', currency: 'VUV', exchange: 120, income: 3.5, tax: 0, medical: 10, cities: ['Port Vila', 'Luganville', 'Isangel', 'Lakatoro', 'Norsup', 'Sola', 'Port Olry']},
  {name: 'Solomon Islands', iso: 'SB', naming: 'pacific-islander', currency: 'SBD', exchange: 8.4, income: 2.7, tax: 0.15, medical: 6, cities: ['Honiara', 'Auki', 'Gizo', 'Noro', 'Buala', 'Tulagi', 'Kirakira']},
  {name: 'Kiribati', iso: 'KI', naming: 'pacific-islander', currency: 'AUD', exchange: 1.53, income: 2.5, tax: 0.15, medical: 5, cities: ['South Tarawa', 'Betio', 'Bikenibeu', 'Kiritimati', 'Tabwakea', 'Bairiki', 'Banana']},
  {name: 'Micronesia', iso: 'FM', naming: 'pacific-islander', currency: 'USD', exchange: 1, income: 4, tax: 0.1, medical: 10, cities: ['Palikir', 'Weno', 'Kolonia', 'Tofol', 'Lelu', 'Madolenihmw', 'Kitti']},

  // Scaffolds.
  {name: 'Marshall Islands', iso: 'MH', naming: 'pacific-islander', currency: 'USD', exchange: 1, income: 7, cities: ['Majuro', 'Ebeye', 'Laura', 'Jaluit', 'Wotje', 'Arno', 'Mili']},
  {name: 'Nauru', iso: 'NR', naming: 'pacific-islander', currency: 'AUD', exchange: 1.53, income: 13, cities: ['Yaren', 'Denigomodu', 'Aiwo', 'Boe', 'Meneng', 'Anabar']},
  {name: 'Palau', iso: 'PW', naming: 'pacific-islander', currency: 'USD', exchange: 1, income: 18, cities: ['Ngerulmud', 'Koror', 'Airai', 'Melekeok', 'Kloulklubed', 'Ngaraard']},
  {name: 'Tuvalu', iso: 'TV', naming: 'pacific-islander', currency: 'AUD', exchange: 1.53, income: 6, cities: ['Funafuti', 'Vaitupu', 'Nukufetau', 'Nanumea', 'Nui', 'Niutao', 'Nukulaelae']},
]
