export interface QuizQuestion {
  level: "Easy" | "Medium" | "Hard";
  prompt: string;
  audio: string;
  options: Array<{ label: string; emoji: string; correct: boolean }>;
}

const ALPHABET_ITEMS = [
  ["A", "Apple", "🍎", "Ball", "⚽", "Cat", "🐱"],
  ["B", "Ball", "⚽", "Apple", "🍎", "Dog", "🐶"],
  ["C", "Cat", "🐱", "Fish", "🐟", "Sun", "☀️"],
  ["D", "Dog", "🐶", "Hat", "👒", "Moon", "🌙"],
  ["E", "Elephant", "🐘", "Kite", "🪁", "Tree", "🌳"],
  ["F", "Fish", "🐟", "Lion", "🦁", "Sun", "☀️"],
  ["G", "Grapes", "🍇", "Apple", "🍎", "Whale", "🐋"],
  ["H", "Hat", "👒", "Zebra", "🦓", "Ball", "⚽"],
  ["I", "Ice Cream", "🍦", "Dog", "🐶", "Tree", "🌳"],
  ["J", "Juice", "🧃", "Cat", "🐱", "Moon", "🌙"],
  ["K", "Kite", "🪁", "Fish", "🐟", "Apple", "🍎"],
  ["L", "Lion", "🦁", "Grapes", "🍇", "Hat", "👒"],
  ["M", "Moon", "🌙", "Sun", "☀️", "Ball", "⚽"],
  ["N", "Nest", "🪹", "Zebra", "🦓", "Dog", "🐶"],
  ["O", "Orange", "🍊", "Cat", "🐱", "Kite", "🪁"],
  ["P", "Penguin", "🐧", "Apple", "🍎", "Tree", "🌳"],
  ["Q", "Queen", "👑", "Fish", "🐟", "Moon", "🌙"],
  ["R", "Rainbow", "🌈", "Ball", "⚽", "Lion", "🦁"],
  ["S", "Sun", "☀️", "Grapes", "🍇", "Dog", "🐶"],
  ["T", "Tree", "🌳", "Cat", "🐱", "Juice", "🧃"],
  ["U", "Umbrella", "☂️", "Hat", "👒", "Zebra", "🦓"],
  ["V", "Violin", "🎻", "Apple", "🍎", "Sun", "☀️"],
  ["W", "Whale", "🐋", "Kite", "🪁", "Ball", "⚽"],
  ["X", "Xylophone", "🎶", "Dog", "🐶", "Moon", "🌙"],
  ["Y", "Yo-Yo", "🪀", "Lion", "🦁", "Fish", "🐟"],
  ["Z", "Zebra", "🦓", "Cat", "🐱", "Tree", "🌳"],
];

const WORD_MEANINGS: Array<[string, string, string, string]> = [
  ["Kind", "Being caring and helpful", "Running very fast", "Sleeping all day"],
  ["Brave", "Facing fear with courage", "Hiding under a bed", "Eating sweet candy"],
  ["Share", "Letting others use something too", "Keeping everything alone", "Throwing toys away"],
  ["Honest", "Always telling the truth", "Making up stories", "Hiding a broken cup"],
  ["Curious", "Wanting to learn and explore", "Never asking questions", "Feeling very sleepy"],
  ["Gentle", "Being soft and careful", "Pushing very hard", "Shouting loudly"],
  ["Patience", "Waiting calmly without getting mad", "Jumping up and down", "Crying right away"],
  ["Grateful", "Feeling thankful for what you have", "Wanting more toys", "Forgetting to say thanks"],
  ["Polite", "Using nice words like please", "Interrupting others", "Making messy faces"],
  ["Cooperate", "Working together as a team", "Playing all by yourself", "Refusing to help"],
  ["Joyful", "Feeling very happy inside", "Feeling grumpy", "Feeling very cold"],
  ["Tidy", "Keeping things neat and clean", "Leaving toys on the floor", "Spilling juice"],
  ["Generous", "Happily giving to others", "Taking from others", "Hiding snacks"],
  ["Calm", "Feeling peaceful and relaxed", "Screaming loudly", "Running in circles"],
  ["Helpful", "Giving a hand when needed", "Walking away", "Watching someone struggle"],
  ["Creative", "Making new ideas and art", "Copying everything", "Sitting still"],
  ["Friendly", "Being warm and welcoming", "Ignoring new kids", "Frowning at everyone"],
  ["Respect", "Treating others with care", "Laughing at mistakes", "Breaking rules"],
  ["Listen", "Paying attention with your ears", "Talking over someone", "Covering your ears"],
  ["Proud", "Feeling good about your effort", "Giving up fast", "Feeling ashamed"],
];

const SENTENCE_CHALLENGES: Array<[string, string, string, string]> = [
  ["Form the sentence: (apple / I / an / eat)", "I eat an apple.", "Apple eat I an.", "Eat an I apple."],
  ["Complete: 'The little bird ___ in the sky.'", "flies", "swims", "reads"],
  ["Form the sentence: (is / The / bright / sun)", "The sun is bright.", "Bright sun is the.", "Is the sun bright."],
  ["Complete: 'We ___ our hands before eating.'", "wash", "kick", "sleep"],
  ["Form the sentence: (loves / Maya / books / reading)", "Maya loves reading books.", "Reading books Maya loves.", "Books loves Maya reading."],
  ["Complete: 'A fish ___ in the blue water.'", "swims", "flies", "climbs"],
  ["Form the sentence: (play / Let's / together / games)", "Let's play games together.", "Games play together let's.", "Together let's games play."],
  ["Complete: 'At night, we see the ___ and stars.'", "moon", "sun", "grass"],
  ["Form the sentence: (is / My / very / dog / cute)", "My dog is very cute.", "Cute very is dog my.", "Dog my cute very is."],
  ["Complete: 'Please say ___ when someone helps you.'", "thank you", "goodbye", "never"],
];

export function buildHundredQuestions(): QuizQuestion[] {
  const list: QuizQuestion[] = [];

  // 1-26: Easy (All 26 Alphabet letters)
  for (const [letter, word, emoji, w1, e1, w2, e2] of ALPHABET_ITEMS) {
    list.push({
      level: "Easy",
      prompt: `Which picture begins with the letter ${letter}?`,
      audio: `Which picture begins with the letter ${letter}?`,
      options: [
        { label: word, emoji, correct: true },
        { label: w1, emoji: e1, correct: false },
        { label: w2, emoji: e2, correct: false },
      ],
    });
  }

  // 27-63: Medium (37 Word Meaning questions)
  for (let i = 0; i < 37; i++) {
    const [word, right, wrong1, wrong2] = WORD_MEANINGS[i % WORD_MEANINGS.length];
    list.push({
      level: "Medium",
      prompt: `What does the word "${word}" mean?`,
      audio: `What does the word ${word} mean?`,
      options: [
        { label: right, emoji: "💛", correct: true },
        { label: wrong1, emoji: "❓", correct: false },
        { label: wrong2, emoji: "🔄", correct: false },
      ],
    });
  }

  // 64-100: Hard (37 Sentence Forming questions)
  for (let i = 0; i < 37; i++) {
    const [prompt, right, wrong1, wrong2] = SENTENCE_CHALLENGES[i % SENTENCE_CHALLENGES.length];
    list.push({
      level: "Hard",
      prompt,
      audio: prompt,
      options: [
        { label: right, emoji: "✅", correct: true },
        { label: wrong1, emoji: "💭", correct: false },
        { label: wrong2, emoji: "🔀", correct: false },
      ],
    });
  }

  return list;
}
