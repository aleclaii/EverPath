// Greek: Greece and Cyprus. Family names take a female form: Papadopoulos, Papadopoulou.
import type {NamingRegion} from './types.ts'

const feminine = (family: string) =>
  family.endsWith('os') || family.endsWith('as') || family.endsWith('is') ? family.slice(0, -2) + (family.endsWith('as') ? 'a' : family.endsWith('is') ? 'i' : 'ou') : family

export const greek: NamingRegion = {
  id: 'greek',
  label: 'Greek',
  place: 'Greece and Cyprus',
  order: 'given-first',
  surnames: 'gendered',
  male: ['Georgios', 'Dimitrios', 'Konstantinos', 'Ioannis', 'Nikolaos', 'Panagiotis', 'Christos', 'Vasileios', 'Athanasios', 'Michail', 'Evangelos', 'Spyridon', 'Andreas', 'Petros', 'Stavros', 'Theodoros', 'Alexandros', 'Kostas', 'Yannis', 'Nikos', 'Stelios', 'Thanos', 'Lefteris', 'Manolis', 'Antonis', 'Pavlos', 'Stefanos', 'Marios', 'Savvas', 'Angelos', 'Orestis', 'Aris', 'Sotiris', 'Fotis', 'Iason'],
  female: ['Maria', 'Eleni', 'Aikaterini', 'Vasiliki', 'Sofia', 'Angeliki', 'Georgia', 'Dimitra', 'Konstantina', 'Paraskevi', 'Christina', 'Panagiota', 'Ioanna', 'Anastasia', 'Evangelia', 'Despina', 'Chrysa', 'Eirini', 'Athina', 'Zoi', 'Danai', 'Myrto', 'Artemis', 'Kalliopi', 'Theodora', 'Stella', 'Fotini', 'Marina', 'Elpida', 'Niki', 'Ariadni', 'Thaleia', 'Xanthi', 'Andriani', 'Melina'],
  family: ['Papadopoulos', 'Papadakis', 'Papageorgiou', 'Georgiou', 'Oikonomou', 'Pappas', 'Vlachos', 'Angelopoulos', 'Nikolaidis', 'Konstantinidis', 'Dimitriou', 'Ioannidis', 'Karagiannis', 'Christodoulou', 'Makris', 'Antoniou', 'Alexiou', 'Michailidis', 'Vasileiou', 'Athanasiou', 'Panagiotopoulos', 'Theodorou', 'Petridis', 'Stavrou', 'Kyriakou', 'Mavros', 'Economou', 'Sotiriou', 'Raptis', 'Galanis', 'Kontos', 'Lambrou', 'Markou', 'Nikolaou', 'Pavlidis', 'Samaras', 'Triantafyllou', 'Zervas', 'Kostopoulos', 'Anagnostou', 'Charalambous', 'Christofi', 'Loizou', 'Hadjigeorgiou', 'Kouris'],
  feminine,
  flavor: {
    festivals: ['Apokries carnival', 'the Athens Epidaurus Festival', 'the Thessaloniki Film Festival', 'Kataklysmos', 'the Patras Carnival', 'the Limassol Wine Festival'],
    foods: ['souvlaki', 'moussaka', 'spanakopita', 'halloumi', 'baklava', 'tzatziki', 'gemista', 'loukoumades'],
    sports: ['football', 'basketball', 'water polo', 'sailing', 'weightlifting', 'track and field'],
    holidays: ['Greek Independence Day', 'Ohi Day', 'Easter', 'Cyprus Independence Day', 'the Dormition'],
    landmarks: ['the Acropolis', 'Santorini', 'Meteora', 'Delphi', 'the Rock of Aphrodite', 'Knossos'],
    disasters: ['earthquake', 'wildfire', 'heatwave', 'floods'],
  },
}
