import type { ToolContent } from '@/types/tool.types';

const content: ToolContent = {
  slug: 'kundali-matching',
  lastReviewed: '2026-12-20',
  lede: 'Match two Moon charts by the classical 36-point Ashtakoota method. Enter each person’s date, time and place of birth, or choose the Moon sign and birth star directly. You get the score out of 36, all eight kootas with their working, and the doshas with the exceptions the tradition lists.',
  toolHeading: 'Match two Moon charts',
  about: {
    heading: 'What kundali matching is',
    paragraphs: [
      'Kundali matching compares the birth charts of two people who may marry. It goes by several names: kundli milan (कुंडली मिलान), gun or guna milan, meaning matching of points, and Ashtakoot or Ashtakoota, meaning eight factors. The method used across North India reads only the Moon in each chart: its sign, called the rashi, and its nakshatra, the birth star. Eight factors, the kootas, are scored and added to a total out of 36.',
      'The kootas carry one to eight points each, in this order: Varna 1, Vashya 2, Tara 3, Yoni 4, Graha Maitri 5, Gana 6, Bhakoot 7 and Nadi 8.',
      'A score of 18 is the benchmark almost every publisher quotes. It is a custom, not a scripture. This page shows the number and the working, and leaves the reading to you and your astrologer.',
    ],
  },
  howToUse: {
    heading: 'How to match two charts',
    steps: [
      { name: 'Enter the groom', text: 'Give the date, time and place of birth. If you do not know the time, tick the box, or choose the Moon sign and birth star from an existing kundli. A name is optional and only labels the report: the match is made from the Moon at birth.' },
      { name: 'Enter the bride', text: 'Do the same for the second person. The tradition counts Varna and Gana from the groom and the bride, so put each in the right box, or press the swap button.' },
      { name: 'Match the charts', text: 'The page works out each Moon, then scores the eight kootas.' },
      { name: 'Read the working', text: 'Open any koota to see what it compares, the two values, and how the points were reached.' },
    ],
  },
  howToRead: {
    heading: 'How to read the result',
    items: [
      { term: 'The score', text: 'The total out of 36, shown as a number and a bar. A label says only where it sits against the 18-point benchmark. It does not say how the relationship will go.' },
      { term: 'The two Moons', text: 'The sign and birth star found for each person.' },
      { term: 'Koota rows', text: 'Each row gives the points won out of the most possible, and the groom’s and the bride’s value. Opening it shows what is compared and the working. The Nadi and Bhakoot rows start open, because they carry the most points.' },
      { term: 'Nadi dosha', text: 'Marked when both birth stars share a nadi, which scores 0 of 8. The tradition lists exceptions, and the page shows whether each one holds.' },
      { term: 'Bhakoot dosha', text: 'Marked when the Moon signs stand 2 and 12, 5 and 9, or 6 and 8 apart, which scores 0 of 7. It lists its own exceptions, such as signs with the same lord.' },
    ],
  },
  method: {
    heading: 'How the tables and the Moon are worked out',
    paragraphs: [
      'The Moon’s position comes from the Astronomy Engine library, converted to the sidereal zodiac with the Lahiri ayanamsa. The birth time is read in the birth place’s own time zone, by the rules in force on that date. When the Moon is near the edge of a sign or star, or the birth time is unknown and the Moon changes sign or star that day, the page says so.',
      'The kootas use the North-Indian tables that most panchang publishers print. Varna comes from the element of the sign, Vashya from five groups with Dhanu and Makara split at 15 degrees, and Graha Maitri from the natural friendship of the sign lords.',
      'Publishers disagree in places, and the working notes it. The Vashya table has a few cells that differ between sites. Gana is printed in two directions, so the page names the one it follows and shows what the other would give. This page keeps the plain score and lists exceptions beside it.',
    ],
    example: 'Take a groom with Moon in Tula and the star Swati, and a bride with Moon in Mithuna and the star Mrigashira. Varna 1, Vashya 2, Tara 3, Yoni 1, Graha Maitri 5, Gana 6, Bhakoot 0 and Nadi 8 give 26 of 36. Tula and Mithuna stand 5 and 9 apart, so Bhakoot is marked, and their lords, Venus and Mercury, are friends.',
    limits: [
      'Only the Moon is compared. Mars, the Lagna, the dashas and the divisional charts are not read.',
      'Manglik dosha is not checked here.',
      'A birth time a few minutes out can move the Moon into another star, and then several kootas change.',
      'The score is a traditional count, not a measure of a relationship.',
    ],
  },
  faq: {
    heading: 'Kundli milan: questions people ask',
    items: [
      { id: 'km-how-many', header: 'How many gunas should match for marriage?', body: 'Most publishers treat 18 of 36 as the usual minimum, and many families look for 25 or more. That is custom, not scripture. The tradition also gives Nadi and Bhakoot more weight than the total, so a high score with a marked Nadi is read with care. Use the number as one input among several.' },
      { id: 'km-nadi', header: 'What is Nadi dosha, and does it end a match?', body: 'It is marked when both birth stars belong to the same nadi, Aadi, Madhya or Antya, and the koota then scores 0 of 8. The tradition lists exceptions, such as the same star in different signs. Whether a family accepts them is its own decision, so ask an astrologer you trust.' },
      { id: 'km-no-time', header: 'Can I match kundlis without a birth time?', body: 'Partly. The Moon moves through a star in about a day, so a date alone often fixes the sign and star, and often does not. This page checks whether the Moon changes sign or star on that date and warns you when it does. If you know the Moon sign and star from an old kundli, choose them directly.' },
      { id: 'km-bhakoot', header: 'What is Bhakoot dosha and which exceptions are listed?', body: 'Bhakoot compares the two Moon signs. If they stand 2 and 12, 5 and 9, or 6 and 8 apart, the koota scores 0 of 7. Texts list exceptions, mainly signs that share a lord or whose lords are friends. Some texts accept only mutual friends for the 6 and 8 pairing.' },
      { id: 'km-different-scores', header: 'Why do two kundli milan sites give different scores?', body: 'Because the published tables differ. Vashya has a few cells that vary, Gana is printed with the groom or the bride on the rows, Graha Maitri has two point scales, and some sites add points back when a dosha has an exception. Check which tables a site uses before comparing totals.' },
      { id: 'km-name', header: 'Can I match kundali by name only?', body: 'Not on this page. The names you type are optional and only label the report. The match is made from each Moon’s sign and birth star, which come from the date, time and place of birth or from a sign and star you choose. Some sites guess a star from the first letter of a name; this page does not.' },
      { id: 'km-low-score', header: 'Does a low guna score mean a marriage will not work?', body: 'No. The score counts eight traditional factors from the Moon alone and says nothing about how two people will get on. Many families read a low total beside the rest of both charts. Treat it as a point to discuss with an astrologer, not a verdict.' },
    ],
  },
  relatedTools: [
    { slug: 'astrology', why: 'Make the full kundli for either partner, with Lagna, grahas and dashas.' },
    { slug: 'nakshatra', why: 'Find a birth star and its pada before entering it here.' },
    { slug: 'panchang', why: 'Check the tithi and nakshatra of a day when picking a date.' },
    { slug: 'life-path', why: 'Compare the same two dates of birth through numerology instead.' },
  ],
  features: [
    'Score out of 36 across the eight kootas',
    'Birth details or a chosen Moon sign and star',
    'Working shown for every koota',
    'Nadi and Bhakoot doshas with the exceptions the tradition lists',
    'Moon positions calculated on your device',
  ],
  appCategory: 'LifestyleApplication',
  table: {
    caption: 'How this page labels a score out of 36',
    head: ['Score', 'Label shown'],
    rows: [
      ['17.5 or less', 'Below the traditional 18-point mark'],
      ['18 to 24.5', 'At or above the traditional 18-point mark'],
      ['25 to 32.5', 'Well above the 18-point mark'],
      ['33 to 36', 'In the highest band'],
    ],
    note: 'Scores move in steps of half a point. The labels describe the number only; 18 is the benchmark most publishers quote, and they differ on the higher bands.',
  },
  topic: { name: 'Kundli matching', sameAs: 'https://en.wikipedia.org/wiki/Astrological_compatibility' },
  aliases: ['Kundli Milan', 'Kundali Milan', 'Gun Milan', 'Guna Milan', 'Ashtakoot Milan', 'Ashtakoota Matching', '36 Guna Matching'],
  frame: 'tall',
  keywords: {
    primary: 'kundali matching',
    secondary: ['kundli milan', 'gun milan', 'ashtakoot milan', '36 guna', 'horoscope matching by date of birth'],
  },
};

export default content;
