// What a night together felt like, by who enjoyed it (a score of 50 or more counts). Warm and a
// little playful, about mood and closeness: never bodies or acts.
export const intimacyLines: Record<'both' | 'you' | 'them' | 'neither', string[]> = {
  both: [
    'Neither of you wanted the night to end.',
    'You lost track of the hours, and neither of you minded.',
    'It was easy, warm and a little giddy. {first} was still smiling at the door.',
    'The kind of night you will both think about on a quiet afternoon.',
  ],
  you: [
    'You floated home. {first} seemed a little more distant, as if {they} had somewhere else in mind.',
    'It was lovely for you, and {first} was kind about it, though {they} seemed far away.',
    'You were glowing. {first} was polite and a bit quiet.',
  ],
  them: [
    '{first} could not stop smiling. You were a little too tired and too in your head to match it.',
    'It meant more to {first} than it did to you tonight, and {they} noticed you were elsewhere.',
    '{first} was glowing. You mostly felt like a guest at your own evening.',
  ],
  neither: [
    'Some nights just don\'t click.',
    'The timing was off, the mood was off, and you both laughed about it later.',
    'It was awkward, and the two of you agreed to call it a night.',
  ],
}
