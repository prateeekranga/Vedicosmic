/**
 * Reference tables for Ashtakoota guna milan (the eight-factor, 36-point matching of two Moon
 * placements). The tradition is North-Indian: it is the one most panchang publishers and
 * matching programs print. Checked on 6 December 2026 against these published tables:
 *
 *   - Saravali, "Yoni/Gana koota" pages, the Maitreya implementation (saravali.github.io)
 *   - OnlineJyotish ashta-kootalu articles (onlinejyotish.com): Vashya, Yoni, Gana
 *   - Astrotalk koota pages and its printed worked example (astrotalk.com)
 *   - Astrocentral and Cosmiqe Yoni charts, FindYourFate friendship and Gana tables
 *   - Drik Panchang kundali-match tutorial and Dekho Panchang "matching" (scoring rules,
 *     Tara, Bhakoot and Nadi exceptions)
 *
 * Where reputable publishers disagree the choice is named next to the table. Nothing here is a
 * prediction; the points are the tradition's own bookkeeping.
 */

export const RASHI_NAMES = [
  'Mesha', 'Vrishabha', 'Mithuna', 'Karka', 'Simha', 'Kanya',
  'Tula', 'Vrishchika', 'Dhanu', 'Makara', 'Kumbha', 'Meena',
] as const;

/** Western names, for people who know their Moon sign that way. */
export const RASHI_ENGLISH = [
  'Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo',
  'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces',
] as const;

export const rashiLabel = (i: number): string => `${RASHI_NAMES[i]} (${RASHI_ENGLISH[i]})`;

/* ------------------------------------------------------------------------------------ Varna */

export type Varna = 'Brahmin' | 'Kshatriya' | 'Vaishya' | 'Shudra';
/** Rank used by the rule "the groom's varna must not be lower than the bride's". */
export const VARNA_RANK: Record<Varna, number> = { Brahmin: 4, Kshatriya: 3, Vaishya: 2, Shudra: 1 };
/**
 * Varna of each Moon sign: water signs Brahmin, fire Kshatriya, earth Vaishya, air Shudra.
 * Agreed by Hindutone, RoxyAPI, Drik Panchang and the other publishers consulted; FindYourFate
 * swaps the earth and air signs, which is treated as a transcription slip.
 */
export const VARNA_BY_RASHI: readonly Varna[] = [
  'Kshatriya', 'Vaishya', 'Shudra', 'Brahmin', 'Kshatriya', 'Vaishya',
  'Shudra', 'Brahmin', 'Kshatriya', 'Vaishya', 'Shudra', 'Brahmin',
];

/* ----------------------------------------------------------------------------------- Vashya */

export type VashyaGroup = 'Chatushpada' | 'Manava' | 'Jalachara' | 'Vanachara' | 'Keeta';
export const VASHYA_ORDER: readonly VashyaGroup[] = ['Chatushpada', 'Manava', 'Jalachara', 'Vanachara', 'Keeta'];
/** The meaning usually given to each group. */
export const VASHYA_MEANING: Record<VashyaGroup, string> = {
  Chatushpada: 'four-footed', Manava: 'human', Jalachara: 'water-dwelling', Vanachara: 'wild beast', Keeta: 'insect',
};
/**
 * Vashya group by Moon sign. Sagittarius and Capricorn are split at 15 degrees: Dhanu's first half
 * is Manava and its second Chatushpada; Makara's first half is Chatushpada and its second
 * Jalachara (Astrotalk, OnlineJyotish, Dekho Panchang, Astrocentral, Astroyogi all agree). Some
 * simpler tables give each of those signs a single group; that is not followed here.
 */
export function vashyaGroup(rashi: number, degreeInRashi: number): VashyaGroup {
  const second = degreeInRashi >= 15;
  switch (rashi) {
    case 0: case 1: return 'Chatushpada';
    case 2: case 5: case 6: case 10: return 'Manava';
    case 3: case 11: return 'Jalachara';
    case 4: return 'Vanachara';
    case 7: return 'Keeta';
    case 8: return second ? 'Chatushpada' : 'Manava';
    default: return second ? 'Jalachara' : 'Chatushpada'; // 9, Makara
  }
}
/** True where the group depends on which half of the sign the Moon is in. */
export const vashyaSplitSign = (rashi: number): boolean => rashi === 8 || rashi === 9;

/**
 * Points for each pair of groups, as printed by Astrotalk (rows groom, columns bride). The table is
 * symmetric, so the direction does not matter. Publishers differ on a few cells: OnlineJyotish and
 * Saravali give Jalachara with Vanachara 1 where Astrotalk gives 0, and Astroyogi prints 1.5 for
 * Chatushpada with Vanachara. The Astrotalk table is used because it is the complete one most
 * widely reproduced.
 */
export const VASHYA_MATRIX: readonly (readonly number[])[] = [
  [2, 1, 1, 0, 1],
  [1, 2, 0.5, 0, 1],
  [1, 0.5, 2, 0, 1],
  [0, 0, 0, 2, 0],
  [1, 1, 1, 0, 2],
];
export function vashyaPoints(a: VashyaGroup, b: VashyaGroup): number {
  return VASHYA_MATRIX[VASHYA_ORDER.indexOf(a)][VASHYA_ORDER.indexOf(b)];
}

/* -------------------------------------------------------------------------------------- Tara */

/** The nine taras in counting order. A count of 9 (remainder 0) is the ninth, Ati-Mitra. */
export const TARA_NAMES = [
  'Janma', 'Sampat', 'Vipat', 'Kshema', 'Pratyari', 'Sadhaka', 'Vadha (Naidhana)', 'Mitra', 'Ati-Mitra',
] as const;
/** Tara positions (1-9) that the tradition lists as unfavourable: Vipat, Pratyari, Vadha. */
export const TARA_UNFAVOURABLE: ReadonlySet<number> = new Set([3, 5, 7]);

/* -------------------------------------------------------------------------------------- Yoni */

export const YONI_NAMES = [
  'Horse', 'Elephant', 'Sheep', 'Serpent', 'Dog', 'Cat', 'Rat',
  'Cow', 'Buffalo', 'Tiger', 'Deer', 'Monkey', 'Mongoose', 'Lion',
] as const;

/** The seven pairs every publisher gives 0 points. */
export const YONI_ENEMY_PAIRS: readonly (readonly [string, string])[] = [
  ['Horse', 'Buffalo'], ['Elephant', 'Lion'], ['Sheep', 'Monkey'], ['Serpent', 'Mongoose'],
  ['Dog', 'Deer'], ['Cat', 'Rat'], ['Cow', 'Tiger'],
];

/**
 * 14 x 14 Yoni points (same animal 4, friendly 3, neutral 2, unfriendly 1, enemy 0). Base: the
 * table printed by Saravali (Maitreya implementation), which Astrocentral reproduces cell for cell
 * except two. In the Maitreya print Deer-with-Horse reads 1 while Horse-with-Deer reads 3, and
 * Lion-with-Buffalo reads 2 while Buffalo-with-Lion reads 1. Cosmiqe (citing Muhurta Chintamani),
 * Astrocentral and the friendship list on aaps.space make Horse and Deer friends (3) and Buffalo
 * and Lion unfriendly (1), so both cells are made to match their mirror and the table is symmetric.
 * Cosmiqe's 27 x 27 chart separates male and female nakshatras and differs from this table in many
 * other cells; that scheme is not used.
 */
export const YONI_MATRIX: readonly (readonly number[])[] = [
  /* Horse    */ [4, 2, 2, 3, 2, 2, 2, 1, 0, 1, 3, 3, 2, 1],
  /* Elephant */ [2, 4, 3, 3, 2, 2, 2, 2, 3, 1, 2, 3, 2, 0],
  /* Sheep    */ [2, 3, 4, 2, 1, 2, 1, 3, 3, 1, 2, 0, 3, 1],
  /* Serpent  */ [3, 3, 2, 4, 2, 1, 1, 1, 1, 2, 2, 2, 0, 2],
  /* Dog      */ [2, 2, 1, 2, 4, 2, 1, 2, 2, 1, 0, 2, 1, 1],
  /* Cat      */ [2, 2, 2, 1, 2, 4, 0, 2, 2, 1, 3, 3, 2, 1],
  /* Rat      */ [2, 2, 1, 1, 1, 0, 4, 2, 2, 2, 2, 2, 1, 2],
  /* Cow      */ [1, 2, 3, 1, 2, 2, 2, 4, 3, 0, 3, 2, 2, 1],
  /* Buffalo  */ [0, 3, 3, 1, 2, 2, 2, 3, 4, 1, 2, 2, 2, 1],
  /* Tiger    */ [1, 1, 1, 2, 1, 1, 2, 0, 1, 4, 1, 1, 2, 1],
  /* Deer     */ [3, 2, 2, 2, 0, 3, 2, 3, 2, 1, 4, 2, 2, 1],
  /* Monkey   */ [3, 3, 0, 2, 2, 3, 2, 2, 2, 1, 2, 4, 3, 2],
  /* Mongoose */ [2, 2, 3, 0, 1, 2, 1, 2, 2, 2, 2, 3, 4, 2],
  /* Lion     */ [1, 0, 1, 2, 1, 1, 2, 1, 1, 1, 1, 2, 2, 4],
];

/* ------------------------------------------------------------------------------ Graha Maitri */

export type Graha = 'Sun' | 'Moon' | 'Mars' | 'Mercury' | 'Jupiter' | 'Venus' | 'Saturn';
export const RASHI_LORD: readonly Graha[] = [
  'Mars', 'Venus', 'Mercury', 'Moon', 'Sun', 'Mercury',
  'Venus', 'Mars', 'Jupiter', 'Saturn', 'Saturn', 'Jupiter',
];
export type Relation = 'friend' | 'neutral' | 'enemy';
/**
 * Natural (naisargika) friendship, as each planet regards the others. FindYourFate, Astrocentral
 * and Drik Panchang print the same lists. Mercury regards the Moon as an enemy while the Moon
 * regards Mercury as a friend, which is why Moon with Mercury scores low.
 */
const FRIENDS: Record<Graha, { friend: Graha[]; enemy: Graha[] }> = {
  Sun: { friend: ['Moon', 'Mars', 'Jupiter'], enemy: ['Venus', 'Saturn'] },
  Moon: { friend: ['Sun', 'Mercury'], enemy: [] },
  Mars: { friend: ['Sun', 'Moon', 'Jupiter'], enemy: ['Mercury'] },
  Mercury: { friend: ['Sun', 'Venus'], enemy: ['Moon'] },
  Jupiter: { friend: ['Sun', 'Moon', 'Mars'], enemy: ['Mercury', 'Venus'] },
  Venus: { friend: ['Mercury', 'Saturn'], enemy: ['Sun', 'Moon'] },
  Saturn: { friend: ['Mercury', 'Venus'], enemy: ['Sun', 'Moon', 'Mars'] },
};
/** How `from` regards `to`. */
export function relationOf(from: Graha, to: Graha): Relation {
  const f = FRIENDS[from];
  return f.friend.includes(to) ? 'friend' : f.enemy.includes(to) ? 'enemy' : 'neutral';
}
/**
 * Points from the two planets' views of each other: both friends 5, friend and neutral 4, both
 * neutral 3, friend and enemy 1, neutral and enemy 0.5, both enemies 0 (Drik Panchang, Dekho
 * Panchang, Hindutone, Astrocentral). Saravali's page prints 2 and 1 for the last two; the
 * majority scale is used. The same planet counts as mutual friends.
 */
export function grahaMaitriPoints(a: Graha, b: Graha): number {
  if (a === b) return 5;
  const rank = { friend: 0, neutral: 1, enemy: 2 } as const;
  const [x, y] = [relationOf(a, b), relationOf(b, a)].sort((p, q) => rank[p] - rank[q]);
  if (x === 'friend' && y === 'friend') return 5;
  if (x === 'friend' && y === 'neutral') return 4;
  if (x === 'neutral' && y === 'neutral') return 3;
  if (x === 'friend' && y === 'enemy') return 1;
  if (x === 'neutral' && y === 'enemy') return 0.5;
  return 0;
}
export const areMutualFriends = (a: Graha, b: Graha): boolean => relationOf(a, b) === 'friend' && relationOf(b, a) === 'friend';
/** Neither regards the other as an enemy. */
export const areFriendlyOrNeutral = (a: Graha, b: Graha): boolean => relationOf(a, b) !== 'enemy' && relationOf(b, a) !== 'enemy';

/* -------------------------------------------------------------------------------------- Gana */

export type Gana = 'Deva' | 'Manushya' | 'Rakshasa';
export const GANA_ORDER: readonly Gana[] = ['Deva', 'Manushya', 'Rakshasa'];
/**
 * Gana points with the rows the GROOM's gana and the columns the BRIDE's: Deva groom with Manushya
 * bride 6, Manushya groom with Deva bride 5, Rakshasa groom with Deva bride 1, and 0 for a
 * Rakshasa groom with a Manushya bride, a Deva groom with a Rakshasa bride and a Manushya groom
 * with a Rakshasa bride. Those zeros are exactly the cases Astromitra lists as Gana dosha (a
 * Manushya woman with a Rakshasa man, a Rakshasa woman with a Deva or Manushya man). The same
 * numbers reproduce all eight totals Swarnsiddhi prints for its worked example, and fit
 * FindYourFate's table. The opposite reading (the same numbers with the bride on the rows) is the
 * one Saravali's Maitreya page and OnlineJyotish label "Bride" and Astrotalk's printed example
 * follows (Deva bride, Rakshasa groom, 0). Other publishers print a symmetric table or give
 * Manushya with Rakshasa 1. `ganaPoints` can read either direction.
 */
export const GANA_MATRIX_GROOM_ROWS: readonly (readonly number[])[] = [
  [6, 6, 0],
  [5, 6, 0],
  [1, 0, 6],
];
export type GanaReading = 'groom-rows' | 'bride-rows';
export function ganaPoints(bride: Gana, groom: Gana, reading: GanaReading = 'groom-rows'): number {
  const [g, b] = [GANA_ORDER.indexOf(groom), GANA_ORDER.indexOf(bride)];
  return reading === 'groom-rows' ? GANA_MATRIX_GROOM_ROWS[g][b] : GANA_MATRIX_GROOM_ROWS[b][g];
}

/* ------------------------------------------------------------------------------------- Bands */

/**
 * How many publishers describe totals. 18 of 36 is the benchmark almost all of them quote; they
 * differ on the higher bands. These labels describe the number only.
 */
export const GUNA_MILAN_TIERS = [
  { min: 0, max: 17.5, label: 'Below the traditional 18-point mark', tone: 'neutral' as const },
  { min: 18, max: 24.5, label: 'At or above the traditional 18-point mark', tone: 'cyan' as const },
  { min: 25, max: 32.5, label: 'Well above the 18-point mark', tone: 'gold' as const },
  { min: 33, max: 36, label: 'In the highest band', tone: 'success' as const },
];

/** Nakshatra index (0-26) whose span covers the given sidereal longitude. */
export const NAKSHATRA_SPAN = 360 / 27;
