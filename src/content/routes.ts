/**
 * Single source of truth for public routes and tool metadata: navigation, the tools hub,
 * the sitemap/llms.txt generator, the prerender script and any text that states a tool
 * count all read from here. Tool React components live in `src/tools/registry.tsx`.
 */
import {
  Telescope, Smartphone, Flower2, Repeat, Hexagon, Activity, Clock, Gem, Layers, Grid3x3,
  Calculator, Wand2, Orbit, Eye, Home, Flame, Wind, SlidersHorizontal, Sun, Star, Shield,
  CalendarDays, LayoutDashboard, BellRing, Heart, AudioLines,
} from 'lucide-react';
import type { ToolMeta } from '@/types/tool.types';
import { LEGAL } from '@/content/legal';

export interface StaticRoute {
  path: string;
  seoLabel: string;
  /** False keeps the page out of the sitemap and adds a noindex robots tag. */
  indexable: boolean;
  /**
   * YYYY-MM-DD: the day the page's content last really changed, for the sitemap. Never the build day.
   * Left out on the pages that list dated things (/tools, /blog): src/entry-server.tsx takes the
   * newest date among what they list.
   */
  lastmod?: string;
}

/** The static (non-parameterized) public routes. Excludes the admin route and the 404 catch-all. */
export const STATIC_ROUTES: StaticRoute[] = [
  // lastmod: set by hand to the day each page's content last changed (see StaticRoute.lastmod). Edit it
  // when you change the page; /courses is noindex and has none. A policy page prints its own "Last updated"
  // day, and its lastmod must be that same day (tests/machine-files.test.ts holds the two together).
  { path: '/', seoLabel: 'Home', indexable: true, lastmod: '2026-12-20' },
  { path: '/tools', seoLabel: 'Tools', indexable: true },
  { path: '/courses', seoLabel: 'Courses', indexable: false },
  { path: '/about', seoLabel: 'About', indexable: true, lastmod: '2026-12-20' },
  { path: '/how-we-calculate', seoLabel: 'How we calculate', indexable: true, lastmod: '2026-12-20' },
  { path: '/contact', seoLabel: 'Contact', indexable: true, lastmod: '2026-12-20' },
  { path: '/blog', seoLabel: 'Blog', indexable: true },
  { path: '/privacy-policy', seoLabel: 'Privacy Policy', indexable: true, lastmod: '2026-12-20' },
  { path: '/terms', seoLabel: 'Terms of Service', indexable: true, lastmod: '2026-10-23' },
  { path: '/refund-policy', seoLabel: 'Refund Policy', indexable: true, lastmod: '2026-10-23' },
  { path: '/disclaimer', seoLabel: 'Disclaimer', indexable: true, lastmod: '2026-10-23' },
  { path: '/editorial-policy', seoLabel: 'Editorial policy', indexable: true, lastmod: '2026-12-20' },
  // /legal goes live only once the owner's entity and grievance-officer details exist.
  ...(LEGAL ? [{ path: '/legal', seoLabel: 'Legal & grievance officer', indexable: true, lastmod: '2026-10-23' }] : []),
];

export const TOOLS: ToolMeta[] = [
  {
    id: 'numerology', slug: 'numerology', name: 'Numerology Calculator',
    h1: 'Numerology Calculator with Lo Shu Grid',
    subtitle: 'Mulank, Bhagyank, Kua, Life Path and name numbers, with your Lo Shu grid',
    seoTitle: 'Numerology Calculator & Lo Shu Grid by Date of Birth (Free)',
    description: 'Free numerology calculator with a Lo Shu grid: enter your date of birth, and a name and mobile number if you like, for your Mulank, Bhagyank and Kua, your Life Path and name numbers, the missing and repeated numbers with remedies, marriage years and the years ahead, with every step of the working shown.',
    metaDescription: 'Free numerology calculator with a Lo Shu grid: Mulank, Bhagyank, Kua, Life Path and name numbers, missing numbers and remedies, with the working shown.',
    category: 'numerology', accent: 'gold', Icon: Grid3x3,
    isNew: true,
    status: 'live', indexable: true,
  },
  {
    id: 'mobile-numerology', slug: 'mobile-numerology', name: 'Mobile Number Numerology',
    h1: 'Mobile Number Numerology Calculator',
    subtitle: 'The root, compatibility level and digit pairs of a phone number',
    seoTitle: 'Lucky Mobile Number Calculator by Date of Birth (Free)',
    description: 'Free mobile number numerology calculator: find the root number of a phone number, get its compatibility level with your date of birth, see which digits repeat, and read every two-digit combination, Raj yog included, against the traditional chart.',
    metaDescription: 'Free lucky mobile number calculator: a number’s root, its fit with your Mulank and Bhagyank, and a reading of each digit pair. Tradition, not prediction.',
    category: 'numerology', accent: 'cyan', Icon: Smartphone,
    status: 'live', indexable: true,
  },
  {
    id: 'chaldean', slug: 'chaldean', name: 'Chaldean Numerology Calculator',
    subtitle: 'Name number, compound number and letter-by-letter working',
    seoTitle: 'Chaldean Numerology Calculator: Name Number & Compound',
    description: 'Free Chaldean numerology calculator: type a name or a business name to get its compound number and root number, what Cheiro’s tradition says about each, a letter-by-letter working, and a side-by-side comparison with a second spelling.',
    metaDescription: 'Type a name or a business name to get its Chaldean compound and root numbers, the ruling planet and a letter-by-letter working. Free, in your browser.',
    category: 'numerology', accent: 'cyan', Icon: Calculator,
    isNew: true,
    status: 'live', indexable: true,
  },
  {
    id: 'life-path', slug: 'life-path', name: 'Life Path Number Calculator',
    subtitle: 'Life Path, Mulank, Bhagyank, personal year and pinnacles',
    seoTitle: 'Life Path Number Calculator with Mulank & Bhagyank',
    description: 'Free Life Path number calculator: enter your date of birth for your Life Path with its working and master numbers, your Mulank and Bhagyank, friendly numbers and colours, your personal year, month and day, and the four pinnacles and challenges of your life.',
    metaDescription: 'Work out your Life Path number from your date of birth, with Mulank, Bhagyank, lucky numbers and colours, and your personal day, month and year.',
    category: 'numerology', accent: 'violet', Icon: Wand2,
    isNew: true,
    status: 'live', indexable: true,
  },
  {
    id: 'astrology', slug: 'astrology', name: 'Kundli (Vedic Birth Chart)',
    h1: 'Free Kundli (Vedic Birth Chart) Online',
    subtitle: 'Your Lagna, Moon, nine grahas & dasha',
    seoTitle: 'Free Kundli Online: Lagna, Rashi, Nakshatra & Dasha',
    description: 'Free Vedic birth chart calculator: enter your birth date, time and place to cast a sidereal Rashi chart with your Lagna (Ascendant), Moon and Sun signs, all nine grahas with nakshatra and pada, whole-sign houses and Vimshottari dasha — calculated privately in your browser.',
    metaDescription: 'Make a free kundli from your date, time and place of birth: Lagna, Moon sign, nine grahas with nakshatra and pada, houses and Vimshottari dasha.',
    category: 'astrology', accent: 'violet', Icon: Telescope,
    isNew: true,
    status: 'live', indexable: true,
  },
  {
    id: 'planetary-hours', slug: 'planetary-hours', name: 'Hora Calculator',
    h1: 'Hora Calculator (Planetary Hours)',
    subtitle: 'Act in rhythm with the day’s ruling planet',
    seoTitle: 'Hora Calculator: Today’s Planetary Hours for Your City',
    description: 'Free planetary hours (hora) calculator: see exactly which planet rules this very hour wherever you are, and the best activities to align with each planetary hour throughout the day and night.',
    metaDescription: 'See the hora running now and the planetary hours of the day and night for your city, counted from sunrise, with what each planet traditionally favours.',
    category: 'astrology', accent: 'gold', Icon: Clock,
    status: 'live', indexable: true,
  },
  {
    id: 'planet-mandala', slug: 'planet-mandala', name: 'Navagraha Mandala',
    h1: 'Navagraha: The Nine Vedic Planets',
    subtitle: 'The nine planets, alive in 360°',
    seoTitle: 'Navagraha Mandala: Interactive Nine-Planet Diagram',
    description: 'A free interactive Navagraha mandala: spin a living 360° orbital map of the nine Vedic planets (grahas), watch them circle the Sun, and tap any graha to see its colour and a line on its traditional meaning.',
    metaDescription: 'The nine Navagraha with Sanskrit names, weekdays and traditional meanings, on a mandala you can spin. Illustrative, not live planetary positions.',
    category: 'astrology', accent: 'violet', Icon: Orbit,
    isNew: true,
    status: 'live', indexable: true,
  },
  {
    id: 'chakra-assessment', slug: 'chakra-assessment', name: 'Chakra Test',
    h1: 'Chakra Test: 21 Questions',
    subtitle: 'A 21-point energy-field assessment',
    seoTitle: 'Chakra Test: Which Chakra Is Blocked? Free 21-Question Quiz',
    description: 'Free chakra test: answer 21 reflective questions to map the balance of your seven chakras on an animated radar chart, revealing which energy centres may need attention.',
    metaDescription: 'Free chakra test: 21 questions and a radar chart show which of your seven chakras read as blocked, partly open or balanced. A reflection, not a diagnosis.',
    category: 'energy', accent: 'violet', Icon: Flower2,
    isNew: true,
    status: 'live', indexable: true,
  },
  {
    id: 'mantra-timer', slug: 'mantra-timer', name: 'Japa Counter',
    h1: 'Online Japa Counter (108-Bead Mala)',
    subtitle: 'Count your mala & keep a daily streak',
    seoTitle: 'Japa Counter Online: Naam Jap & 108 Mala Counter (Free)',
    description: 'Free 108-bead japa mala counter: chant along with eight sacred mantras, track every round with a satisfying tap, and keep a personal daily streak — no physical mala required.',
    metaDescription: 'Free online japa counter: tap to count a mala of 27, 54, 108 or 1008, pick a mantra or type your own naam, and keep a daily streak on your device.',
    category: 'energy', accent: 'gold', Icon: Repeat,
    status: 'live', indexable: true,
  },
  {
    id: 'tratak', slug: 'tratak', name: 'Trataka Meditation',
    h1: 'Trataka Meditation: Candle Gazing Timer',
    subtitle: 'Steady-gaze meditation in immersive full screen',
    seoTitle: 'Trataka Meditation Timer: Candle Gazing Online',
    description: 'Free Trataka (candle gazing) meditation guide: fix your gaze on a luminous bindu, candle flame, Om symbol or Sri Yantra in distraction-free full screen, with a timer, breath pacer, and a closing afterimage ritual.',
    metaDescription: 'Practise trataka meditation online with a candle flame, bindu, Om or Sri Yantra, a 1 to 15 minute timer and optional spoken guidance in English or Hindi.',
    category: 'energy', accent: 'violet', Icon: Eye,
    isNew: true,
    status: 'live', indexable: true,
  },
  {
    id: 'crystals', slug: 'crystals', name: 'Crystal Guide',
    h1: 'Crystal Guide by Intention',
    subtitle: 'Find the right stone for your intention',
    seoTitle: 'Crystal Guide: Twelve Stones Chosen by Intention',
    description: 'Free crystal guide: browse twelve crystals by the intentions traditionally associated with them (love, protection, clarity, abundance and more), see how each is used, and build your own crystal kit.',
    metaDescription: 'Crystal guide: twelve stones by intention, from calm to protection, with chakra and cleansing notes. Traditional associations. Your kit stays on your device.',
    category: 'energy', accent: 'cyan', Icon: Gem,
    status: 'live', indexable: true,
  },
  {
    id: 'tarot', slug: 'tarot', name: 'Daily Contemplation Card',
    h1: 'Card of the Day: Daily Contemplation Card',
    subtitle: 'One card a day, for reflection',
    seoTitle: 'Card of the Day: Daily Contemplation Card and Journal',
    description: 'A free daily contemplation card: draw one original Vedic-flavoured card each day, reflect on the prompt it offers, and keep a private journal of your insights over time.',
    metaDescription: 'Draw today’s card of the day from 22 original contemplation cards, reflect on its question and journal privately. Not a prediction.',
    category: 'energy', accent: 'teal', Icon: Layers,
    status: 'live', indexable: true,
  },
  {
    id: 'yantra', slug: 'yantra', name: 'Sacred Geometry Lab',
    h1: 'Sri Yantra and Sacred Geometry Lab',
    subtitle: 'The mathematics behind the divine',
    seoTitle: 'Sri Yantra and Sacred Geometry: 14 Figures Drawn Live',
    description: 'Free sacred geometry lab: watch fourteen sacred figures, the Sri Yantra among them, draw themselves stroke by stroke, and learn the precise mathematics — ratios, angles, the golden ratio — encoded in each.',
    metaDescription: 'Watch the Sri Yantra and thirteen other sacred geometries draw themselves, with counts, ratios, symmetries and each figure’s traditional meaning.',
    category: 'cosmology', accent: 'gold', Icon: Hexagon,
    isNew: true,
    status: 'live', indexable: true,
  },
  {
    id: 'biorhythm', slug: 'biorhythm', name: 'Biorhythm Calculator',
    h1: 'Biorhythm Calculator: 23, 28 and 33 Day Cycles',
    subtitle: 'Your physical, emotional & intellectual waves',
    seoTitle: 'Biorhythm Calculator by Date of Birth: Cycles and Chart',
    description: 'Free biorhythm calculator: plot your physical (23-day), emotional (28-day) and intellectual (33-day) cycles around today and see exactly where each wave sits right now.',
    metaDescription: 'Biorhythm calculator: chart your 23-day physical, 28-day emotional and 33-day intellectual cycles from your birth date. A popular theory, not proven science.',
    category: 'cosmology', accent: 'cyan', Icon: Activity,
    status: 'live', indexable: true,
  },
  {
    id: 'vastu', slug: 'vastu', name: 'Vastu Directions',
    h1: 'Vastu Directions for Every Room',
    subtitle: 'Traditional placements for every room of your home',
    seoTitle: 'Vastu Directions for Home: Kitchen, Bedroom, Pooja Room',
    description: 'Free Vastu Shastra compass: see which of the eight directions suits every room of your home — kitchen, bedroom, pooja room, entrance and more — with the element and classical reasoning behind each placement.',
    metaDescription: 'Vastu directions for the kitchen, bedroom, pooja room and main door, with the element and guardian of all eight directions. A traditional design code.',
    category: 'energy', accent: 'gold', Icon: Home, isNew: true,
    status: 'live', indexable: true,
  },
  {
    id: 'kundalini', slug: 'kundalini', name: 'Kundalini Meditation',
    h1: 'Guided Kundalini Meditation: Seven Chakras and Bija Mantras',
    subtitle: 'Raise the serpent through the seven chakras',
    seoTitle: 'Kundalini Meditation Online: Guided Seven-Chakra Journey',
    description: 'A free, safety-first guided Kundalini meditation, two ways: follow the full video breath guide, or take the immersive animated journey as the coiled serpent rises through all seven chakras with rising tones, spoken bija mantras (English or हिन्दी) and selectable music.',
    metaDescription: 'A gentle guided kundalini meditation: an animated seven-chakra journey with bija mantras, or a guided video with a breath guide. Stop if uncomfortable.',
    category: 'energy', accent: 'gold', Icon: Flame, isNew: true,
    status: 'live', indexable: true,
  },
  {
    id: 'pranayama', slug: 'pranayama', name: 'Pranayama Timer',
    h1: 'Pranayama Timer: Guided Breathing Exercises',
    subtitle: 'Box · 4-7-8 · Nadi Shodhana · Bhastrika',
    seoTitle: 'Pranayama Timer: Box, 4-7-8 and Nadi Shodhana',
    description: 'Free pranayama breathing coach: a glowing orb paces your breath through five classical techniques — Box breathing, 4-7-8, Nadi Shodhana and more — with voice pacing in English or हिन्दी and a nostril guide for alternate-nostril breathing.',
    metaDescription: 'A pranayama timer with a pacing orb for box breathing, 4-7-8, nadi shodhana, bhastrika and belly breath. Voice cues in English or Hindi. Stop if dizzy.',
    category: 'energy', accent: 'cyan', Icon: Wind, isNew: true,
    status: 'live', indexable: true,
  },
  {
    id: 'soundbath', slug: 'soundbath', name: 'Sound Bath Mixer',
    h1: 'Online Sound Bath Mixer',
    subtitle: 'Mix tanpura, bowls, Om, rain, chimes & earth hum',
    seoTitle: 'Sound Bath Online: Tanpura, Singing Bowls, Om and Rain',
    description: 'Free online sound bath: mix six sacred, generatively synthesised layers — tanpura, singing bowls, Om, rain, chimes and earth hum — live on your own sliders, with presets like Temple Rain and Deep Space. Nothing here is a recording.',
    metaDescription: 'Free online sound bath mixer: blend tanpura, singing bowls, Om, rain, chimes and earth hum on six sliders. Made live in your browser.',
    category: 'energy', accent: 'gold', Icon: SlidersHorizontal, isNew: true,
    status: 'live', indexable: true,
  },
  {
    id: 'chakra-frequency-player', slug: 'chakra-frequency-player', name: 'Chakra Frequency Player',
    h1: '7 Chakra Frequencies in Hz: Solfeggio Tone Player',
    subtitle: 'Solfeggio & chakra tones, binaural beats and a sleep timer',
    seoTitle: '7 Chakra Frequencies in Hz: Free Solfeggio Player',
    description: 'Free chakra frequency and sleep meditation player: choose from seven chakra tones and classic Solfeggio frequencies, layer in binaural or isochronic beats, and drift off with a crossfading sleep timer — every tone is synthesised live in your browser with the Web Audio API, not a recording.',
    metaDescription: 'Play the 7 chakra frequencies in Hz: 396, 417, 528, 639, 741, 852, 963. Binaural and isochronic options and a sleep timer, for relaxation.',
    category: 'energy', accent: 'cyan', Icon: AudioLines,
    isNew: true,
    status: 'live', indexable: true,
  },
  {
    id: 'panchang', slug: 'panchang', name: 'Panchang & Choghadiya',
    h1: 'Today’s Panchang, Rahu Kaal and Choghadiya',
    subtitle: 'Tithi, nakshatra, Rahu Kaal and Choghadiya for your city',
    seoTitle: 'Today’s Panchang: Tithi, Rahu Kaal & Choghadiya by City',
    description: 'Free daily panchang for any city and date: tithi, nakshatra, yoga and karana with their end times, sunrise, sunset, moonrise and moonset, the lunar month, Rahu Kaal, Yamaganda, Gulika Kaal, Abhijit and Brahma muhurta on a 24-hour dial, and the day and night Choghadiya.',
    metaDescription: 'Today’s panchang for your city: tithi, nakshatra, yoga and karana with end times, sunrise and moonrise, Rahu Kaal, Abhijit muhurat and Choghadiya.',
    category: 'astrology', accent: 'gold', Icon: Sun, isNew: true,
    status: 'live', indexable: true,
  },
  {
    id: 'nakshatra', slug: 'nakshatra', name: 'Nakshatra Finder',
    h1: 'Nakshatra Finder (Birth Star Calculator)',
    subtitle: 'Find your birth star among 27 lunar mansions',
    seoTitle: 'Nakshatra Finder by Date of Birth: Janma Nakshatra & Pada',
    description: 'Free Nakshatra calculator: enter your birth date, time and place to find your janma nakshatra (birth star) and pada, with its ruling deity, symbol and nature. No birth time? It shows the stars the Moon crossed that day. Or explore a sky-wheel of all 27 lunar mansions.',
    metaDescription: 'Find your janma nakshatra and pada from your date, time and place of birth, or the day’s stars if the time is unknown. All 27 nakshatras explained.',
    category: 'astrology', accent: 'cyan', Icon: Star, isNew: true,
    status: 'live', indexable: true,
  },
  {
    id: 'kundali-matching', slug: 'kundali-matching', name: 'Kundali Matching',
    h1: 'Kundali Matching: Free 36 Guna Milan',
    subtitle: 'Ashtakoot guna milan for two Moon charts',
    seoTitle: 'Kundali Matching by Date of Birth · 36 Guna Milan',
    description: 'Match two kundlis by the classical 36-point Ashtakoota method, using date, time and place of birth or a chosen Moon sign and star. Shows all eight kootas with the working, Nadi and Bhakoot doshas, and the exceptions the tradition lists.',
    metaDescription: 'Free kundli milan by date of birth: score two Moon charts out of 36 across the eight kootas, with working, doshas and listed exceptions.',
    category: 'astrology', accent: 'violet', Icon: Heart,
    isNew: true,
    status: 'live', indexable: true,
  },
  {
    id: 'urdhva', slug: 'urdhva', name: 'Urdhva Shakti',
    h1: 'Urge Control Companion: Urge Surfing, Breath and Day Count',
    subtitle: 'Turn the energy upward — freedom from adult content',
    seoTitle: 'Urge Control Tool: Urge SOS Breathing and Day Count',
    description: 'A free, compassionate companion for breaking free from porn: a one-tap Urge SOS with guided breath and upward-energy visualisation, a day count with a personal vow, a short note on why urges return, and a 90-day road of milestones toward ūrdhvaretas.',
    metaDescription: 'A private urge control companion for quitting porn: a 2.5 minute urge SOS with guided breath, a day count and a vow, all kept on your device.',
    category: 'energy', accent: 'gold', Icon: Shield, isNew: true,
    status: 'live', indexable: true,
  },
  {
    id: 'sadhana', slug: 'sadhana', name: 'Daily Sādhana',
    subtitle: 'Your practice home — today’s flow, moon, streak & timing',
    seoTitle: 'Daily Sadhana: Today’s Tithi, Nakshatra & Practice Flow',
    description: 'Free daily sadhana home base: see today’s tithi, nakshatra and a living moon phase at a glance, follow a three-step guided practice flow, and track your streak, the next sacred day, and today’s auspicious timing.',
    metaDescription: 'Start your daily sadhana: today’s tithi, nakshatra and moon phase, a three-step practice flow, and a streak kept on your device. Free, no sign-up.',
    category: 'energy', accent: 'gold', Icon: LayoutDashboard, isNew: true,
    status: 'live', indexable: true,
  },
  {
    id: 'vrat-calendar', slug: 'vrat-calendar', name: 'Ekadashi & Vrat Calendar',
    h1: 'Ekadashi and Vrat Calendar',
    subtitle: 'The sacred lunar days rising over the next six weeks',
    seoTitle: 'Next Ekadashi, Purnima & Pradosh Dates: Vrat Calendar',
    description: 'Free Ekadashi and vrat calendar: a living Hindu lunar calendar with an animated moon phase, computing today’s tithi and the upcoming Ekadashi, Purnima, Amavasya, Pradosh and more from the real positions of the Sun and Moon.',
    metaDescription: 'When is the next Ekadashi? See Ekadashi, Purnima, Amavasya, Pradosh and Sankashti Chaturthi dates for your city over the next 45 days. Free.',
    category: 'cosmology', accent: 'cyan', Icon: CalendarDays, isNew: true,
    status: 'live', indexable: true,
  },
  {
    id: 'puja-aarti', slug: 'puja-aarti', name: 'Virtual Puja & Aarti',
    h1: 'Virtual Puja and Online Aarti',
    subtitle: 'A virtual shrine — bell, flowers, conch and a live Aarti',
    seoTitle: 'Virtual Puja Online: Aarti, Bell, Diya and Mantras',
    description: 'Free virtual puja and aarti: step into an online shrine for seven deities, ring the temple bell, offer flowers, blow the conch, or perform an Aarti with a circling flame and each deity’s traditional invocation — all generated live, no audio files needed.',
    metaDescription: 'Do a virtual puja online: pick one of seven deities, ring the bell, offer flowers or begin an aarti with its opening verse and mantra.',
    category: 'energy', accent: 'gold', Icon: BellRing, isNew: true,
    status: 'live', indexable: true,
  },
];

export const TOOL_CATEGORIES: { id: ToolMeta['category'] | 'all'; label: string }[] = [
  { id: 'all', label: 'All Tools' },
  { id: 'numerology', label: 'Numerology' },
  { id: 'astrology', label: 'Astrology' },
  { id: 'energy', label: 'Energy & Practice' },
  { id: 'cosmology', label: 'Cosmology' },
];

/** Tools linked from the footer and other short lists, by the terms people search for them. */
export const FEATURED_TOOLS: { slug: string; label: string }[] = [
  { slug: 'astrology', label: 'Kundli' },
  { slug: 'panchang', label: 'Panchang and Rahu Kaal today' },
  { slug: 'nakshatra', label: 'Nakshatra finder' },
  { slug: 'planetary-hours', label: 'Hora calculator' },
  { slug: 'numerology', label: 'Numerology and Lo Shu grid' },
  { slug: 'kundali-matching', label: 'Kundali matching' },
];

/** Single source of truth for a tool's accent → icon chip colour, shared by the Tools
 *  hub grid, the tool detail header, and the "more tools like this" cross-sell. */
export const TOOL_ACCENT_BG: Record<ToolMeta['accent'], string> = {
  gold: 'bg-gold-bright/10 text-gold-soft',
  cyan: 'bg-brand-cyan/10 text-brand-cyan-soft',
  violet: 'bg-violet-chakra/10 text-violet-chakra',
  teal: 'bg-teal-cosmic/15 text-teal-cosmic',
};

export function getTool(slug: string) {
  return TOOLS.find((t) => t.slug === slug);
}

/** Tools a visitor can actually use (excludes coming-soon). Use this for any stated tool count. */
export function liveTools(): ToolMeta[] {
  return TOOLS.filter((t) => t.status === 'live');
}
