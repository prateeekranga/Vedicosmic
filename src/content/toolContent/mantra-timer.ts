import type { ToolContent } from '@/types/tool.types';

const content: ToolContent = {
  slug: 'mantra-timer',
  lastReviewed: '2026-12-20',
  lede: 'Count japa, the repeated chanting of a mantra or a name, on a digital mala of 27, 54, 108 or 1008 beads: tap the ring or press the space bar, choose one of eight mantras or type your own, and log the session to a streak on your device.',
  toolHeading: 'Count your japa',
  about: {
    heading: 'What japa is',
    paragraphs: [
      'Japa (जप) is the practice of repeating a mantra (मंत्र), aloud, in a whisper or silently, usually counted on a mala, a string of beads. The word comes from the Sanskrit root jap, meaning to murmur. A mantra is a short sacred formula, a name or a verse, and japa is its steady repetition.',
      'A traditional mala has 108 beads and one larger bead, the sumeru or meru, which marks the start and end of a round. One repetition is said for each bead as the thumb moves on. At the larger bead the practitioner turns the mala round instead of crossing it.',
      'A digital counter does the same job of keeping the tally so that attention can stay with the sound. It is a convenience. Some people keep a physical mala for the feel of the beads and use a counter when travelling.',
    ],
  },
  howToUse: {
    heading: 'How to count japa on a mala',
    asHowTo: true,
    steps: [
      { name: 'Choose one mantra', text: 'Pick a mantra you have been given or have chosen, and keep to it for the whole sitting. To count a name such as Ram or Radha, choose Own mantra or name and type it.' },
      { name: 'Hold the mala', text: 'Sit upright and drape the mala over the middle finger of the right hand, moving each bead with the thumb. The index finger is traditionally kept off the beads.' },
      { name: 'Say one per bead', text: 'Begin at the first bead after the large one and say the mantra once for each bead, aloud, in a whisper or silently.' },
      { name: 'Turn at the large bead', text: 'Reaching it means 108 repetitions, one round, or the 27 or 54 of a shorter mala. Do not cross it. Turn the mala and travel back the way you came.' },
      { name: 'Close the sitting', text: 'Note the number of rounds and finish with a moment of silence.' },
    ],
  },
  howToRead: {
    heading: 'What the counter shows',
    items: [
      { term: 'Ring and number', text: 'The large number is your place in the current round. With the default round of 108 it runs from 0 to 107 and returns to 0 on the 108th count, and the gold ring fills as you go.' },
      { term: 'Beads in a round', text: 'Under the ring, choose 27, 54, 108 or 1008. The default is 108. Changing it changes only how the total is split into rounds; the total itself stays.' },
      { term: 'Ways to count', text: 'Tap the ring, press the Count button or press the space bar. Phones that allow it give a short vibration for each count and a longer one when a round is complete. The space bar is ignored while a text box has focus.' },
      { term: 'Round badge', text: 'After the first completed round a badge shows the rounds and the total count, and a notice appears at each completed round. The badge says mala for 108 and round for the other lengths.' },
      { term: 'Mantra card', text: 'The Devanagari, transliteration, deity, purpose and a short meaning of the chosen mantra. The eight are Gayatri, Om Namah Shivaya, Maha Mrityunjaya, Om Mani Padme Hum, Saraswati, Shanti, Durga and Hare Krishna. Each mantra keeps its own count, so choosing another does not clear the one you left. Own mantra or name shows the text you typed, up to 40 characters, and keeps its own count too.' },
      { term: 'Streak panel', text: 'Shows the days in a row with a logged session, and the sessions and repetitions logged on this device. Log this session adds the current mantra’s count and is unavailable at zero or once logged. Counting on afterwards logs only the new repetitions, so a finished round of 108 is logged once.' },
      { term: 'Start again', text: 'The Start again button below the ring sets the current mantra’s count back to zero without logging it. The other mantras keep their counts.' },
    ],
  },
  method: {
    heading: 'How this japa counter works',
    paragraphs: [
      'The counter adds one for each tap and divides the total by the round length you chose, 108 unless you change it, to give the completed rounds and your place in the current one. It does not listen, so it cannot hear whether you said the mantra. The running count for each mantra, the round length and any own mantra or name you typed are kept in your browser’s storage on this device as you count, so it is still there if you change mantra, reload the page or come back later. Start again clears one mantra’s count, and the count is not part of your streak until you log it. While you are counting, the screen is kept awake for a few minutes after each tap where the browser allows it.',
      'Log this session adds the count to the totals kept in your browser’s storage and counts the day towards your streak. This storage has no consent step, unlike saved readings. Nothing is sent to a server. Clearing browser data, or using another browser or device, starts the totals again.',
    ],
    limits: [
      'A round of 108 is a convention. Some traditions use 27 or 54 beads, and the round length here is one of 27, 54, 108 or 1008. The count is by taps, so a longer round only changes how it is grouped.',
      'The meanings are short paraphrases, not translations to cite, and the purpose shown beside each mantra is a traditional association only.',
      'Traditions that initiate give a mantra through a teacher. This page offers eight widely used mantras for counting practice and is not initiation.',
    ],
  },
  faq: {
    heading: 'Japa and mala counting: questions people ask',
    items: [
      { id: 'ja-why-108', header: 'Why are there 108 beads on a mala?', body: 'No single reason is agreed. Explanations offered include 12 times 9, the 54 letters of the Sanskrit alphabet counted twice, and the Sun’s distance being about 108 times its own diameter. Whatever the origin, 108 gives a fixed round to count against, with a larger bead to mark its end.' },
      { id: 'ja-digital', header: 'How does a digital mala counter work?', body: 'Each tap adds one to the total, and the page divides the total by the round length (108 unless you choose 27, 54 or 1008) to show completed rounds and your place in the current round. It cannot hear you, so it counts taps, not chants. The ring, the Count button and the space bar do the same thing.' },
      { id: 'ja-rounds', header: 'How many rounds of japa should I do?', body: 'There is no fixed rule. Traditions and teachers give different numbers, from one round of 108 to many rounds a day, and a shorter round of 27 or 54 is also used. A practice you can keep daily is the common advice, so begin with one round and add slowly. If a teacher gave you a number, keep to it.' },
      { id: 'ja-saved', header: 'Does the japa counter save my count?', body: 'The running count for each mantra, your round length and any own mantra you typed are kept in your browser on this device as you count, so changing mantra or reloading does not lose them, and Start again clears one mantra’s count. It joins your totals and streak only when you press Log this session. Nothing is sent to a server.' },
      { id: 'ja-mantras', header: 'Which mantras can I count here?', body: 'Eight are included: Gayatri, Om Namah Shivaya, Maha Mrityunjaya, Om Mani Padme Hum, Saraswati, Shanti, Durga and Hare Krishna. Each shows Devanagari, transliteration, deity, purpose and meaning. For any other mantra or a name, choose Own mantra or name and type it.' },
      { id: 'ja-naam', header: 'Can I count naam jap, the chanting of a name such as Ram or Radha?', body: 'Yes. Choose Own mantra or name, type it (up to 40 characters) and tap once for each chant. It is shown as the current mantra, keeps its own count, and stays on this device. Choose 27, 54, 108 or 1008 beads for a round; 108 is the default.' },
      { id: 'ja-aloud', header: 'Should I chant aloud, in a whisper or silently?', body: 'Texts describe three ways: aloud, in a whisper and silently, and the silent way is traditionally held to be the most subtle. The counter works for all of them. Choose the way that lets you keep attention on the mantra, since a counter only keeps the tally.' },
    ],
  },
  relatedTools: [
    { slug: 'sadhana', why: 'Count japa as one part of a short daily practice.' },
    { slug: 'pranayama', why: 'Steady the breath for a few minutes before you begin counting.' },
    { slug: 'puja-aarti', why: 'Follow a short ritual with mantras and aarti at a virtual shrine.' },
    { slug: 'urdhva', why: 'Use a counted mantra as one way to ride out an urge.' },
  ],
  features: [
    'A count ring for 27, 54, 108 or 1008 beads, with rounds and a running total',
    'Tap, button or space bar to count',
    'Eight mantras with Devanagari, transliteration and meaning, or your own mantra or name',
    'A count for each mantra kept on your device, and a logged streak',
    'No account or sign-up',
  ],
  appCategory: 'LifestyleApplication',
  topic: { name: 'Japa', sameAs: 'https://en.wikipedia.org/wiki/Japa' },
  aliases: ['Online Mala Counter', 'Digital Mala', '108 Counter', 'Mantra Jaap Counter', 'Jap Mala Counter', 'Naam Jap Counter'],
  frame: 'standard',
  keywords: { primary: 'japa counter', secondary: ['online mala counter', '108 counter', 'mantra jaap counter', 'digital mala', 'why 108 beads'] },
};

export default content;
