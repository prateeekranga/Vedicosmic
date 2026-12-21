/**
 * Where the rest of the site points into the reference pages (src/content/reference). This file is
 * small and holds no builders, so any page can import it. tests/reference.test.ts checks that every
 * address here is a page that exists.
 */
import type { RefLink } from '@/types/reference.types';
import type { ToolCategory } from '@/types/tool.types';

export interface ReferenceFamily {
  id: 'numerology' | 'calendar' | 'panchang' | 'nakshatra';
  /** The family's index page. */
  to: string;
  title: string;
  text: string;
  links: RefLink[];
}

export const REFERENCE_FAMILIES: ReferenceFamily[] = [
  {
    id: 'numerology',
    to: '/numerology',
    title: 'Numerology numbers',
    text: 'A page for each Mulank and Bhagyank, each of the 81 pairs, every missing and repeated Lo Shu number and the Chaldean name numbers 10 to 52, built from the same tables the calculators use.',
    links: [
      { to: '/numerology', label: 'All numbers' },
      { to: '/numerology/number-compatibility-chart', label: 'Number compatibility chart' },
      { to: '/numerology/chaldean-compound-numbers', label: 'Chaldean compound numbers' },
      { to: '/numerology/mobile-number-pair-chart', label: 'Mobile number pairs' },
      { to: '/numerology/personal-year-2027', label: 'Personal Year 2027' },
      { to: '/numerology/kua-number', label: 'Kua number' },
      { to: '/numerology/lo-shu-grid-planes', label: 'Lo Shu grid planes' },
    ],
  },
  {
    id: 'calendar',
    to: '/calendar',
    title: 'Hindu calendar 2027',
    text: 'The year’s Ekadashi, Purnima, Amavasya, Pradosh and Sankashti dates and a tithi table for every month, worked out by the panchang engine for New Delhi.',
    links: [
      { to: '/calendar', label: 'Month by month' },
      { to: '/calendar/ekadashi-2027', label: 'Ekadashi 2027' },
      { to: '/calendar/purnima-2027', label: 'Purnima 2027' },
      { to: '/calendar/amavasya-2027', label: 'Amavasya 2027' },
      { to: '/calendar/pradosh-vrat-2027', label: 'Pradosh Vrat 2027' },
      { to: '/calendar/sankashti-chaturthi-2027', label: 'Sankashti Chaturthi 2027' },
    ],
  },
  {
    id: 'panchang',
    to: '/panchang',
    title: 'Panchang by city',
    text: 'Today’s tithi, nakshatra, Rahu Kaal and Choghadiya for 24 Indian cities, and their sunrise, sunset and Rahu Kaal side by side, rebuilt every day from the panchang engine.',
    links: [
      { to: '/panchang', label: 'All 24 cities' },
      { to: '/panchang/delhi', label: 'Delhi' },
      { to: '/panchang/mumbai', label: 'Mumbai' },
      { to: '/panchang/kolkata', label: 'Kolkata' },
      { to: '/panchang/varanasi', label: 'Varanasi' },
    ],
  },
  {
    id: 'nakshatra',
    to: '/nakshatra',
    title: 'The 27 nakshatras',
    text: 'A page for each birth star: its degrees, ruling planet, deity, symbol and padas, its gana, yoni and nadi, and every date the Moon is in it during 2027.',
    links: [
      { to: '/nakshatra', label: 'All 27 nakshatras' },
      { to: '/nakshatra/ashwini', label: 'Ashwini' },
      { to: '/nakshatra/rohini', label: 'Rohini' },
      { to: '/nakshatra/pushya', label: 'Pushya' },
      { to: '/nakshatra/magha', label: 'Magha' },
      { to: '/nakshatra/revati', label: 'Revati' },
    ],
  },
];

/** The families a tools category page introduces. */
export const HUB_REFERENCE: Readonly<Partial<Record<ToolCategory, ReferenceFamily['id'][]>>> = {
  numerology: ['numerology'],
  astrology: ['calendar', 'panchang', 'nakshatra'],
  cosmology: ['calendar'],
};

const NUMBERS: RefLink = { to: '/numerology', label: 'Numerology numbers', note: 'Mulank, Bhagyank and every Lo Shu number' };
const COMPATIBILITY: RefLink = { to: '/numerology/number-compatibility-chart', label: 'Number compatibility chart', note: 'Friendly, neutral and unfriendly numbers' };
const PERSONAL_YEAR: RefLink = { to: '/numerology/personal-year-2027', label: 'Personal Year 2027', note: 'Your number for the year, by birthday' };
const CALENDAR: RefLink = { to: '/calendar', label: 'Hindu calendar 2027', note: 'Vrat dates and a tithi table for every month' };
const PANCHANG_CITIES: RefLink = { to: '/panchang', label: 'Panchang for 24 cities', note: 'Sunrise, sunset and Rahu Kaal in each, with a page for every city' };
const NAKSHATRAS: RefLink = { to: '/nakshatra', label: 'The 27 nakshatras', note: 'Degrees, lords, deities, padas and 2027 dates' };
const EKADASHI: RefLink = { to: '/calendar/ekadashi-2027', label: 'Ekadashi 2027', note: 'Every date, with tithi timings' };

/** Reference pages listed beside a tool: the fixed tables behind what the tool works out. */
export const TOOL_REFERENCE: Readonly<Record<string, RefLink[]>> = {
  numerology: [NUMBERS, { to: '/numerology/lo-shu-grid-planes', label: 'Lo Shu grid planes', note: 'What each row and column is read as' }, PERSONAL_YEAR, COMPATIBILITY, { to: '/numerology/kua-number', label: 'Kua number by year of birth', note: 'The chart for men and women' }],
  chaldean: [{ to: '/numerology/chaldean-compound-numbers', label: 'Chaldean compound numbers', note: 'The readings for 10 to 52' }, NUMBERS],
  'mobile-numerology': [{ to: '/numerology/mobile-number-pair-chart', label: 'Mobile number pair chart', note: 'What each pair of digits is read as' }, COMPATIBILITY],
  'life-path': [PERSONAL_YEAR, NUMBERS],
  panchang: [PANCHANG_CITIES, CALENDAR, EKADASHI, NAKSHATRAS],
  'vrat-calendar': [
    EKADASHI,
    PANCHANG_CITIES,
    { to: '/calendar/purnima-2027', label: 'Purnima 2027', note: 'Full moon dates' },
    { to: '/calendar/amavasya-2027', label: 'Amavasya 2027', note: 'New moon dates' },
    { to: '/calendar/pradosh-vrat-2027', label: 'Pradosh Vrat 2027', note: 'Both fortnights of every month' },
    { to: '/calendar/sankashti-chaturthi-2027', label: 'Sankashti Chaturthi 2027', note: 'The monthly Ganesha fast' },
  ],
  'planetary-hours': [PANCHANG_CITIES, CALENDAR],
  nakshatra: [NAKSHATRAS, CALENDAR],
  astrology: [NAKSHATRAS],
  'kundali-matching': [{ to: '/nakshatra', label: 'The 27 nakshatras', note: 'The gana, yoni and nadi of every birth star' }],
  sadhana: [CALENDAR, EKADASHI],
  vastu: [{ to: '/numerology/kua-number', label: 'Kua number by year of birth', note: 'The number feng shui pairs with directions' }],
};

export const referenceFor = (toolSlug: string): RefLink[] => TOOL_REFERENCE[toolSlug] ?? [];
