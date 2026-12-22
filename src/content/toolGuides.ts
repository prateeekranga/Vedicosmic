/**
 * Guides linked from each tool page: tool slug -> the articles that name it in `relatedToolSlugs`,
 * in the blog's own order, as slugs. Kept as a small table so a tool page does not have to download every
 * article. Titles are read from the public list records (src/data/blog/meta.ts) when a page is made, so
 * a post scheduled for later (src/lib/blogSchedule.ts) has no title in any public script before its day. tests/toolContent.test.ts fails if this drifts from the articles.
 */
import { getBlogPostMeta } from '@/data/blog/meta';

export interface ToolGuide { slug: string; title: string }

export const TOOL_GUIDES: Record<string, string[]> = {
  'life-path': [
    'life-path-number-guide-2026',
    'numerology-compatibility-life-path',
    'how-to-calculate-master-number',
    'personal-year-number-2027',
  ],
  numerology: [
    'life-path-number-guide-2026',
    'loshu-grid-explained',
    'how-to-calculate-master-number',
    'name-numerology-expression-number',
    'personal-year-number-2027',
    'mulank-bhagyank-numerology',
  ],
  'kundali-matching': [
    'numerology-compatibility-life-path',
    'guna-milan-ashtakoot-explained',
    'manglik-dosha-explained',
  ],
  astrology: [
    'vedic-vs-western-astrology',
    'vedic-chakras-jyotish-navagraha-connection',
    'vimshottari-dasha-explained',
    '12-houses-in-vedic-astrology',
    'manglik-dosha-explained',
    'sade-sati-explained',
    'lagna-ascendant-vedic-astrology',
    'navamsa-d9-chart-explained',
    'eclipses-2027-grahan-sutak',
    'planet-transits-2027-gochar',
    'retrograde-planets-2027-vakri',
  ],
  nakshatra: [
    'nakshatras-explained-27-lunar-mansions',
    'guna-milan-ashtakoot-explained',
    'vimshottari-dasha-explained',
    'sade-sati-explained',
    'lagna-ascendant-vedic-astrology',
    'planet-transits-2027-gochar',
  ],
  'chakra-assessment': [
    'seven-chakras-beginners-guide',
    'seven-chakras-chart-colors-symbols-mantras',
    'all-7-chakras-functions-blockages-healing',
    'what-is-a-chakra-meaning-origin',
    'chakras-subtle-body-prana-flow',
    '7-chakras-daily-balancing-practice',
    'what-are-chakras-used-for-benefits-myths',
    'vedic-chakras-jyotish-navagraha-connection',
    'chakra-meditation-guided-script-seven-centers',
    'chakra-visualization-meditation-techniques',
    'walking-meditation-root-chakra-grounding',
    'bija-mantras-for-chakras',
    'tarot-major-arcana-meanings',
  ],
  crystals: [
    'seven-chakras-beginners-guide',
    'seven-chakras-chart-colors-symbols-mantras',
    'all-7-chakras-functions-blockages-healing',
    'what-is-a-chakra-meaning-origin',
    'what-are-chakras-used-for-benefits-myths',
    'chakra-visualization-meditation-techniques',
  ],
  kundalini: [
    'seven-chakras-beginners-guide',
    'seven-chakras-chart-colors-symbols-mantras',
    'all-7-chakras-functions-blockages-healing',
    'what-is-a-chakra-meaning-origin',
    'chakras-subtle-body-prana-flow',
    'what-are-chakras-used-for-benefits-myths',
    'chakra-meditation-guided-script-seven-centers',
    'chakra-visualization-meditation-techniques',
    'walking-meditation-root-chakra-grounding',
    'trataka-candle-gazing-meditation',
    'kundalini-awakening-safety-guide',
  ],
  panchang: [
    'panchang-101-tithi-nakshatra',
    'best-time-to-meditate-morning-vs-evening',
    'rahu-kaal-explained',
    'choghadiya-explained',
    'brahma-muhurta-time-and-meaning',
    'hindu-calendar-months-amanta-purnimanta',
    'pradosh-vrat-guide',
    'sankashti-chaturthi-guide',
    'hora-planetary-hours-explained',
    'amavasya-purnima-guide',
    'yoga-and-karana-in-panchang',
    'eclipses-2027-grahan-sutak',
    'makar-sankranti-2027-uttarayan',
    'muhurta-choosing-auspicious-time',
    'hindu-festivals-2027-dates',
    'maha-shivaratri-2027-nishita-kaal',
    'hindu-new-year-2027-ugadi-gudi-padwa',
    'holi-2027-holika-dahan-bhadra',
  ],
  'vrat-calendar': [
    'panchang-101-tithi-nakshatra',
    'ekadashi-fasting-guide',
    'hindu-calendar-months-amanta-purnimanta',
    'pradosh-vrat-guide',
    'sankashti-chaturthi-guide',
    'amavasya-purnima-guide',
    'hindu-festivals-2027-dates',
    'maha-shivaratri-2027-nishita-kaal',
    'hindu-new-year-2027-ugadi-gudi-padwa',
    'holi-2027-holika-dahan-bhadra',
  ],
  'planetary-hours': [
    'panchang-101-tithi-nakshatra',
    'rahu-kaal-explained',
    'choghadiya-explained',
    'hora-planetary-hours-explained',
    'muhurta-choosing-auspicious-time',
  ],
  sadhana: [
    'start-daily-spiritual-practice-sadhana',
    'best-time-to-meditate-morning-vs-evening',
    'brahma-muhurta-time-and-meaning',
    'trataka-candle-gazing-meditation',
    'japa-mala-108-mantra-counting',
    'tarot-major-arcana-meanings',
  ],
  'mantra-timer': [
    'start-daily-spiritual-practice-sadhana',
    '7-chakras-daily-balancing-practice',
    'navagraha-remedies-mantras-gemstones-rituals',
    'chakra-meditation-guided-script-seven-centers',
    'best-time-to-meditate-morning-vs-evening',
    'chakra-sound-healing-solfeggio-frequencies',
    'brahma-muhurta-time-and-meaning',
    'japa-mala-108-mantra-counting',
    'bija-mantras-for-chakras',
    'maha-shivaratri-2027-nishita-kaal',
  ],
  'puja-aarti': [
    'ekadashi-fasting-guide',
    'navagraha-remedies-mantras-gemstones-rituals',
  ],
  pranayama: [
    'pranayama-for-beginners',
    '7-chakras-daily-balancing-practice',
    'walking-meditation-root-chakra-grounding',
    'trataka-candle-gazing-meditation',
    'japa-mala-108-mantra-counting',
    'kundalini-awakening-safety-guide',
    'nadi-shodhana-alternate-nostril-breathing',
  ],
  soundbath: [
    'pranayama-for-beginners',
    'chakra-sound-healing-solfeggio-frequencies',
    'sound-bath-what-to-expect',
  ],
  tratak: [
    'pranayama-for-beginners',
    'trataka-candle-gazing-meditation',
  ],
  'mobile-numerology': [
    'mobile-number-numerology',
  ],
  chaldean: [
    'chaldean-numerology-explained',
    'name-numerology-expression-number',
  ],
  'planet-mandala': [
    'navagraha-nine-planets-guide',
    'vedic-chakras-jyotish-navagraha-connection',
    'navagraha-remedies-mantras-gemstones-rituals',
  ],
  tarot: [
    'daily-card-contemplation-ritual',
    'tarot-major-arcana-meanings',
  ],
  yantra: [
    'what-is-a-yantra-sacred-geometry',
  ],
  biorhythm: [
    'what-are-biorhythms-explained',
    'how-to-calculate-biorhythm-cycles',
    'biorhythm-compatibility-between-two-people',
  ],
  vastu: [
    'vastu-shastra-basics',
    'vastu-main-entrance-direction',
  ],
  urdhva: [
    'urdhvaretas-brahmacharya-yogic-view',
  ],
  'chakra-frequency-player': [
    '7-chakras-daily-balancing-practice',
    'chakra-meditation-guided-script-seven-centers',
    'chakra-sound-healing-solfeggio-frequencies',
    'sound-bath-what-to-expect',
  ],
};

/**
 * Guides for one tool, capped for display. The table names every article, scheduled ones too (so the
 * drift test covers them); a guide whose article is not public yet is left out before the cap, so the
 * next one takes its place. `titleOf` gives a public article's title, or undefined when it is not public.
 */
export function guidesFor(
  toolSlug: string,
  limit = 4,
  titleOf: (slug: string) => string | undefined = (s) => getBlogPostMeta(s)?.title,
): ToolGuide[] {
  return (TOOL_GUIDES[toolSlug] ?? [])
    .flatMap((slug) => { const title = titleOf(slug); return title === undefined ? [] : [{ slug, title }]; })
    .slice(0, limit);
}
