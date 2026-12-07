/**
 * Every static post, by slug, in the order they were added. A post is the file posts/<slug>.ts plus
 * its line here; both the full list (./index.ts) and the list records (./meta.ts) are built from it.
 *
 * The order matters: posts published on the same day are listed in this order, so a new post goes at
 * the end. A slug must never be "category": it would collide with the /blog/category/:categoryId route.
 */
export const POST_SLUGS: readonly string[] = [
  'life-path-number-guide-2026',
  'loshu-grid-explained',
  'numerology-compatibility-life-path',
  'vedic-vs-western-astrology',
  'nakshatras-explained-27-lunar-mansions',
  'seven-chakras-beginners-guide',
  'panchang-101-tithi-nakshatra',
  'start-daily-spiritual-practice-sadhana',
  'ekadashi-fasting-guide',
  'pranayama-for-beginners',
  'mobile-number-numerology',
  'chaldean-numerology-explained',
  'navagraha-nine-planets-guide',
  'daily-card-contemplation-ritual',
  'what-is-a-yantra-sacred-geometry',
  'what-are-biorhythms-explained',
  'vastu-shastra-basics',
  'urdhvaretas-brahmacharya-yogic-view',
  'seven-chakras-chart-colors-symbols-mantras',
  'how-to-calculate-master-number',
  'all-7-chakras-functions-blockages-healing',
  'what-is-a-chakra-meaning-origin',
  'chakras-subtle-body-prana-flow',
  '7-chakras-daily-balancing-practice',
  'what-are-chakras-used-for-benefits-myths',
  'vedic-chakras-jyotish-navagraha-connection',
  'navagraha-remedies-mantras-gemstones-rituals',
  'how-to-calculate-biorhythm-cycles',
  'biorhythm-compatibility-between-two-people',
  'chakra-meditation-guided-script-seven-centers',
  'chakra-visualization-meditation-techniques',
  'best-time-to-meditate-morning-vs-evening',
  'chakra-sound-healing-solfeggio-frequencies',
  'walking-meditation-root-chakra-grounding',
];
