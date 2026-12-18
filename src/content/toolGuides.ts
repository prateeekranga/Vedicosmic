/**
 * Guides linked from each tool page: tool slug -> the articles that name it in `relatedToolSlugs`,
 * in the blog's own order. Kept as a small table so a tool page does not have to download every
 * article to list a few titles. tests/toolContent.test.ts fails if this drifts from the articles.
 */
export interface ToolGuide { slug: string; title: string }

export const TOOL_GUIDES: Record<string, ToolGuide[]> = {
  'life-path': [
    { slug: 'life-path-number-guide-2026', title: 'Life Path Number: How to Calculate It and What Each Number Means' },
    { slug: 'numerology-compatibility-life-path', title: 'Numerology Compatibility: How Life Path Numbers Affect Relationships' },
    { slug: 'how-to-calculate-master-number', title: 'How to Calculate a Master Number in Numerology (Step-by-Step)' },
    { slug: 'personal-year-number-2027', title: 'Personal Year Number 2027: How to Calculate It, Plus Personal Month and Day' },
  ],
  numerology: [
    { slug: 'life-path-number-guide-2026', title: 'Life Path Number: How to Calculate It and What Each Number Means' },
    { slug: 'how-to-calculate-master-number', title: 'How to Calculate a Master Number in Numerology (Step-by-Step)' },
    { slug: 'name-numerology-expression-number', title: 'Name Numerology: Expression, Soul Urge and Personality Numbers, Pythagorean and Chaldean' },
    { slug: 'personal-year-number-2027', title: 'Personal Year Number 2027: How to Calculate It, Plus Personal Month and Day' },
  ],
  'loshu-grid': [
    { slug: 'loshu-grid-explained', title: 'Lo Shu Grid Explained: Reading Your Birth-Date Magic Square' },
  ],
  'kundali-matching': [
    { slug: 'numerology-compatibility-life-path', title: 'Numerology Compatibility: How Life Path Numbers Affect Relationships' },
    { slug: 'guna-milan-ashtakoot-explained', title: 'Guna Milan Explained: The 36 Points of Ashtakoot Milan' },
    { slug: 'manglik-dosha-explained', title: 'Manglik Dosha Explained: Meaning, Houses and Cancellation' },
  ],
  astrology: [
    { slug: 'vedic-vs-western-astrology', title: 'Vedic vs Western Astrology: Why Your Moon Sign Might Be Different' },
    { slug: 'vedic-chakras-jyotish-navagraha-connection', title: 'Vedic Chakras: How the Chakra System Connects to Jyotish and the Navagraha' },
    { slug: 'vimshottari-dasha-explained', title: 'Vimshottari Dasha Explained: Mahadasha Order, Years and Balance' },
    { slug: '12-houses-in-vedic-astrology', title: '12 Houses in Vedic Astrology: Bhavas, Meanings and Groups' },
    { slug: 'manglik-dosha-explained', title: 'Manglik Dosha Explained: Meaning, Houses and Cancellation' },
    { slug: 'sade-sati-explained', title: 'Shani Sade Sati Explained: Phases, Dates, Dhaiya and Remedies' },
    { slug: 'lagna-ascendant-vedic-astrology', title: 'Lagna (Ascendant) in Vedic Astrology: Meaning and Why Birth Time Matters' },
  ],
  nakshatra: [
    { slug: 'nakshatras-explained-27-lunar-mansions', title: 'Nakshatras Explained: The 27 Lunar Mansions of Vedic Astrology' },
    { slug: 'guna-milan-ashtakoot-explained', title: 'Guna Milan Explained: The 36 Points of Ashtakoot Milan' },
    { slug: 'vimshottari-dasha-explained', title: 'Vimshottari Dasha Explained: Mahadasha Order, Years and Balance' },
    { slug: 'sade-sati-explained', title: 'Shani Sade Sati Explained: Phases, Dates, Dhaiya and Remedies' },
    { slug: 'lagna-ascendant-vedic-astrology', title: 'Lagna (Ascendant) in Vedic Astrology: Meaning and Why Birth Time Matters' },
  ],
  'chakra-assessment': [
    { slug: 'seven-chakras-beginners-guide', title: 'The 7 Chakras: A Beginner\'s Guide to Your Body\'s Energy Centres' },
    { slug: 'seven-chakras-chart-colors-symbols-mantras', title: 'The 7 Chakras Chart: Colours, Symbols, Mantras & Meanings' },
    { slug: 'all-7-chakras-functions-blockages-healing', title: 'Chakra Blockages: Signs and Traditional Practices for Each of the 7' },
    { slug: 'what-is-a-chakra-meaning-origin', title: 'What Is a Chakra? Meaning, Origin & How the System Developed' },
    { slug: 'chakras-subtle-body-prana-flow', title: 'The Chakras and the Subtle Body: How Prana Flows Through You' },
    { slug: '7-chakras-daily-balancing-practice', title: 'A Simple Daily Practice to Balance All 7 Chakras' },
    { slug: 'what-are-chakras-used-for-benefits-myths', title: 'What Are Chakras Used For? Benefits, Myths & Misconceptions' },
    { slug: 'vedic-chakras-jyotish-navagraha-connection', title: 'Vedic Chakras: How the Chakra System Connects to Jyotish and the Navagraha' },
    { slug: 'chakra-meditation-guided-script-seven-centers', title: 'Chakra Meditation for Beginners: A Guided Script for All 7 Centres' },
    { slug: 'chakra-visualization-meditation-techniques', title: 'How to Meditate on Your Chakras: Visualisation Techniques for Each Centre' },
    { slug: 'walking-meditation-root-chakra-grounding', title: 'Walking Meditation and the Root Chakra: Grounding Practices Beyond Sitting' },
  ],
  crystals: [
    { slug: 'seven-chakras-beginners-guide', title: 'The 7 Chakras: A Beginner\'s Guide to Your Body\'s Energy Centres' },
    { slug: 'seven-chakras-chart-colors-symbols-mantras', title: 'The 7 Chakras Chart: Colours, Symbols, Mantras & Meanings' },
    { slug: 'all-7-chakras-functions-blockages-healing', title: 'Chakra Blockages: Signs and Traditional Practices for Each of the 7' },
    { slug: 'what-is-a-chakra-meaning-origin', title: 'What Is a Chakra? Meaning, Origin & How the System Developed' },
    { slug: 'what-are-chakras-used-for-benefits-myths', title: 'What Are Chakras Used For? Benefits, Myths & Misconceptions' },
    { slug: 'chakra-visualization-meditation-techniques', title: 'How to Meditate on Your Chakras: Visualisation Techniques for Each Centre' },
  ],
  kundalini: [
    { slug: 'seven-chakras-beginners-guide', title: 'The 7 Chakras: A Beginner\'s Guide to Your Body\'s Energy Centres' },
    { slug: 'seven-chakras-chart-colors-symbols-mantras', title: 'The 7 Chakras Chart: Colours, Symbols, Mantras & Meanings' },
    { slug: 'all-7-chakras-functions-blockages-healing', title: 'Chakra Blockages: Signs and Traditional Practices for Each of the 7' },
    { slug: 'what-is-a-chakra-meaning-origin', title: 'What Is a Chakra? Meaning, Origin & How the System Developed' },
    { slug: 'chakras-subtle-body-prana-flow', title: 'The Chakras and the Subtle Body: How Prana Flows Through You' },
    { slug: 'what-are-chakras-used-for-benefits-myths', title: 'What Are Chakras Used For? Benefits, Myths & Misconceptions' },
    { slug: 'chakra-meditation-guided-script-seven-centers', title: 'Chakra Meditation for Beginners: A Guided Script for All 7 Centres' },
    { slug: 'chakra-visualization-meditation-techniques', title: 'How to Meditate on Your Chakras: Visualisation Techniques for Each Centre' },
    { slug: 'walking-meditation-root-chakra-grounding', title: 'Walking Meditation and the Root Chakra: Grounding Practices Beyond Sitting' },
    { slug: 'trataka-candle-gazing-meditation', title: 'Trataka: Candle Gazing Meditation, Method, Timings and Cautions' },
    { slug: 'kundalini-awakening-safety-guide', title: 'Kundalini Awakening: What the Texts Say and How to Practise Safely' },
  ],
  panchang: [
    { slug: 'panchang-101-tithi-nakshatra', title: 'Panchang 101: Tithi, Nakshatra, Yoga & Karana Explained' },
    { slug: 'best-time-to-meditate-morning-vs-evening', title: 'Best Time to Meditate: Morning vs Evening Practice' },
    { slug: 'rahu-kaal-explained', title: 'Rahu Kaal Explained: Timings, Calculation and What to Avoid' },
    { slug: 'choghadiya-explained', title: 'Choghadiya Explained: Table, Meaning and How It Is Calculated' },
    { slug: 'brahma-muhurta-time-and-meaning', title: 'Brahma Muhurta: Time, Meaning and What to Do in It' },
    { slug: 'hindu-calendar-months-amanta-purnimanta', title: 'Hindu Calendar Months: Names, Amanta and Purnimanta, Adhik Maas' },
    { slug: 'pradosh-vrat-guide', title: 'Pradosh Vrat: Pradosh Kaal, Date Rules and How It Is Kept' },
    { slug: 'sankashti-chaturthi-guide', title: 'Sankashti Chaturthi: Moonrise Time, Date Rule and Angarki Chaturthi' },
    { slug: 'hora-planetary-hours-explained', title: 'Hora Explained: Planetary Hours, the Chaldean Order and the Weekday Names' },
    { slug: 'amavasya-purnima-guide', title: 'Amavasya and Purnima: New Moon and Full Moon Days, Dates for 2027 and Observances' },
    { slug: 'yoga-and-karana-in-panchang', title: 'Yoga and Karana in the Panchang: The Two Lesser-Known Limbs' },
  ],
  'vrat-calendar': [
    { slug: 'panchang-101-tithi-nakshatra', title: 'Panchang 101: Tithi, Nakshatra, Yoga & Karana Explained' },
    { slug: 'ekadashi-fasting-guide', title: 'Ekadashi Fasting Guide: Dates, Rules & the Spiritual Meaning of Vrat' },
    { slug: 'hindu-calendar-months-amanta-purnimanta', title: 'Hindu Calendar Months: Names, Amanta and Purnimanta, Adhik Maas' },
    { slug: 'pradosh-vrat-guide', title: 'Pradosh Vrat: Pradosh Kaal, Date Rules and How It Is Kept' },
    { slug: 'sankashti-chaturthi-guide', title: 'Sankashti Chaturthi: Moonrise Time, Date Rule and Angarki Chaturthi' },
    { slug: 'amavasya-purnima-guide', title: 'Amavasya and Purnima: New Moon and Full Moon Days, Dates for 2027 and Observances' },
  ],
  'planetary-hours': [
    { slug: 'panchang-101-tithi-nakshatra', title: 'Panchang 101: Tithi, Nakshatra, Yoga & Karana Explained' },
    { slug: 'rahu-kaal-explained', title: 'Rahu Kaal Explained: Timings, Calculation and What to Avoid' },
    { slug: 'choghadiya-explained', title: 'Choghadiya Explained: Table, Meaning and How It Is Calculated' },
    { slug: 'hora-planetary-hours-explained', title: 'Hora Explained: Planetary Hours, the Chaldean Order and the Weekday Names' },
  ],
  sadhana: [
    { slug: 'start-daily-spiritual-practice-sadhana', title: 'How to Start a Daily Spiritual Practice (Sadhana) That Actually Sticks' },
    { slug: 'best-time-to-meditate-morning-vs-evening', title: 'Best Time to Meditate: Morning vs Evening Practice' },
    { slug: 'brahma-muhurta-time-and-meaning', title: 'Brahma Muhurta: Time, Meaning and What to Do in It' },
    { slug: 'trataka-candle-gazing-meditation', title: 'Trataka: Candle Gazing Meditation, Method, Timings and Cautions' },
    { slug: 'japa-mala-108-mantra-counting', title: 'Japa with a Mala: Why 108, How to Count and How Long a Round Takes' },
  ],
  'mantra-timer': [
    { slug: 'start-daily-spiritual-practice-sadhana', title: 'How to Start a Daily Spiritual Practice (Sadhana) That Actually Sticks' },
    { slug: '7-chakras-daily-balancing-practice', title: 'A Simple Daily Practice to Balance All 7 Chakras' },
    { slug: 'navagraha-remedies-mantras-gemstones-rituals', title: 'Navagraha Remedies: Mantras, Gemstones & Rituals for the 9 Planets' },
    { slug: 'chakra-meditation-guided-script-seven-centers', title: 'Chakra Meditation for Beginners: A Guided Script for All 7 Centres' },
    { slug: 'best-time-to-meditate-morning-vs-evening', title: 'Best Time to Meditate: Morning vs Evening Practice' },
    { slug: 'chakra-sound-healing-solfeggio-frequencies', title: 'Chakra Sound Healing: Do Solfeggio Frequencies Really Work?' },
    { slug: 'brahma-muhurta-time-and-meaning', title: 'Brahma Muhurta: Time, Meaning and What to Do in It' },
    { slug: 'japa-mala-108-mantra-counting', title: 'Japa with a Mala: Why 108, How to Count and How Long a Round Takes' },
  ],
  'puja-aarti': [
    { slug: 'ekadashi-fasting-guide', title: 'Ekadashi Fasting Guide: Dates, Rules & the Spiritual Meaning of Vrat' },
    { slug: 'navagraha-remedies-mantras-gemstones-rituals', title: 'Navagraha Remedies: Mantras, Gemstones & Rituals for the 9 Planets' },
  ],
  pranayama: [
    { slug: 'pranayama-for-beginners', title: 'Pranayama for Beginners: 5 Breathing Techniques to Calm Your Mind' },
    { slug: '7-chakras-daily-balancing-practice', title: 'A Simple Daily Practice to Balance All 7 Chakras' },
    { slug: 'walking-meditation-root-chakra-grounding', title: 'Walking Meditation and the Root Chakra: Grounding Practices Beyond Sitting' },
    { slug: 'trataka-candle-gazing-meditation', title: 'Trataka: Candle Gazing Meditation, Method, Timings and Cautions' },
    { slug: 'japa-mala-108-mantra-counting', title: 'Japa with a Mala: Why 108, How to Count and How Long a Round Takes' },
    { slug: 'kundalini-awakening-safety-guide', title: 'Kundalini Awakening: What the Texts Say and How to Practise Safely' },
  ],
  soundbath: [
    { slug: 'pranayama-for-beginners', title: 'Pranayama for Beginners: 5 Breathing Techniques to Calm Your Mind' },
    { slug: 'chakra-sound-healing-solfeggio-frequencies', title: 'Chakra Sound Healing: Do Solfeggio Frequencies Really Work?' },
  ],
  tratak: [
    { slug: 'pranayama-for-beginners', title: 'Pranayama for Beginners: 5 Breathing Techniques to Calm Your Mind' },
    { slug: 'trataka-candle-gazing-meditation', title: 'Trataka: Candle Gazing Meditation, Method, Timings and Cautions' },
  ],
  'mobile-numerology': [
    { slug: 'mobile-number-numerology', title: 'Mobile Number Numerology: Does Your Phone Number\'s Vibration Matter?' },
  ],
  chaldean: [
    { slug: 'chaldean-numerology-explained', title: 'Chaldean Numerology Explained: Letter Chart, Compound and Root Numbers' },
    { slug: 'name-numerology-expression-number', title: 'Name Numerology: Expression, Soul Urge and Personality Numbers, Pythagorean and Chaldean' },
  ],
  'planet-mandala': [
    { slug: 'navagraha-nine-planets-guide', title: 'The Navagraha: Meet the Nine Planets of Vedic Astrology' },
    { slug: 'vedic-chakras-jyotish-navagraha-connection', title: 'Vedic Chakras: How the Chakra System Connects to Jyotish and the Navagraha' },
    { slug: 'navagraha-remedies-mantras-gemstones-rituals', title: 'Navagraha Remedies: Mantras, Gemstones & Rituals for the 9 Planets' },
  ],
  tarot: [
    { slug: 'daily-card-contemplation-ritual', title: 'Daily Card Contemplation: A Simple Reflection Ritual for Beginners' },
  ],
  yantra: [
    { slug: 'what-is-a-yantra-sacred-geometry', title: 'What Is a Yantra? Sacred Geometry and the Math Behind the Sri Yantra' },
  ],
  biorhythm: [
    { slug: 'what-are-biorhythms-explained', title: 'What Are Biorhythms? Your Physical, Emotional & Intellectual Cycles' },
    { slug: 'how-to-calculate-biorhythm-cycles', title: 'How to Calculate Your Biorhythm Cycles: A Step-by-Step Guide' },
    { slug: 'biorhythm-compatibility-between-two-people', title: 'Biorhythm Compatibility: Comparing Cycles Between Two People' },
  ],
  vastu: [
    { slug: 'vastu-shastra-basics', title: 'Vastu Shastra Basics: The Best Direction for Every Room in Your Home' },
  ],
  urdhva: [
    { slug: 'urdhvaretas-brahmacharya-yogic-view', title: 'Ūrdhvaretas & Brahmacharya: The Yogic View of Sexual Energy and Willpower' },
  ],
  'chakra-frequency-player': [
    { slug: '7-chakras-daily-balancing-practice', title: 'A Simple Daily Practice to Balance All 7 Chakras' },
    { slug: 'chakra-meditation-guided-script-seven-centers', title: 'Chakra Meditation for Beginners: A Guided Script for All 7 Centres' },
    { slug: 'chakra-sound-healing-solfeggio-frequencies', title: 'Chakra Sound Healing: Do Solfeggio Frequencies Really Work?' },
  ],
};

/** Guides for one tool, capped for display. */
export function guidesFor(toolSlug: string, limit = 4): ToolGuide[] {
  return (TOOL_GUIDES[toolSlug] ?? []).slice(0, limit);
}
