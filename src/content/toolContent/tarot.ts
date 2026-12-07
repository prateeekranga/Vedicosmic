import type { ToolContent } from '@/types/tool.types';

const content: ToolContent = {
  slug: 'tarot',
  lastReviewed: '2026-12-06',
  lede: 'Turn over today’s card from a deck of 22 original contemplation cards. Each has a name, a Sanskrit word, a short message and one question to think about. Write a reflection and keep it in a private journal on your device. It is a prompt, not a prediction.',
  toolHeading: 'Today’s card',
  about: {
    heading: 'What a daily contemplation card is',
    paragraphs: [
      'A daily contemplation card is a single card drawn once a day and used as a prompt for reflection rather than a forecast. You read its title and message, ask what it brings up for you, and write a few lines. The value is in the question, not the card.',
      'This deck has 22 cards. Their names and order echo the major arcana of tarot, with figures such as The Hermit, The Chariot, The Star and The Moon, but the messages and questions are original and use Vedic vocabulary: Sannyasi for The Wanderer, Shakti for Inner Strength, Surya for The Sun. There are no suits, no reversed cards and no spreads.',
      'Nothing here reads your future or your character. A card is a fixed piece of text that you bring your own circumstances to, which is why it works as a journaling prompt.',
    ],
  },
  howToUse: {
    heading: 'How to use the card of the day',
    steps: [
      { name: 'Turn the card over', text: 'Tap the card to reveal it. Its number, name and Sanskrit word appear on the face, and tapping again turns it back.' },
      { name: 'Read the message and the question', text: 'The message is a line or two of general encouragement. The contemplation question beneath it is the part to sit with for a minute or two.' },
      { name: 'Write a few lines', text: 'Type what the question stirs in the box. There is no length requirement, and one honest sentence is enough.' },
      { name: 'Save it, if you wish', text: 'Save reflection stores your note on this device after you agree. Come back tomorrow for a new card.' },
    ],
  },
  howToRead: {
    heading: 'The parts of a card',
    items: [
      { term: 'Card number', text: 'A number from 0 to 21, shown in a badge at the top of the face. The numbering follows the order of the deck, from The Wanderer at 0 to The Cosmos at 21.' },
      { term: 'Name and Sanskrit word', text: 'The English title and a Sanskrit term for the same idea, such as Dharma for The Balance and Tapasvi for The Hermit.' },
      { term: 'Today’s message', text: 'A short passage of encouragement written for the theme of the card. It is the same wording for every visitor who draws that card.' },
      { term: 'Contemplation question', text: 'An open question in the first person, for example about what is ready to end or where softness might do more than force.' },
      { term: 'Reflection box', text: 'A private text area. Once you have saved a reflection on today’s card, the box is replaced by a note asking you to return tomorrow.' },
    ],
  },
  method: {
    heading: 'How the day’s card is chosen',
    paragraphs: [
      'The card is picked from the date alone. The page turns today’s date into a number and uses it to select one of the 22 cards, so everyone who opens the page on the same date sees the same card, and reloading never changes it. It is not drawn for you personally.',
      'The date used is the calendar date on your own device, so the card changes at your local midnight, wherever you are. Someone in another time zone can still be on the previous date for a few hours, and sees that date’s card. Your reflection is stored in your browser on this device and is not sent anywhere.',
    ],
    limits: [
      'The card does not know anything about you. A message that seems to fit is a match you supply, as with any fixed text.',
      'It is not a substitute for advice on health, money or relationships, and it makes no prediction.',
    ],
  },
  faq: {
    heading: 'Daily card: questions people ask',
    items: [
      { id: 'cd-what', header: 'What is a daily contemplation card?', body: 'It is one card a day used to start a few minutes of reflection. You read the card’s message, think about its question, and optionally write a line or two. It works like a journaling prompt with a name and a Sanskrit word attached, and it does not forecast anything.' },
      { id: 'cd-deck', header: 'How many cards are in this deck?', body: 'There are 22, numbered 0 to 21, each with an English name, a Sanskrit word, a message and a question. The names echo the major arcana of tarot, but the deck is original and has no other cards, suits or spreads.' },
      { id: 'cd-change', header: 'When does the card of the day change?', body: 'At your own midnight, by the clock on your device, because the card follows your local calendar date. Until then the page shows the same card. A visitor in a time zone that is still on the previous date can see a different card for a few hours.' },
      { id: 'cd-more', header: 'Can I draw more than one card a day?', body: 'Not here. The card depends only on the date, so a reload or a second visit shows the same one. That is deliberate, since the point is to spend a day with a single question rather than keep drawing until one pleases you.' },
      { id: 'cd-journal', header: 'How do I use a card of the day for journaling?', body: 'Read the question, wait a moment, and write the first honest answer that comes, even if it is short. Come back in the evening and note whether the question looked different. A week of such notes shows patterns you would otherwise miss.' },
      { id: 'cd-stored', header: 'Where is my reflection stored, and can I delete it?', body: 'In your browser’s storage on this device, after you agree on the first save. It is not sent to a server and does not follow you to another device. Saved reflections can be seen and deleted on the Daily Sādhana page.' },
    ],
  },
  relatedTools: [
    { slug: 'chakra-assessment', why: 'Reflect on seven areas of life with 21 short statements.' },
    { slug: 'puja-aarti', why: 'Begin the day with a bell, a lamp and a short verse.' },
    { slug: 'sadhana', why: 'See your saved reflections and practice streak in one place.' },
    { slug: 'mantra-timer', why: 'Sit with your question while counting a round of japa.' },
  ],
  features: [
    '22 original cards, numbered 0 to 21',
    'One card a day, the same for everyone on that date',
    'A message and a question on every card',
    'Private journal kept on your device',
    'Share the card name with a tap',
  ],
  appCategory: 'LifestyleApplication',
  topic: { name: 'Contemplation' },
  aliases: ['Card of the Day', 'Daily Reflection Card', 'One Card a Day'],
  frame: 'standard',
  keywords: { primary: 'card of the day', secondary: ['daily contemplation card', 'daily reflection card', 'journaling prompt', 'one card a day'] },
};

export default content;
