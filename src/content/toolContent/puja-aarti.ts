import type { ToolContent } from '@/types/tool.types';

const content: ToolContent = {
  slug: 'puja-aarti',
  lastReviewed: '2026-12-06',
  lede: 'Choose one of seven deities and step into a quiet virtual shrine. Ring the bell, offer flowers, blow the conch, or begin an aarti with a circling flame, the opening verse and the deity’s mantra. A devotional pause, not a replacement for your own tradition.',
  toolHeading: 'Choose a deity for your puja',
  about: {
    heading: 'What puja and aarti are',
    paragraphs: [
      'Puja is a Hindu act of worship in which a deity is honoured with offerings such as light, flowers, incense and food, together with prayer and mantra. It can be as short as lighting a lamp at a home shrine in the morning or as long as a temple ceremony.',
      'Aarti is the part of puja in which a lit lamp is waved in front of the deity while a song of praise is sung and a bell is rung. It usually closes the ritual, and the flame is then offered to those present.',
      'A virtual puja is an online counterpart. It cannot carry the physical offerings or the presence of a priest, so this page does not claim to stand in for them. It offers a short, orderly pause with the same sequence of actions: a bell, flowers, a conch call, a lamp and a verse.',
    ],
  },
  howToUse: {
    heading: 'How to perform a simple aarti, at home or here',
    asHowTo: true,
    steps: [
      { name: 'Prepare the place', text: 'Clean the spot, set the image or symbol of the deity, and bring a small lamp, a few flowers and a bell. Here, choose the deity first and the shrine opens.' },
      { name: 'Light the lamp', text: 'Light a ghee or oil lamp, and incense if you use it. Keep the flame away from fabric and hair, and never leave it unattended. Here, the diya on the shrine is already lit.' },
      { name: 'Ring the bell and offer flowers', text: 'Ring the bell to mark the beginning, then place the flowers before the deity. Here, press Ring Bell and Offer Flowers. Blow Conch adds a conch call.' },
      { name: 'Wave the lamp', text: 'Hold the lamp and move it in slow clockwise circles before the deity while you sing the aarti. Here, press Begin Aarti and a flame circles the symbol every three seconds.' },
      { name: 'Sing the aarti', text: 'Sing or recite the verses, ringing the bell in a steady rhythm. Here, the opening verse of the deity’s aarti shows in Devanagari and transliteration while the aarti runs.' },
      { name: 'Close the aarti', text: 'Many families pass their hands over the flame and touch them to the eyes or forehead, then share prasad. Here, press Conclude Aarti, and with sound on a closing bell rings.' },
    ],
  },
  howToRead: {
    heading: 'The shrine and its panels',
    items: [
      { term: 'The seven deities', text: 'Ganesha, Shiva, Krishna, Durga, Lakshmi, Hanuman and Saraswati. Each is shown by its seed syllable instead of a picture, with a one-line epithet.' },
      { term: 'The shrine', text: 'The seed syllable glows at the centre with a lamp beneath it. The flame circles it once every three seconds during an aarti, and the counter beside it shows circles and minutes.' },
      { term: 'The four actions', text: 'Ring Bell, Offer Flowers and Blow Conch can be pressed at any time. Begin Aarti starts the flame and, with sound on, the bell rhythm and the drone, and becomes Conclude Aarti.' },
      { term: 'Mantra panel', text: 'The deity’s mantra in Devanagari, in Latin letters and with a plain-English meaning, for example Om Namah Shivaya for Shiva.' },
      { term: 'Aarti panel', text: 'The opening line of a widely sung verse for the deity, with its transliteration and translation, headed with what the verse is. It is the first line, not the whole text. For Krishna it is the Jagdish aarti, which is sung to Vishnu, and for Saraswati it is her vandana Ya Kundendu, a prayer verse rather than an aarti.' },
    ],
  },
  method: {
    heading: 'How the shrine works',
    paragraphs: [
      'The bell, flower, conch and aarti sounds are generated in your browser with the Web Audio API, so there are no audio files. The aarti drone is shifted slightly for each deity, and a quick run of bells opens it, followed by steady ringing and a closing bell.',
      'These sounds play only while the site’s sound is switched on. If it is off, the animations still run, but the shrine is silent, and a note under the buttons says so with a Turn sound on button. When an aarti has ended, Save this aarti stores a one-line note, such as the deity and the number of circles, on your device after you agree.',
    ],
    limits: [
      'Only the first line of each aarti is shown, and the mantras are short forms. For a full text or the correct way to perform a ritual, follow your family’s practice or a teacher.',
      'The page is not a substitute for a priest or a temple, and it takes no position on whether an online puja is valid for your tradition.',
    ],
  },
  faq: {
    heading: 'Virtual puja: questions people ask',
    items: [
      { id: 'pu-what', header: 'What is a virtual puja?', body: 'A virtual puja is an online version of daily worship, where you take the familiar actions of ringing a bell, offering flowers and waving a lamp on screen. This one is made of generated sound and animation, and it is meant as a short devotional pause.' },
      { id: 'pu-online', header: 'Can I do puja online?', body: 'Many people do, for instance when travelling or away from a home shrine, and views differ by tradition. Some hold that a puja needs physical offerings and a place set apart. If that matters to you, ask your priest or family elder.' },
      { id: 'pu-home', header: 'How do I do aarti at home?', body: 'Light a lamp, ring a bell, place a flower before the deity, then wave the lamp in slow clockwise circles while singing the aarti. Finish by taking the flame with your hands and sharing prasad. Keep the flame clear of cloth and never leave it unattended.' },
      { id: 'pu-deity', header: 'Which deity should I choose?', body: 'There is no rule on this page. Many households honour their family deity or personal choice, and some follow weekdays: Shiva on Monday, Hanuman on Tuesday, Ganesha on Wednesday and Lakshmi or Durga on Friday. Ganesha is traditionally invoked first before any undertaking.' },
      { id: 'pu-silent', header: 'Why is there no sound when I ring the bell?', body: 'The bell, flowers and conch play only when the site’s sound is on, and it starts off. Press Turn sound on in the note under the buttons, or use the site controls, then check your device volume and, on an iPhone, the silent switch.' },
      { id: 'pu-saved', header: 'What does Save this aarti keep?', body: 'It keeps one line, for example the deity’s name, the number of circles and the minutes, on this browser only, after you give consent. Nothing is sent to us. You can see and delete saved items on the Daily Sādhana page.' },
    ],
  },
  relatedTools: [
    { slug: 'vrat-calendar', why: 'Find the next Ekadashi, Pradosh or full moon for a vrat.' },
    { slug: 'mantra-timer', why: 'Count a mala of the deity’s mantra after the aarti.' },
    { slug: 'soundbath', why: 'Follow the aarti with a longer, quieter stretch of listening.' },
    { slug: 'tarot', why: 'Close the session with one reflection prompt in a private journal.' },
  ],
  features: [
    'Seven deities, each with a mantra and its meaning',
    'Ring Bell, Offer Flowers and Blow Conch',
    'Begin Aarti: circling flame, bell rhythm and opening verse',
    'Devanagari, transliteration and translation',
    'Sound generated in the browser, nothing recorded',
  ],
  appCategory: 'LifestyleApplication',
  topic: { name: 'Puja', sameAs: 'https://en.wikipedia.org/wiki/Puja_(Hinduism)' },
  aliases: ['Online Puja', 'Online Aarti', 'Virtual Temple', 'Digital Diya'],
  frame: 'tall',
  keywords: { primary: 'virtual puja', secondary: ['online puja', 'online aarti', 'virtual temple', 'digital diya', 'how to do aarti at home'] },
};

export default content;
