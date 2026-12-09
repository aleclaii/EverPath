// South Asian: India, Pakistan, Bangladesh, Nepal, Sri Lanka, Bhutan, the Maldives and Mauritius
// (whose people are mostly of Indian descent). Children inherit the father's family name.
import type {NamingRegion} from './types.ts'

export const southAsian: NamingRegion = {
  id: 'south-asian',
  label: 'South Asian',
  place: 'South Asia',
  order: 'given-first',
  surnames: 'inherited',
  male: ['Aarav', 'Vihaan', 'Arjun', 'Rohan', 'Aditya', 'Rahul', 'Amit', 'Vikram', 'Sanjay', 'Rajesh', 'Suresh', 'Anil', 'Karan', 'Ravi', 'Nikhil', 'Siddharth', 'Kabir', 'Ishaan', 'Dev', 'Pranav', 'Imran', 'Faisal', 'Bilal', 'Usman', 'Hamza', 'Tanvir', 'Rafiq', 'Arif', 'Bikash', 'Prakash', 'Sunil', 'Kasun', 'Nuwan', 'Tshering', 'Ibrahim'],
  female: ['Aanya', 'Diya', 'Priya', 'Ananya', 'Saanvi', 'Isha', 'Kavya', 'Neha', 'Pooja', 'Anjali', 'Sunita', 'Lakshmi', 'Meera', 'Riya', 'Shreya', 'Divya', 'Nisha', 'Tara', 'Aisha', 'Ayesha', 'Fatima', 'Sana', 'Hira', 'Zara', 'Mahnoor', 'Nusrat', 'Farzana', 'Tahmina', 'Sabina', 'Sita', 'Gita', 'Nadeesha', 'Dilini', 'Pema', 'Aminath'],
  family: ['Sharma', 'Patel', 'Singh', 'Kumar', 'Gupta', 'Reddy', 'Iyer', 'Nair', 'Rao', 'Mehta', 'Shah', 'Joshi', 'Desai', 'Chopra', 'Kapoor', 'Malhotra', 'Bose', 'Banerjee', 'Chatterjee', 'Das', 'Mukherjee', 'Pillai', 'Menon', 'Verma', 'Agarwal', 'Khan', 'Ahmed', 'Hussain', 'Qureshi', 'Malik', 'Chaudhry', 'Butt', 'Sheikh', 'Rahman', 'Islam', 'Hossain', 'Chowdhury', 'Shrestha', 'Thapa', 'Gurung', 'Rai', 'Perera', 'Fernando', 'Silva', 'Jayasinghe', 'Wangchuk', 'Ramgoolam'],
  flavor: {
    festivals: ['Diwali', 'Holi', 'Durga Puja', 'Pongal', 'Basant', 'Vesak', 'Dashain'],
    foods: ['biryani', 'masala dosa', 'butter chicken', 'momos', 'kottu roti', 'nihari', 'samosas', 'pani puri'],
    sports: ['cricket', 'kabaddi', 'field hockey', 'badminton', 'squash', 'football'],
    holidays: ['Independence Day', 'Republic Day', 'Eid al-Fitr', 'Pohela Boishakh', 'Sinhala and Tamil New Year'],
    landmarks: ['the Taj Mahal', 'the Badshahi Mosque', 'Sigiriya', 'Mount Everest base camp', 'the Gateway of India', 'Tiger’s Nest Monastery'],
    disasters: ['floods', 'heatwave', 'storm', 'earthquake', 'drought'],
  },
}
