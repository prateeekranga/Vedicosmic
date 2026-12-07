import { NAKSHATRAS } from '@/data/nakshatras';
import {
  GUNA_MILAN_TIERS, NAKSHATRA_SPAN, RASHI_LORD, RASHI_NAMES, TARA_NAMES, TARA_UNFAVOURABLE, VARNA_BY_RASHI,
  VARNA_RANK, YONI_MATRIX, YONI_NAMES, areMutualFriends, ganaPoints, grahaMaitriPoints, vashyaGroup,
  vashyaPoints, vashyaSplitSign, type Gana, type GanaReading, type Graha,
} from '@/data/ashtakoot';

/**
 * The Moon at birth, the only part of a chart Ashtakoota reads. `pada` and `siderealMoonLon` are
 * null when the person chose a nakshatra and sign by hand instead of entering a birth time; then
 * `degreeInRashi` is the middle of the stretch of the sign that nakshatra covers, which only
 * matters for the Vashya split of Dhanu and Makara.
 */
export interface BirthMoonPlacement {
  nakshatraIndex: number; // 0-26
  pada: number | null;    // 1-4
  rashiIndex: number;     // 0-11 (Mesha = 0)
  degreeInRashi: number;  // 0-30
  siderealMoonLon: number | null;
}

const PADA_SPAN = NAKSHATRA_SPAN / 4;

export function placementFromLongitude(lon: number): BirthMoonPlacement {
  const l = ((lon % 360) + 360) % 360;
  const nakshatraIndex = Math.floor(l / NAKSHATRA_SPAN) % 27;
  return {
    nakshatraIndex, rashiIndex: Math.floor(l / 30) % 12, degreeInRashi: l % 30, siderealMoonLon: l,
    pada: Math.floor((l - nakshatraIndex * NAKSHATRA_SPAN) / PADA_SPAN) + 1,
  };
}

/** The Moon signs a nakshatra covers (one or two). */
export function rashisOfNakshatra(n: number): number[] {
  const first = Math.floor((n * NAKSHATRA_SPAN) / 30);
  const last = Math.floor(((n + 1) * NAKSHATRA_SPAN - 1e-9) / 30);
  return first === last ? [first] : [first, last];
}

/** The 15-degree half matters only where a nakshatra straddles the middle of Dhanu or Makara. */
export function needsHalfOfSign(n: number, rashi: number): boolean {
  if (!vashyaSplitSign(rashi)) return false;
  const [lo, hi] = overlap(n, rashi);
  const mid = rashi * 30 + 15;
  return lo < mid && hi > mid;
}

function overlap(n: number, rashi: number): [number, number] {
  return [Math.max(n * NAKSHATRA_SPAN, rashi * 30), Math.min((n + 1) * NAKSHATRA_SPAN, (rashi + 1) * 30)];
}

/** A Moon placement from a chosen nakshatra and sign (and, where needed, the half of the sign). */
export function placementFromChoice(n: number, rashi: number, half: 'first' | 'second' = 'first'): BirthMoonPlacement | null {
  if (!Number.isInteger(n) || n < 0 || n > 26 || !rashisOfNakshatra(n).includes(rashi)) return null;
  let [lo, hi] = overlap(n, rashi);
  if (needsHalfOfSign(n, rashi)) {
    const mid = rashi * 30 + 15;
    if (half === 'first') hi = mid; else lo = mid;
  }
  return { nakshatraIndex: n, rashiIndex: rashi, degreeInRashi: (lo + hi) / 2 - rashi * 30, siderealMoonLon: null, pada: null };
}

export interface KootaResult {
  key: 'varna' | 'vashya' | 'tara' | 'yoni' | 'grahaMaitri' | 'gana' | 'bhakoot' | 'nadi';
  label: string;
  score: number;
  max: number;
  /** What the koota compares, in a sentence. */
  compares: string;
  /** The groom's and the bride's value that was compared. */
  groom: string;
  bride: string;
  /** How the score came from the two values. */
  working: string;
}

/** What each koota looks at, in the tradition's own terms. Plain statements, no verdicts. */
export const KOOTA_COMPARES: Record<KootaResult['key'], string> = {
  varna: 'The temperament class of each Moon sign, in the order Brahmin, Kshatriya, Vaishya, Shudra. It scores 1 when the groom’s class is the same as or above the bride’s.',
  vashya: 'The group each Moon sign belongs to: four-footed, human, water-dwelling, wild beast or insect. The tradition reads it as a measure of mutual pull.',
  tara: 'The birth stars counted from each partner to the other, in nines. The tradition marks the 3rd, 5th and 7th stars of the count as unfavourable.',
  yoni: 'The animal symbol of each birth star. The tradition links it with physical and instinctive rapport.',
  grahaMaitri: 'How the two lords of the Moon signs regard each other as friends, neutrals or enemies. The tradition links it with mental rapport.',
  gana: 'The temperament of each birth star: Deva, Manushya or Rakshasa. The points depend on which partner is the groom.',
  bhakoot: 'The distance in signs between the two Moon signs, counted both ways. The 2nd and 12th, 5th and 9th, and 6th and 8th pairings score 0.',
  nadi: 'The nadi of each birth star: Aadi, Madhya or Antya. Partners of the same nadi score 0.',
};

/** Position of `to` counted from `from` inclusive, folded to 1-9. */
export function taraPosition(fromIdx: number, toIdx: number): number {
  const count = ((toIdx - fromIdx + 27) % 27) + 1;
  return ((count - 1) % 9) + 1;
}

export function varnaKoota(groom: BirthMoonPlacement, bride: BirthMoonPlacement): KootaResult {
  const g = VARNA_BY_RASHI[groom.rashiIndex];
  const b = VARNA_BY_RASHI[bride.rashiIndex];
  const score = VARNA_RANK[g] >= VARNA_RANK[b] ? 1 : 0;
  return {
    key: 'varna', label: 'Varna', score, max: 1, compares: KOOTA_COMPARES.varna, groom: g, bride: b,
    working: score ? `${g} is the same as or above ${b}, so 1 point.` : `${g} is below ${b}, so 0 points.`,
  };
}

export function vashyaKoota(groom: BirthMoonPlacement, bride: BirthMoonPlacement): KootaResult {
  const g = vashyaGroup(groom.rashiIndex, groom.degreeInRashi);
  const b = vashyaGroup(bride.rashiIndex, bride.degreeInRashi);
  const score = vashyaPoints(g, b);
  return {
    key: 'vashya', label: 'Vashya', score, max: 2, compares: KOOTA_COMPARES.vashya, groom: g, bride: b,
    working: `${g} with ${b} scores ${score} of 2 in the published table.`,
  };
}

export interface TaraDetail { fromBride: number; fromGroom: number; fromBrideName: string; fromGroomName: string }

export function taraKoota(groom: BirthMoonPlacement, bride: BirthMoonPlacement): KootaResult & { detail: TaraDetail } {
  const fromBride = taraPosition(bride.nakshatraIndex, groom.nakshatraIndex);
  const fromGroom = taraPosition(groom.nakshatraIndex, bride.nakshatraIndex);
  const good = [fromBride, fromGroom].filter((p) => !TARA_UNFAVOURABLE.has(p)).length;
  const score = good * 1.5;
  const fromBrideName = TARA_NAMES[fromBride - 1];
  const fromGroomName = TARA_NAMES[fromGroom - 1];
  return {
    key: 'tara', label: 'Tara', score, max: 3, compares: KOOTA_COMPARES.tara,
    groom: NAKSHATRAS[groom.nakshatraIndex].name, bride: NAKSHATRAS[bride.nakshatraIndex].name,
    working: `Counted from the bride’s star the groom’s is ${ordinal(fromBride)} (${fromBrideName}); counted from the groom’s the bride’s is ${ordinal(fromGroom)} (${fromGroomName}). Each favourable count gives 1.5.`,
    detail: { fromBride, fromGroom, fromBrideName, fromGroomName },
  };
}

export function yoniKoota(groom: BirthMoonPlacement, bride: BirthMoonPlacement): KootaResult {
  const g = YONI_NAMES[NAKSHATRAS[groom.nakshatraIndex].yoniIndex];
  const b = YONI_NAMES[NAKSHATRAS[bride.nakshatraIndex].yoniIndex];
  const score = YONI_MATRIX[NAKSHATRAS[groom.nakshatraIndex].yoniIndex][NAKSHATRAS[bride.nakshatraIndex].yoniIndex];
  return {
    key: 'yoni', label: 'Yoni', score, max: 4, compares: KOOTA_COMPARES.yoni, groom: g, bride: b,
    working: g === b ? `Both are ${g}: the same animal scores 4.` : `${g} with ${b} scores ${score} of 4 in the published table.`,
  };
}

export function grahaMaitriKoota(groom: BirthMoonPlacement, bride: BirthMoonPlacement): KootaResult {
  const g: Graha = RASHI_LORD[groom.rashiIndex];
  const b: Graha = RASHI_LORD[bride.rashiIndex];
  const score = grahaMaitriPoints(g, b);
  return {
    key: 'grahaMaitri', label: 'Graha Maitri', score, max: 5, compares: KOOTA_COMPARES.grahaMaitri, groom: g, bride: b,
    working: g === b ? `Both signs have the same lord, ${g}, which counts as mutual friends: 5 points.` : `${g} with ${b} scores ${score} of 5 by the friendship table.`,
  };
}

/** Published tables disagree on direction; say what the opposite reading would give. */
function ganaOther(g: Gana, b: Gana, score: number): string {
  const alt = ganaPoints(b, g, 'bride-rows');
  return alt === score ? '' : ` Some published tables read this pairing the other way and give ${alt}.`;
}

export function ganaKoota(groom: BirthMoonPlacement, bride: BirthMoonPlacement, reading: GanaReading = 'groom-rows'): KootaResult {
  const g = NAKSHATRAS[groom.nakshatraIndex].gana;
  const b = NAKSHATRAS[bride.nakshatraIndex].gana;
  const score = ganaPoints(b, g, reading);
  return {
    key: 'gana', label: 'Gana', score, max: 6, compares: KOOTA_COMPARES.gana, groom: g, bride: b,
    working: g === b ? `Both are ${g}: the same gana scores 6.` : `Groom ${g} with bride ${b} scores ${score} of 6.${ganaOther(g, b, score)}`,
  };
}

/** Distance from one Moon sign to the other, counted from `from` as 1. */
export const rashiDistance = (from: number, to: number): number => ((to - from + 12) % 12) + 1;

export function bhakootKoota(groom: BirthMoonPlacement, bride: BirthMoonPlacement): KootaResult {
  const d = rashiDistance(bride.rashiIndex, groom.rashiIndex);
  const back = d === 1 ? 1 : 14 - d; // the distance counted the other way round
  const pair = bhakootPair(d);
  const score = pair ? 0 : 7;
  return {
    key: 'bhakoot', label: 'Bhakoot', score, max: 7, compares: KOOTA_COMPARES.bhakoot,
    groom: RASHI_NAMES[groom.rashiIndex], bride: RASHI_NAMES[bride.rashiIndex],
    working: pair
      ? `The signs are ${d} and ${back} apart (the ${pair} pairing), which scores 0.`
      : `The signs are ${d} and ${back} apart, which is not one of the 2/12, 5/9 or 6/8 pairings: 7 points.`,
  };
}

/** The listed Bhakoot pairing for a distance, or null. */
export function bhakootPair(d: number): '2/12' | '5/9' | '6/8' | null {
  if (d === 2 || d === 12) return '2/12';
  if (d === 5 || d === 9) return '5/9';
  if (d === 6 || d === 8) return '6/8';
  return null;
}

export function nadiKoota(groom: BirthMoonPlacement, bride: BirthMoonPlacement): KootaResult {
  const g = NAKSHATRAS[groom.nakshatraIndex].nadi;
  const b = NAKSHATRAS[bride.nakshatraIndex].nadi;
  const score = g === b ? 0 : 8;
  return {
    key: 'nadi', label: 'Nadi', score, max: 8, compares: KOOTA_COMPARES.nadi, groom: g, bride: b,
    working: g === b ? `Both are ${g} nadi, which scores 0.` : `${g} and ${b} are different nadis: 8 points.`,
  };
}

const ordinal = (n: number): string => `${n}${n === 1 ? 'st' : n === 2 ? 'nd' : n === 3 ? 'rd' : 'th'}`;

/** A pairing the tradition marks, with the exceptions it lists for that pairing. */
export interface DoshaReport {
  key: 'nadi' | 'bhakoot';
  name: string;
  /** The koota scored 0 for this pair. */
  present: boolean;
  summary: string;
  /** What the tradition lists; `applies` is whether it holds for this pair (null: needs a detail not entered). */
  exceptions: { text: string; applies: boolean | null }[];
}

export const DOSHA_NOTE = 'The tradition lists these exceptions. Whether a family accepts them is for them and their astrologer to decide; this page only shows whether each one holds.';

export function nadiDosha(groom: BirthMoonPlacement, bride: BirthMoonPlacement): DoshaReport {
  const present = NAKSHATRAS[groom.nakshatraIndex].nadi === NAKSHATRAS[bride.nakshatraIndex].nadi;
  const sameStar = groom.nakshatraIndex === bride.nakshatraIndex;
  const sameSign = groom.rashiIndex === bride.rashiIndex;
  const padasKnown = groom.pada !== null && bride.pada !== null;
  return {
    key: 'nadi', name: 'Nadi dosha', present,
    summary: present
      ? 'Both birth stars share a nadi, so the koota scores 0 of 8. The tradition gives this the most weight of the eight.'
      : 'The birth stars have different nadis, so there is no Nadi dosha.',
    exceptions: present ? [
      { text: 'Same birth star but different Moon signs.', applies: sameStar && !sameSign },
      { text: 'Same Moon sign but different birth stars.', applies: sameSign && !sameStar },
      { text: 'Same birth star but different padas (listed by some teachers only).', applies: sameStar ? (padasKnown ? groom.pada !== bride.pada : null) : false },
    ] : [],
  };
}

export function bhakootDosha(groom: BirthMoonPlacement, bride: BirthMoonPlacement): DoshaReport {
  const d = rashiDistance(bride.rashiIndex, groom.rashiIndex);
  const pair = bhakootPair(d);
  const gl = RASHI_LORD[groom.rashiIndex];
  const bl = RASHI_LORD[bride.rashiIndex];
  return {
    key: 'bhakoot', name: 'Bhakoot dosha', present: pair !== null,
    summary: pair
      ? `The Moon signs fall in the ${pair} pairing, so the koota scores 0 of 7.`
      : 'The Moon signs do not fall in the 2/12, 5/9 or 6/8 pairings, so there is no Bhakoot dosha.',
    exceptions: pair ? [
      { text: 'Both Moon signs have the same lord (for example Mesha and Vrishchika).', applies: gl === bl },
      { text: 'The two lords are mutual friends.', applies: gl !== bl && areMutualFriends(gl, bl) },
    ] : [],
  };
}

export interface AshtakootResult {
  kootas: KootaResult[];
  total: number;
  max: 36;
  tier: { label: string; tone: 'gold' | 'cyan' | 'success' | 'neutral' };
  doshas: DoshaReport[];
}

export interface MilanOptions { ganaReading?: GanaReading }

/** Guna milan of a groom's and a bride's Moon. Varna and Gana depend on which partner is which. */
export function ashtakootMilan(groom: BirthMoonPlacement, bride: BirthMoonPlacement, opts: MilanOptions = {}): AshtakootResult {
  const { detail: _detail, ...tara } = taraKoota(groom, bride);
  const kootas: KootaResult[] = [
    varnaKoota(groom, bride),
    vashyaKoota(groom, bride),
    tara,
    yoniKoota(groom, bride),
    grahaMaitriKoota(groom, bride),
    ganaKoota(groom, bride, opts.ganaReading),
    bhakootKoota(groom, bride),
    nadiKoota(groom, bride),
  ];
  const total = kootas.reduce((s, k) => s + k.score, 0);
  const tier = GUNA_MILAN_TIERS.find((t) => total >= t.min && total <= t.max) ?? GUNA_MILAN_TIERS[0];
  return {
    kootas, total, max: 36, tier: { label: tier.label, tone: tier.tone },
    doshas: [nadiDosha(groom, bride), bhakootDosha(groom, bride)],
  };
}

/** Fixed sentences the tool shows beside a result. Kept here so the claims test can read every one. */
export const READING_TEXT = {
  caveat: 'The score is the tradition’s own bookkeeping. Families and astrologers read it alongside much else, and it does not say how a relationship will turn out.',
  roles: 'Varna and Gana depend on which partner is counted as the groom. Every other koota gives the same points either way round.',
  manglik: 'Manglik (Mars) dosha is not checked on this page. If your family looks for it, ask an astrologer to read it from the full chart.',
  method: 'Moon positions are calculated on your device with the Lahiri ayanamsa, and each birth time is read in the birth place’s own time zone. The tables are the North-Indian ones most panchang publishers print; where publishers differ, the working says so.',
  uncertain: 'The Moon is close to the edge of a sign or a birth star at this time, so a few minutes either way could change a koota. Check the time on the birth record, or use the quick path.',
  dayChange: 'The Moon changes sign or birth star during that day, so without a birth time this reading could be wrong. Use the quick path if you know the Moon sign and birth star.',
  quickIntro: 'Know the Moon sign and birth star from an existing kundli? Choose them here instead of entering a birth time.',
} as const;

/** Every string a reader can meet that does not come from a person's own entries. */
export function readingTexts(result: AshtakootResult): string[] {
  return [
    ...Object.values(READING_TEXT), DOSHA_NOTE, ...Object.values(KOOTA_COMPARES),
    result.tier.label, ...result.kootas.flatMap((k) => [k.compares, k.groom, k.bride, k.working]),
    ...result.doshas.flatMap((d) => [d.name, d.summary, ...d.exceptions.map((e) => e.text)]),
  ];
}
