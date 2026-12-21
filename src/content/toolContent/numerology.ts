import type { ToolContent } from '@/types/tool.types';

const content: ToolContent = {
  slug: 'numerology',
  lastReviewed: '2026-12-20',
  lede: 'Enter your date of birth, and a name and mobile number if you like, for your Lo Shu grid, your Mulank, Bhagyank and Kua, your Life Path and name numbers, missing numbers with remedies, marriage years and the years ahead. Free, with every step of the working shown.',
  toolHeading: 'Calculate your numerology numbers',
  about: {
    heading: 'One calculator for both numerology traditions',
    paragraphs: [
      'Numerology has more than one school, and they do not use the same tables. Western numerology follows the Pythagorean letter values, in which the alphabet runs 1 to 9 three times over. Indian practice reads the date of birth through the Lo Shu square and names through the older Chaldean values, in which no letter is worth 9. This calculator works out all three and labels every number with its system.',
      'The Lo Shu is a 3×3 square of the numbers 1 to 9 whose rows, columns and diagonals each add up to 15. In India each number has a fixed cell and a ruling planet, and the digits of a date of birth are written into their cells. Three filled cells in a line make a plane or a yog.',
    ],
  },
  howToUse: {
    heading: 'How to use the numerology calculator',
    steps: [
      { name: 'Choose your date of birth', text: 'Pick the day, month and year. It is the only thing you must give, and an impossible date is refused. Gender is optional and used only for the Kua number.' },
      { name: 'Add a name and a mobile number if you like', text: 'Use the name you go by, in English letters. With no name, the Core numbers tab shows the date-based numbers and asks for one.' },
      { name: 'Select Show my numbers', text: 'Read the tabs from Summary to Reference, then print the report or copy the link. A link carries the date and gender, never a name or number.' },
    ],
  },
  howToRead: {
    heading: 'How to read your numerology report',
    items: [
      { term: 'Mulank and Bhagyank', text: 'The Mulank (Driver) comes from the day of birth and is read as your everyday nature, the Bhagyank (Conductor) from the whole date as the direction your life takes.' },
      { term: 'Life Path', text: 'The Western reading of the whole date, kept as 11, 22 or 33, read as the main theme of a life. Birthday and Maturity numbers sit beside it.' },
      { term: 'Expression, Soul Urge and Personality', text: 'From all the letters, the vowels and the consonants: abilities, private wants and the first impression you give.' },
      { term: 'Karmic debts and lessons', text: 'A debt is a total of 13, 14, 16 or 19 behind one of your numbers, read as steady work, moderation, humility and interdependence. A lesson is a number from 1 to 9 that no letter of your name carries.' },
      { term: 'The further name numbers', text: 'Hidden Passion is the number most letters carry; Subconscious Self counts how many of the nine your name has. Balance, Rational Thought, Cornerstone, Capstone and First Vowel come from initials and first name; Planes of Expression sort letters into four kinds.' },
      { term: 'Repeated and missing numbers', text: 'Two of a number is often a strength, four or more something to balance. An empty cell is a quality tradition says you build through effort.' },
      { term: 'Planes and Raj Yogs', text: 'Rows are the mental, emotional and practical planes, columns the thought, will and action planes, and the diagonals the Golden (4-5-6) and Silver (2-5-8) Raj Yogs. A complete line is drawn as an arrow.' },
      { term: 'Career, money, love and health', text: 'Career, relationships and health each have five numbers the tradition links with them; money is read through 5 and 6. Each gap gets one step.' },
      { term: 'Years ahead and marriage years', text: 'Maha Dasha runs for years, Antar Dasha from birthday to birthday and Pratyantar Dasha for weeks; their numbers join the grid while they last. A year’s Vivah Mulank marks marriage years in gold when it suits your Mulank.' },
      { term: 'Remedies', text: 'Each missing number gets daily habits, an offering, colours, a gift and a home direction; a number held often gets balancing customs.' },
      { term: 'Name, mobile number and lucky tips', text: 'The name’s Chaldean total is checked against the totals that suit your Mulank and Bhagyank pair, and the mobile number gets a fit level. The pair also gets lucky numbers, dates and colours, and the Kua four directions.' },
    ],
  },
  method: {
    heading: 'How this numerology calculator works',
    anchor: 'numerology-western',
    paragraphs: [
      'Name numbers are worked out word by word: each word is added down first, keeping 11, 22 and 33, and the results are then added together. The vowels are A, E, I, O and U, and Y is always a consonant, so a name with no vowels has no Soul Urge. Rational Thought and the first-name letters use the first word, so put your given name first. The Chaldean name number uses Cheiro’s letter values.',
      'Teachers fill the grid differently, so here is what this page does. It writes every non-zero digit of the day, month and four-digit year, adds the Bhagyank and the Kua as extra entries, and adds the Mulank unless the birth day is a single digit or ends in zero. The Kua uses the calendar year of birth, and a Kua of 5 is read as 2 for a man and 8 for a woman. If another calculator differs in a cell, one of these rules is why.',
      'Maha Dasha begins at birth with the Mulank, and each number runs for as many years as its value. Antar Dasha adds the birth day, birth month, last two digits of the year and the weekday number of that year’s birthday. The life areas are this page’s own way of reading the square; a dasha year’s tone uses the friendship table of the Brihat Parashara Hora Shastra.',
      'Marriage years, money through 5 and 6, the care for several 7s and the pair tables come from a lineage teaching passed to VediCosmic’s founder by a spiritual guru, used as taught.',
    ],
    example: 'For John Smith, JOHN is 1 + 6 + 8 + 5 = 20, which reduces to 2, and SMITH is 1 + 4 + 9 + 2 + 8 = 24, which reduces to 6. The Expression number is 2 + 6 = 8. The vowels O and I give 6 + 9 = 15, so the Soul Urge is 6. For a woman born on 15 August 1990 the date digits are 1, 5, 8, 1, 9, 9. The Driver is 6 and the Conductor is 6. The year adds to 1, and 4 + 1 = 5, which is read as Kua 8. So 2, 3, 4 and 7 are missing.',
    limits: [
      'Both letter systems are defined for English letters only, so type a name in English letters.',
      'Numerology is a tradition, not a science. The readings describe what the tradition associates with a number; they are not predictions.',
      'No classical text judges years from a Lo Shu grid, and the lineage teachings are not classical either. The health reading covers habits and energy only.',
      'Births from 1 January to 3 February may get another Kua from feng shui teachers who count the Chinese solar year; the page says when.',
    ],
  },
  faq: {
    heading: 'Numerology calculator: questions people ask',
    items: [
      { id: 'num-system', header: 'Which numerology system does this calculator use?', body: 'All three, each number labelled. Life Path, Expression, Soul Urge and Personality are Western (Pythagorean); the Mulank, Bhagyank, Kua and grid are the Indian Lo Shu method; the name number is Chaldean.' },
      { id: 'num-loshu-how', header: 'How is the Lo Shu grid calculated from a date of birth?', body: 'Write the digits of the day, month and year, drop any zeros, and place each digit in its fixed cell: 4, 9, 2 on top, 3, 5, 7 in the middle, 8, 1, 6 at the bottom. The calculator then adds your Bhagyank and Kua, and your Mulank unless the birth day is a single digit or ends in zero.' },
      { id: 'num-driver', header: 'How do I find my Mulank and Bhagyank?', body: 'The Mulank, also called the Driver, is the day of birth added down to one digit. The Bhagyank, also called the Conductor, is every digit of the full date added down to one digit. Someone born on 23 November 1990 has Driver 5 (2 + 3) and Conductor 8.' },
      { id: 'num-missing', header: 'What does a missing number in the Lo Shu grid mean, and what are the remedies?', body: 'Its cell is empty because your date and added numbers lack it. Tradition reads it as a quality to develop on purpose, not a defect, and gives daily habits and customs for each. The stone linked with each planet is named, never recommended.' },
      { id: 'num-marriage', header: 'Can numerology show which years favour marriage?', body: 'This page uses the Vivah Mulank. Born on 1 January 2001, the Mulank is 1 and the Mulank Maha 1 + 1 = 2. For 2027, 2027 + 2 = 2029, which adds down to 4. That suits Mulank 1, so 2027 is an opening, not a promise.' },
      { id: 'num-life-path', header: 'How is the Life Path number worked out, and how does it differ from the Mulank?', body: 'Add the month, the day and the year each down to one digit, then add those three, keeping 11, 22 and 33. The Mulank uses the day alone, and the Bhagyank adds every digit once, so it often differs.' },
      { id: 'num-name', header: 'Should I use my full legal name or the name I use daily?', body: 'Western numerologists usually take the full birth name, Indian numerologists the name a person is called by. Try both; the working is shown either way.' },
    ],
  },
  relatedTools: [
    { slug: 'life-path', why: 'Add personal day and month and the four pinnacles and challenges.' },
    { slug: 'chaldean', why: 'Compare two spellings of a name letter by letter.' },
    { slug: 'mobile-numerology', why: 'Read a phone number pair by pair against your numbers.' },
    { slug: 'biorhythm', why: 'Chart the same birth date as three fixed cycles, a popular theory.' },
  ],
  features: [
    'Lo Shu grid with arrows, Mulank, Bhagyank and Kua',
    'Western core numbers, karmic debts and name numbers',
    'Career, money, love and health, with remedies for every missing number',
    'Marriage years by the Vivah Mulank, and the dasha years ahead',
    'Name and mobile number fit, and lucky numbers and dates for your pair',
    'A printable report and a link to share the result',
  ],
  appCategory: 'LifestyleApplication',
  topic: { name: 'Numerology', sameAs: 'https://en.wikipedia.org/wiki/Numerology' },
  aliases: ['Lo Shu Grid Calculator', 'Loshu Grid Calculator', 'Name Numerology Calculator', 'Mulank and Bhagyank Calculator', 'Numerology Report'],
  frame: 'compact',
  keywords: {
    primary: 'numerology calculator',
    secondary: ['lo shu grid calculator', 'lo shu grid by date of birth', 'numerology by date of birth and name', 'mulank and bhagyank calculator', 'missing numbers in lo shu grid', 'marriage year by numerology', 'life path number', 'name number', 'expression number', 'soul urge number'],
  },
};

export default content;
