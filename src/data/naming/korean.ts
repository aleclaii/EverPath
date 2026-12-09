// Korean: South Korea and North Korea. The family name comes first: Kim Minjun.
import type {NamingRegion} from './types.ts'

export const korean: NamingRegion = {
  id: 'korean',
  label: 'Korean',
  place: 'the Korean peninsula',
  order: 'family-first',
  surnames: 'inherited',
  male: ['Minjun', 'Seojun', 'Doyun', 'Yejun', 'Siwoo', 'Hajun', 'Jiho', 'Junseo', 'Jiwoo', 'Hyunwoo', 'Jihoon', 'Dongha', 'Minho', 'Sungmin', 'Jaehyun', 'Taeyang', 'Seungwoo', 'Youngho', 'Sanghoon', 'Jinwoo', 'Donghyun', 'Kyungsoo', 'Wooseok', 'Hyunjun', 'Jaewon', 'Taemin', 'Changmin', 'Jungho', 'Sangwoo', 'Yoonho', 'Myungsoo', 'Chulsoo', 'Kwangho', 'Joonho', 'Eunwoo'],
  female: ['Seoyeon', 'Seoyun', 'Jiwoo', 'Seohyun', 'Hayoon', 'Minseo', 'Jiyoo', 'Chaewon', 'Jimin', 'Sujin', 'Yuna', 'Eunji', 'Hyejin', 'Minji', 'Soyeon', 'Yejin', 'Dahyun', 'Jisoo', 'Haeun', 'Soomin', 'Yerin', 'Nayeon', 'Jiyeon', 'Eunbi', 'Hyunjoo', 'Mirae', 'Seulgi', 'Boram', 'Hanbyul', 'Sunhee', 'Younghee', 'Okja', 'Kyunghee', 'Jieun', 'Areum'],
  family: ['Kim', 'Lee', 'Park', 'Choi', 'Jung', 'Kang', 'Cho', 'Yoon', 'Jang', 'Lim', 'Han', 'Oh', 'Seo', 'Shin', 'Kwon', 'Hwang', 'Ahn', 'Song', 'Jeon', 'Hong', 'Yoo', 'Ko', 'Moon', 'Yang', 'Son', 'Bae', 'Baek', 'Heo', 'Nam', 'Shim', 'Noh', 'Ha', 'Kwak', 'Sung', 'Cha', 'Joo', 'Woo', 'Koo', 'Min', 'Ryu', 'Na', 'Jin'],
  flavor: {
    festivals: ['Chuseok', 'Seollal', 'the Boryeong Mud Festival', 'the Jinju Lantern Festival', 'the Busan International Film Festival', 'the Andong Mask Dance Festival'],
    foods: ['kimchi', 'bibimbap', 'bulgogi', 'tteokbokki', 'naengmyeon', 'japchae', 'samgyeopsal', 'hotteok'],
    sports: ['baseball', 'football', 'taekwondo', 'archery', 'esports', 'short-track skating'],
    holidays: ['Seollal', 'Chuseok', 'Liberation Day', 'Hangul Day', 'Children’s Day'],
    landmarks: ['Gyeongbokgung Palace', 'N Seoul Tower', 'Jeju Island', 'Bukchon Hanok Village', 'Seoraksan', 'Mount Paektu'],
    disasters: ['storm', 'floods', 'blizzard', 'heatwave'],
  },
}
