// Hebrew: Israel. Children inherit the father's family name.
import type {NamingRegion} from './types.ts'

export const hebrew: NamingRegion = {
  id: 'hebrew',
  label: 'Hebrew',
  place: 'Israel',
  order: 'given-first',
  surnames: 'inherited',
  male: ['David', 'Yosef', 'Ariel', 'Noam', 'Eitan', 'Itai', 'Daniel', 'Omer', 'Yonatan', 'Amit', 'Uri', 'Lior', 'Ido', 'Avi', 'Moshe', 'Avraham', 'Yaakov', 'Shmuel', 'Eliyahu', 'Nadav', 'Gal', 'Tal', 'Roi', 'Yuval', 'Asaf', 'Erez', 'Gilad', 'Oren', 'Ronen', 'Shai', 'Yair', 'Amir', 'Raz', 'Ofek', 'Harel'],
  female: ['Noa', 'Tamar', 'Maya', 'Shira', 'Yael', 'Avigail', 'Adi', 'Michal', 'Rivka', 'Sarah', 'Rachel', 'Leah', 'Hila', 'Noga', 'Inbar', 'Roni', 'Dana', 'Efrat', 'Galit', 'Keren', 'Liat', 'Meital', 'Orly', 'Sigal', 'Tali', 'Yarden', 'Ayala', 'Chen', 'Hadas', 'Neta', 'Ofri', 'Romi', 'Talia', 'Agam', 'Lihi'],
  family: ['Cohen', 'Levi', 'Mizrahi', 'Peretz', 'Biton', 'Dahan', 'Avraham', 'Friedman', 'Malka', 'Azoulay', 'Katz', 'Yosef', 'David', 'Amar', 'Ohana', 'Hadad', 'Gabay', 'Ben-David', 'Shapira', 'Levy', 'Goldberg', 'Rosenberg', 'Klein', 'Weiss', 'Schwartz', 'Segal', 'Golan', 'Barak', 'Carmel', 'Tal', 'Shalom', 'Halevi', 'Oz', 'Navon', 'Elbaz', 'Sasson', 'Zohar', 'Ashkenazi', 'Sharabi', 'Vaknin', 'Toledano', 'Hazan'],
  flavor: {
    festivals: ['Purim', 'Hanukkah', 'Sukkot', 'Lag BaOmer', 'the Jerusalem Light Festival', 'the Red Sea Jazz Festival'],
    foods: ['falafel', 'shakshuka', 'sabich', 'challah', 'bourekas', 'rugelach', 'jachnun', 'hummus'],
    sports: ['football', 'basketball', 'judo', 'windsurfing', 'handball', 'krav maga'],
    holidays: ['Rosh Hashanah', 'Yom Kippur', 'Passover', 'Independence Day', 'Shavuot'],
    landmarks: ['the Western Wall', 'Masada', 'the Dead Sea', 'the Bahá’í Gardens in Haifa', 'the Old City of Jaffa', 'the Ramon Crater'],
    disasters: ['heatwave', 'wildfire', 'drought', 'earthquake'],
  },
}
