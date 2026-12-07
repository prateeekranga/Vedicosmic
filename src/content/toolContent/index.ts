/**
 * The written content of each tool page (see ToolContent). A tool without an entry here still
 * gets the full page template with its short description, FAQ and links; scripts/verify-prerender
 * lists those tools as "copy pending" (none at the moment) and fails once a listed tool no longer needs the exemption.
 */
import type { ToolContent } from '@/types/tool.types';
import astrology from './astrology';
import chaldean from './chaldean';
import lifePath from './life-path';
import loshuGrid from './loshu-grid';
import mobileNumerology from './mobile-numerology';
import nakshatra from './nakshatra';
import numerology from './numerology';
import panchang from './panchang';
import planetaryHours from './planetary-hours';
import sadhana from './sadhana';
import vratCalendar from './vrat-calendar';
import tratak from './tratak';
import pranayama from './pranayama';
import kundalini from './kundalini';
import mantraTimer from './mantra-timer';
import urdhva from './urdhva';
import soundbath from './soundbath';
import chakraFrequencyPlayer from './chakra-frequency-player';
import chakraAssessment from './chakra-assessment';
import pujaAarti from './puja-aarti';
import tarot from './tarot';
import planetMandala from './planet-mandala';
import crystals from './crystals';
import yantra from './yantra';
import vastu from './vastu';
import biorhythm from './biorhythm';
import kundaliMatching from './kundali-matching';

const CONTENT: ToolContent[] = [
  numerology, mobileNumerology, loshuGrid, chaldean, lifePath,
  astrology, panchang, nakshatra, planetaryHours, vratCalendar, sadhana,
  tratak, pranayama, kundalini, mantraTimer, urdhva, soundbath, chakraFrequencyPlayer, chakraAssessment, pujaAarti, tarot, planetMandala, crystals, yantra, vastu, biorhythm, kundaliMatching,
];

const BY_SLUG = new Map(CONTENT.map((c) => [c.slug, c]));

/** `locale` is the slot for translated copy; only English exists today. */
export function getToolContent(slug: string, locale: 'en' = 'en'): ToolContent | undefined {
  return locale === 'en' ? BY_SLUG.get(slug) : undefined;
}

export const ALL_TOOL_CONTENT: readonly ToolContent[] = CONTENT;
