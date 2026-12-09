import type {CountrySeed} from '../countries.ts'

export const southAmerica: CountrySeed[] = [
  // Detailed.
  {name: 'Brazil', iso: 'BR', naming: 'lusophone', currency: 'BRL', exchange: 5.6, income: 21, tax: 0.2, medical: 15, cities: {
    'São Paulo': ['São Paulo', 'Campinas'],
    'Rio de Janeiro': ['Rio de Janeiro'],
    'Minas Gerais': ['Belo Horizonte'],
    'Bahia': ['Salvador'],
    'Federal District': ['Brasília'],
    'Pernambuco': ['Recife'],
    'Paraná': ['Curitiba'],
    'Rio Grande do Sul': ['Porto Alegre'],
    'Amazonas': ['Manaus'],
  }},
  {name: 'Argentina', iso: 'AR', naming: 'hispanic', currency: 'ARS', exchange: 1200, income: 28, tax: 0.22, medical: 15, cities: ['Buenos Aires', 'Córdoba', 'Rosario', 'Mendoza', 'Mar del Plata', 'Salta']},
  {name: 'Colombia', iso: 'CO', naming: 'hispanic', currency: 'COP', exchange: 4100, income: 21, tax: 0.15, medical: 15, cities: ['Bogotá', 'Medellín', 'Cali', 'Barranquilla', 'Cartagena']},
  {name: 'Chile', iso: 'CL', naming: 'hispanic', currency: 'CLP', exchange: 940, income: 31, tax: 0.16, medical: 35, cities: ['Santiago', 'Valparaíso', 'Concepción', 'Antofagasta', 'La Serena']},
  {name: 'Peru', iso: 'PE', naming: 'hispanic', currency: 'PEN', exchange: 3.65, income: 16, tax: 0.14, medical: 15, cities: ['Lima', 'Arequipa', 'Cusco', 'Trujillo', 'Chiclayo']},
  {name: 'Venezuela', iso: 'VE', naming: 'hispanic', currency: 'VES', exchange: 100, income: 8, tax: 0.12, medical: 10, cities: ['Caracas', 'Maracaibo', 'Valencia', 'Barquisimeto', 'Mérida']},
  {name: 'Ecuador', iso: 'EC', naming: 'hispanic', currency: 'USD', exchange: 1, income: 15, tax: 0.12, medical: 15, cities: ['Quito', 'Guayaquil', 'Cuenca', 'Manta', 'Loja']},
  {name: 'Bolivia', iso: 'BO', naming: 'hispanic', currency: 'BOB', exchange: 6.9, income: 10, tax: 0.13, medical: 10, cities: ['La Paz', 'Santa Cruz de la Sierra', 'Cochabamba', 'Sucre', 'El Alto']},
  {name: 'Uruguay', iso: 'UY', naming: 'hispanic', currency: 'UYU', exchange: 41, income: 32, tax: 0.18, medical: 20, cities: ['Montevideo', 'Salto', 'Paysandú', 'Punta del Este', 'Colonia del Sacramento']},
  {name: 'Paraguay', iso: 'PY', naming: 'hispanic', currency: 'PYG', exchange: 7900, income: 17, tax: 0.08, medical: 15, cities: ['Asunción', 'Ciudad del Este', 'Encarnación', 'San Lorenzo', 'Luque']},

  // Scaffolds.
  {name: 'Guyana', iso: 'GY', naming: 'english-speaking', currency: 'GYD', exchange: 209, income: 25, cities: ['Georgetown', 'Linden', 'New Amsterdam', 'Bartica', 'Anna Regina', 'Lethem', 'Rose Hall']},
  {name: 'Suriname', iso: 'SR', naming: 'germanic', currency: 'SRD', exchange: 36, income: 18, cities: ['Paramaribo', 'Lelydorp', 'Nieuw Nickerie', 'Moengo', 'Albina', 'Brokopondo', 'Wageningen']},
]
