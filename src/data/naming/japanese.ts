// Japanese: Japan. The family name comes first: Sato Haruto.
import type {NamingRegion} from './types.ts'

export const japanese: NamingRegion = {
  id: 'japanese',
  label: 'Japanese',
  place: 'Japan',
  order: 'family-first',
  surnames: 'inherited',
  male: ['Haruto', 'Yuto', 'Sota', 'Yuki', 'Hayato', 'Haruki', 'Ren', 'Kaito', 'Riku', 'Takumi', 'Daiki', 'Kenta', 'Hiroshi', 'Takeshi', 'Kenji', 'Shota', 'Ryota', 'Daisuke', 'Kazuki', 'Naoki', 'Satoshi', 'Tatsuya', 'Yusuke', 'Akira', 'Makoto', 'Kosuke', 'Minato', 'Sora', 'Itsuki', 'Asahi', 'Hinata', 'Taiga', 'Kota', 'Shun', 'Ryo'],
  female: ['Yui', 'Hina', 'Sakura', 'Aoi', 'Mei', 'Yuna', 'Rin', 'Mio', 'Akari', 'Hana', 'Saki', 'Nanami', 'Haruka', 'Ayaka', 'Misaki', 'Yuka', 'Emi', 'Keiko', 'Naomi', 'Yoko', 'Tomoko', 'Mai', 'Asuka', 'Natsuki', 'Kaede', 'Himari', 'Tsumugi', 'Riko', 'Koharu', 'Mana', 'Chihiro', 'Kana', 'Honoka', 'Momoka', 'Shiori'],
  family: ['Sato', 'Suzuki', 'Takahashi', 'Tanaka', 'Watanabe', 'Ito', 'Yamamoto', 'Nakamura', 'Kobayashi', 'Kato', 'Yoshida', 'Yamada', 'Sasaki', 'Yamaguchi', 'Matsumoto', 'Inoue', 'Kimura', 'Hayashi', 'Shimizu', 'Yamazaki', 'Mori', 'Abe', 'Ikeda', 'Hashimoto', 'Yamashita', 'Ishikawa', 'Nakajima', 'Maeda', 'Fujita', 'Ogawa', 'Goto', 'Okada', 'Hasegawa', 'Murakami', 'Kondo', 'Ishii', 'Saito', 'Sakamoto', 'Endo', 'Aoki', 'Fujii', 'Nishimura', 'Fukuda', 'Ota', 'Miura', 'Okamoto', 'Matsuda', 'Nakagawa'],
  flavor: {
    festivals: ['hanami', 'the Gion Matsuri', 'Obon', 'the Sapporo Snow Festival', 'Tanabata', 'the Nebuta Matsuri'],
    foods: ['ramen', 'sushi', 'okonomiyaki', 'takoyaki', 'onigiri', 'tempura', 'katsu curry', 'mochi'],
    sports: ['baseball', 'sumo', 'football', 'judo', 'kendo', 'rugby'],
    holidays: ['New Year', 'Golden Week', 'Coming of Age Day', 'Culture Day', 'Children’s Day'],
    landmarks: ['Mount Fuji', 'Fushimi Inari Shrine', 'the Tokyo Skytree', 'Himeji Castle', 'the Itsukushima Shrine', 'Shibuya Crossing'],
    disasters: ['earthquake', 'storm', 'floods', 'heatwave', 'blizzard'],
  },
}
