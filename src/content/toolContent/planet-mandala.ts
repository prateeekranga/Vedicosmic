import type { ToolContent } from '@/types/tool.types';

const content: ToolContent = {
  slug: 'planet-mandala',
  lastReviewed: '2026-12-06',
  lede: 'Spin a mandala of the nine grahas of Vedic astrology, with the Sun at the centre, and select any graha to read its Sanskrit name, its weekday and its traditional meaning. The orbits are drawn for illustration and do not show where the planets are today.',
  toolHeading: 'Turn the mandala, choose a graha',
  about: {
    heading: 'What the Navagraha are',
    paragraphs: [
      'The Navagraha are the nine grahas of Vedic astrology: the Sun, the Moon, Mars, Mercury, Jupiter, Venus, Saturn and the two lunar nodes, Rahu and Ketu. Graha comes from a Sanskrit root meaning to seize or grasp, and navagraha means simply “nine grahas”. In Jyotish a graha is any body or point whose influence is read in a birth chart.',
      'Seven of the nine are bodies you can see in the sky. Rahu and Ketu are not bodies. They are the two points where the Moon’s path crosses the Sun’s apparent path, always exactly opposite each other, and eclipses happen near them. Tradition personifies both as shadow grahas.',
      'Each graha has a Sanskrit name, a colour and a set of themes, and the seven visible ones also rule a day of the week. Jyotish uses them to read the signs, houses and periods of a chart. This page gives only the reference layer: who each graha is and what it traditionally signifies.',
    ],
  },
  howToUse: {
    heading: 'How to use the Navagraha mandala',
    steps: [
      { name: 'Watch the mandala', text: 'The Sun sits at the centre and eight grahas circle it on tilted orbits, while the whole figure turns slowly by itself.' },
      { name: 'Drag to rotate', text: 'Press and drag sideways to spin the figure as far round as you like. The slow turn pauses while you drag and resumes when you let go.' },
      { name: 'Select a graha', text: 'Tap or click a planet, or the Sun, or move to one with the Tab key and press Enter. The panel shows its name, Sanskrit name, weekday and meaning, beside the mandala on a wide screen and below it on a phone.' },
      { name: 'Compare the nine', text: 'Select each in turn to see how the themes differ. On a computer, pointing at a planet also writes its name beside it.' },
    ],
  },
  howToRead: {
    heading: 'How to read each graha',
    items: [
      { term: 'Surya, the Sun', text: 'Rules Sunday. Signifies the soul, vitality and the father, with confidence, authority and the radiant core of the self.' },
      { term: 'Chandra, the Moon', text: 'Rules Monday. Signifies the mind, emotions and the mother, with memory, feeling and the tides of the inner world.' },
      { term: 'Mangala, Mars', text: 'Rules Tuesday. Signifies energy, courage and drive, with action, conflict, property and physical vitality.' },
      { term: 'Budha, Mercury', text: 'Rules Wednesday. Signifies intellect and communication, with speech, commerce, learning and quick analytical reasoning.' },
      { term: 'Guru, Jupiter', text: 'Rules Thursday. Signifies wisdom, expansion and grace, with knowledge, dharma, fortune and the teacher.' },
      { term: 'Shukra, Venus', text: 'Rules Friday. Signifies love, beauty and pleasure, with relationships, art, luxury and the sweetness of life.' },
      { term: 'Shani, Saturn', text: 'Rules Saturday. Signifies discipline, time and karma, with structure, endurance, limitation and hard-won maturity.' },
      { term: 'Rahu, the North Node', text: 'Has no weekday and is labelled the North Node. A shadow node of ambition and obsession: innovation, foreign things and worldly desire.' },
      { term: 'Ketu, the South Node', text: 'Has no weekday and is labelled the South Node. A shadow node of detachment and moksha: past karma, intuition and spiritual liberation.' },
    ],
  },
  method: {
    heading: 'How the mandala is drawn',
    paragraphs: [
      'The mandala is an animation, not a calculation. Each planet sits on its own tilted ellipse and advances by a fixed angle every second, the two nodes in the opposite direction, and dragging only turns the whole picture. Orbit sizes and speeds were chosen so that the nine are easy to tell apart. They are not scaled to real distances or real orbital periods.',
      'The nine entries are a fixed reference list kept in the page, each with a Sanskrit name, a colour, a weekday or node label and a one-line meaning. Nothing is worked out from a date or a place, and nothing is saved on your device.',
    ],
    limits: [
      'The positions on screen are illustrative. The mandala does not show where the grahas are in the sky today, or where they were at your birth.',
      'Rahu and Ketu are drawn as bodies on one shared orbit, opposite each other, and they turn the opposite way to the planets, as the mean nodes travel backwards through the zodiac in the sky. The speeds are still invented.',
      'The one-line meanings are traditional themes in short form. Astrologers weigh them differently, and none of them is a prediction.',
    ],
  },
  faq: {
    heading: 'Navagraha: questions people ask',
    items: [
      { id: 'ng-nine', header: 'What are the nine planets in Vedic astrology?', body: 'They are Surya (Sun), Chandra (Moon), Mangala (Mars), Budha (Mercury), Guru (Jupiter), Shukra (Venus), Shani (Saturn), Rahu and Ketu. The first seven are visible bodies and the last two are the Moon’s nodes. Uranus, Neptune and Pluto are not part of the classical set.' },
      { id: 'ng-days', header: 'Which graha rules which day of the week?', body: 'Sunday belongs to the Sun, Monday to the Moon, Tuesday to Mars, Wednesday to Mercury, Thursday to Jupiter, Friday to Venus and Saturday to Saturn. The Sanskrit weekday names carry the same links, for example Mangalavara for Tuesday and Shanivara for Saturday.' },
      { id: 'ng-nodes', header: 'Why do Rahu and Ketu have no weekday?', body: 'Because the weekday scheme counts only the seven visible bodies, and the nodes are points rather than bodies. This page labels Rahu the North Node and Ketu the South Node instead. Rahu also gives its name to Rahu Kaal, a part of each day that the panchang page lists.' },
      { id: 'ng-sunmoon', header: 'Why are the Sun and Moon called planets in Vedic astrology?', body: 'Because graha is a wider word than the English planet. It covers any body or point whose influence is read in a chart, so the Sun, the Moon and the two nodes count beside the five true planets. Jyotish also takes the Earth-centred view, in which the Sun and Moon move against the stars.' },
      { id: 'ng-today', header: 'Does the mandala show where the planets are today?', body: 'No. The positions are an animation chosen for clarity, and the speeds are not to scale. The kundli page calculates a real chart, with each graha in its sign for a date, time and place that you enter, and the panchang page shows the Moon for any day.' },
      { id: 'ng-source', header: 'Where do the meanings of the grahas come from?', body: 'From tradition, in short form. Classical Sanskrit texts on Jyotish, such as the Brihat Parashara Hora Shastra, describe each graha at length, and astrologers differ in emphasis. The lines on this page are a first orientation, not a reading of your chart and not a forecast.' },
    ],
  },
  relatedTools: [
    { slug: 'astrology', why: 'Make a kundli to see where each graha stood at your birth.' },
    { slug: 'planetary-hours', why: 'See how the seven visible grahas rule the hours of each day.' },
    { slug: 'nakshatra', why: 'Find the lunar mansion the Moon was in when you were born.' },
    { slug: 'panchang', why: 'Check today’s tithi, nakshatra and Rahu Kaal for any city.' },
  ],
  features: [
    'Interactive mandala with the Sun at the centre',
    'Drag to spin through a full 360 degrees',
    'Nine grahas with Sanskrit name, weekday and meaning',
    'Labelled as illustrative, not live planetary positions',
  ],
  appCategory: 'ReferenceApplication',
  topic: { name: 'Navagraha', sameAs: 'https://en.wikipedia.org/wiki/Navagraha' },
  aliases: ['Nine Planets of Vedic Astrology', 'Navagraha Mandala', 'Nine Grahas'],
  frame: 'tall',
  keywords: { primary: 'navagraha', secondary: ['nine planets in Vedic astrology', 'navagraha names', 'graha meanings', 'Surya Chandra Mangal Budh Guru Shukra Shani Rahu Ketu', 'navagraha and days of the week'] },
};

export default content;
