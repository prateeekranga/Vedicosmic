/**
 * Ashtakoota guna milan: table shapes and published values, symmetry as the tradition defines it,
 * worked examples printed by other publishers, spot cells of a published nakshatra chart, the
 * nakshatra-pada-to-sign map, and the claims rule for every reading string the tool can show.
 * Sources are named in src/data/ashtakoot.ts; each worked example below names its own.
 */
import { describe, expect, it } from 'vitest';
import { claimHits } from './helpers/claims';
import { NAKSHATRAS } from '@/data/nakshatras';
import {
  GANA_MATRIX_GROOM_ROWS, GUNA_MILAN_TIERS, RASHI_ENGLISH, RASHI_LORD, RASHI_NAMES, TARA_UNFAVOURABLE, VARNA_BY_RASHI,
  VASHYA_MATRIX, VASHYA_ORDER, YONI_ENEMY_PAIRS, YONI_MATRIX, YONI_NAMES, ganaPoints, grahaMaitriPoints, relationOf,
  vashyaGroup, vashyaPoints, type Graha,
} from '@/data/ashtakoot';
import {
  KOOTA_COMPARES, ashtakootMilan, bhakootPair, needsHalfOfSign, placementFromChoice, placementFromLongitude,
  rashisOfNakshatra, readingTexts, taraPosition, type BirthMoonPlacement,
} from '@/lib/ashtakoot';
import { matchPeople, partnerMoon } from '@/lib/matchmaking';
import content from '@/content/toolContent/kundali-matching';

const star = (name: string) => NAKSHATRAS.findIndex((n) => n.name === name);
const sign = (english: string) => RASHI_ENGLISH.indexOf(english as never);
const SPAN = 360 / 27;
/** A Moon placement from a star and sign (and the half of the sign where it matters). */
const moon = (n: string, r: string, half?: 'first' | 'second'): BirthMoonPlacement => {
  const p = placementFromChoice(star(n), sign(r), half);
  if (!p) throw new Error(`${n} is not in ${r}`);
  return p;
};
const scores = (g: BirthMoonPlacement, b: BirthMoonPlacement, opts = {}) => {
  const r = ashtakootMilan(g, b, opts);
  return { kootas: r.kootas.map((k) => k.score), total: r.total };
};
const GRAHAS: Graha[] = ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn'];

/** Every (star, sign, half) a Moon can be in, as the quick path offers them. */
const allPlacements: BirthMoonPlacement[] = NAKSHATRAS.flatMap((_, n) => rashisOfNakshatra(n).flatMap((r) =>
  needsHalfOfSign(n, r) ? [placementFromChoice(n, r, 'first')!, placementFromChoice(n, r, 'second')!] : [placementFromChoice(n, r)!]));

describe('classification of the 27 nakshatras', () => {
  const names = (pick: (n: (typeof NAKSHATRAS)[number]) => string, value: string) => NAKSHATRAS.filter((n) => pick(n) === value).map((n) => n.name);

  it('Gana: nine each, as every publisher lists them', () => {
    expect(names((n) => n.gana, 'Deva')).toEqual(['Ashwini', 'Mrigashira', 'Punarvasu', 'Pushya', 'Hasta', 'Swati', 'Anuradha', 'Shravana', 'Revati']);
    expect(names((n) => n.gana, 'Manushya')).toEqual(['Bharani', 'Rohini', 'Ardra', 'Purva Phalguni', 'Uttara Phalguni', 'Purva Ashadha', 'Uttara Ashadha', 'Purva Bhadrapada', 'Uttara Bhadrapada']);
    expect(names((n) => n.gana, 'Rakshasa')).toEqual(['Krittika', 'Ashlesha', 'Magha', 'Chitra', 'Vishakha', 'Jyeshtha', 'Mula', 'Dhanishta', 'Shatabhisha']);
  });

  it('Nadi: nine each, in the zig-zag order Aadi, Madhya, Antya, Antya, Madhya, Aadi', () => {
    expect(names((n) => n.nadi, 'Aadi')).toEqual(['Ashwini', 'Ardra', 'Punarvasu', 'Uttara Phalguni', 'Hasta', 'Jyeshtha', 'Mula', 'Shatabhisha', 'Purva Bhadrapada']);
    expect(names((n) => n.nadi, 'Madhya')).toEqual(['Bharani', 'Mrigashira', 'Pushya', 'Purva Phalguni', 'Chitra', 'Anuradha', 'Purva Ashadha', 'Dhanishta', 'Uttara Bhadrapada']);
    expect(names((n) => n.nadi, 'Antya')).toEqual(['Krittika', 'Rohini', 'Ashlesha', 'Magha', 'Swati', 'Vishakha', 'Uttara Ashadha', 'Shravana', 'Revati']);
    const order = ['Aadi', 'Madhya', 'Antya', 'Antya', 'Madhya', 'Aadi'];
    NAKSHATRAS.forEach((n, i) => expect(n.nadi, n.name).toBe(order[i % 6]));
  });

  it('Yoni: the animal of every nakshatra (thirteen animals twice, the mongoose once)', () => {
    const animal = Object.fromEntries(NAKSHATRAS.map((n) => [n.name, YONI_NAMES[n.yoniIndex]]));
    expect(animal).toEqual({
      Ashwini: 'Horse', Shatabhisha: 'Horse', Bharani: 'Elephant', Revati: 'Elephant', Krittika: 'Sheep', Pushya: 'Sheep',
      Rohini: 'Serpent', Mrigashira: 'Serpent', Ardra: 'Dog', Mula: 'Dog', Punarvasu: 'Cat', Ashlesha: 'Cat',
      Magha: 'Rat', 'Purva Phalguni': 'Rat', 'Uttara Phalguni': 'Cow', 'Uttara Bhadrapada': 'Cow',
      Hasta: 'Buffalo', Swati: 'Buffalo', Chitra: 'Tiger', Vishakha: 'Tiger', Anuradha: 'Deer', Jyeshtha: 'Deer',
      'Purva Ashadha': 'Monkey', Shravana: 'Monkey', 'Uttara Ashadha': 'Mongoose', Dhanishta: 'Lion', 'Purva Bhadrapada': 'Lion',
    });
    const counts = YONI_NAMES.map((_, i) => NAKSHATRAS.filter((n) => n.yoniIndex === i).length);
    expect(counts.filter((c) => c === 2)).toHaveLength(13);
    expect(counts[YONI_NAMES.indexOf('Mongoose')]).toBe(1);
  });

  it('Varna of the signs: water Brahmin, fire Kshatriya, earth Vaishya, air Shudra', () => {
    const by = (v: string) => RASHI_ENGLISH.filter((_, i) => VARNA_BY_RASHI[i] === v);
    expect(by('Brahmin')).toEqual(['Cancer', 'Scorpio', 'Pisces']);
    expect(by('Kshatriya')).toEqual(['Aries', 'Leo', 'Sagittarius']);
    expect(by('Vaishya')).toEqual(['Taurus', 'Virgo', 'Capricorn']);
    expect(by('Shudra')).toEqual(['Gemini', 'Libra', 'Aquarius']);
  });

  it('Rashi lords', () => {
    expect(RASHI_LORD).toEqual(['Mars', 'Venus', 'Mercury', 'Moon', 'Sun', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Saturn', 'Jupiter']);
    expect(RASHI_NAMES).toHaveLength(12);
  });
});

describe('Vashya', () => {
  it('groups: whole signs, and Dhanu and Makara split at 15 degrees', () => {
    const g = (s: string, deg = 5) => vashyaGroup(sign(s), deg);
    expect(['Aries', 'Taurus'].map((s) => g(s))).toEqual(['Chatushpada', 'Chatushpada']);
    expect(['Gemini', 'Virgo', 'Libra', 'Aquarius'].map((s) => g(s))).toEqual(['Manava', 'Manava', 'Manava', 'Manava']);
    expect(['Cancer', 'Pisces'].map((s) => g(s))).toEqual(['Jalachara', 'Jalachara']);
    expect(g('Leo')).toBe('Vanachara');
    expect(g('Scorpio')).toBe('Keeta');
    expect([g('Sagittarius', 14.9), g('Sagittarius', 15)]).toEqual(['Manava', 'Chatushpada']);
    expect([g('Capricorn', 14.9), g('Capricorn', 15)]).toEqual(['Chatushpada', 'Jalachara']);
  });

  it('matrix: 5 by 5, full marks on the diagonal, symmetric, steps of a half, 0 to 2', () => {
    expect(VASHYA_MATRIX).toHaveLength(5);
    VASHYA_MATRIX.forEach((row, i) => {
      expect(row).toHaveLength(5);
      expect(row[i]).toBe(2);
      row.forEach((v, j) => { expect(v).toBe(VASHYA_MATRIX[j][i]); expect((v * 2) % 1).toBe(0); expect(v).toBeGreaterThanOrEqual(0); expect(v).toBeLessThanOrEqual(2); });
    });
    // Cells printed by Astrotalk and OnlineJyotish alike.
    expect(vashyaPoints('Manava', 'Jalachara')).toBe(0.5);
    expect(vashyaPoints('Chatushpada', 'Manava')).toBe(1);
    expect(vashyaPoints('Vanachara', 'Keeta')).toBe(0);
    expect(VASHYA_ORDER).toHaveLength(5);
  });
});

describe('Yoni matrix', () => {
  it('is 14 by 14, symmetric, 4 on the diagonal, 0 to 4', () => {
    expect(YONI_MATRIX).toHaveLength(14);
    YONI_MATRIX.forEach((row, i) => {
      expect(row).toHaveLength(14);
      expect(row[i]).toBe(4);
      row.forEach((v, j) => { expect(v).toBe(YONI_MATRIX[j][i]); expect([0, 1, 2, 3, 4]).toContain(v); if (i !== j) expect(v).toBeLessThan(4); });
    });
  });

  it('gives 0 to exactly the seven enemy pairs every publisher lists', () => {
    const zeros: string[] = [];
    YONI_MATRIX.forEach((row, i) => row.forEach((v, j) => { if (v === 0 && i < j) zeros.push(`${YONI_NAMES[i]}-${YONI_NAMES[j]}`); }));
    const expected = YONI_ENEMY_PAIRS.map(([a, b]) => [YONI_NAMES.indexOf(a as never), YONI_NAMES.indexOf(b as never)].sort((x, y) => x - y)).map(([i, j]) => `${YONI_NAMES[i]}-${YONI_NAMES[j]}`);
    expect(zeros.sort()).toEqual(expected.sort());
    expect(zeros).toHaveLength(7);
  });

  it('keeps the friendly pairs several publishers list at 3, and the printed examples', () => {
    const y = (a: string, b: string) => YONI_MATRIX[YONI_NAMES.indexOf(a as never)][YONI_NAMES.indexOf(b as never)];
    for (const [a, b] of [['Horse', 'Serpent'], ['Horse', 'Deer'], ['Horse', 'Monkey'], ['Elephant', 'Sheep'], ['Elephant', 'Serpent'], ['Elephant', 'Buffalo'], ['Elephant', 'Monkey'],
      ['Sheep', 'Cow'], ['Sheep', 'Buffalo'], ['Sheep', 'Mongoose'], ['Cat', 'Deer'], ['Cat', 'Monkey'], ['Cow', 'Buffalo'], ['Cow', 'Deer'], ['Monkey', 'Mongoose']]) {
      expect(y(a, b), `${a}-${b}`).toBe(3);
    }
    expect(y('Monkey', 'Tiger')).toBe(1); // Astrotalk's printed example
    expect(y('Serpent', 'Buffalo')).toBe(1); // Asksoma's printed example
  });
});

describe('Graha Maitri', () => {
  it('natural friendship as FindYourFate, Astrocentral and Drik Panchang list it', () => {
    expect(relationOf('Sun', 'Moon')).toBe('friend');
    expect(relationOf('Sun', 'Mercury')).toBe('neutral');
    expect(relationOf('Sun', 'Venus')).toBe('enemy');
    expect(relationOf('Moon', 'Mercury')).toBe('friend');
    expect(relationOf('Mercury', 'Moon')).toBe('enemy');
    expect(relationOf('Jupiter', 'Venus')).toBe('enemy');
    expect(relationOf('Venus', 'Jupiter')).toBe('neutral');
    expect(relationOf('Saturn', 'Mars')).toBe('enemy');
    expect(relationOf('Mars', 'Saturn')).toBe('neutral');
  });

  it('points: symmetric, 5 for the same planet, only 0, 0.5, 1, 3, 4, 5', () => {
    for (const a of GRAHAS) for (const b of GRAHAS) {
      expect(grahaMaitriPoints(a, b)).toBe(grahaMaitriPoints(b, a));
      expect([0, 0.5, 1, 3, 4, 5]).toContain(grahaMaitriPoints(a, b));
    }
    for (const a of GRAHAS) expect(grahaMaitriPoints(a, a)).toBe(5);
  });

  it('matches the published scale on known pairs', () => {
    const p = grahaMaitriPoints;
    expect(p('Venus', 'Mercury')).toBe(5);   // mutual friends (Asksoma's example)
    expect(p('Saturn', 'Mercury')).toBe(4);  // Astrotalk's example
    expect(p('Sun', 'Venus')).toBe(0);       // mutual enemies
    expect(p('Moon', 'Mercury')).toBe(1);    // friend and enemy
    expect(p('Moon', 'Venus')).toBe(0.5);    // neutral and enemy
    expect(p('Mars', 'Venus')).toBe(3);      // both neutral
    expect(p('Sun', 'Mercury')).toBe(4);     // friend and neutral
  });
});

describe('Gana', () => {
  it('matrix is 3 by 3 with 6 on the diagonal and is the one table that depends on direction', () => {
    GANA_MATRIX_GROOM_ROWS.forEach((row, i) => expect(row[i]).toBe(6));
    expect(ganaPoints('Manushya', 'Deva')).toBe(6); // Deva groom, Manushya bride
    expect(ganaPoints('Deva', 'Manushya')).toBe(5); // Manushya groom, Deva bride
    expect(ganaPoints('Deva', 'Rakshasa')).toBe(1); // Rakshasa groom, Deva bride
    expect(ganaPoints('Rakshasa', 'Deva')).toBe(0);
    expect(ganaPoints('Manushya', 'Rakshasa')).toBe(0);
    expect(ganaPoints('Rakshasa', 'Manushya')).toBe(0);
    // The opposite reading is the transpose.
    for (const a of ['Deva', 'Manushya', 'Rakshasa'] as const) for (const b of ['Deva', 'Manushya', 'Rakshasa'] as const) {
      expect(ganaPoints(a, b, 'bride-rows')).toBe(ganaPoints(b, a, 'groom-rows'));
    }
  });
});

describe('Tara and Bhakoot counting', () => {
  it('counts inclusively and folds to nine', () => {
    expect(taraPosition(star('Rohini'), star('Rohini'))).toBe(1);
    expect(taraPosition(star('Rohini'), star('Mrigashira'))).toBe(2);
    expect(taraPosition(star('Mrigashira'), star('Rohini'))).toBe(9); // 26 stars on, remainder 0
    expect(taraPosition(star('Shravana'), star('Chitra'))).toBe(2);
    expect(taraPosition(star('Chitra'), star('Shravana'))).toBe(9);
    expect([...TARA_UNFAVOURABLE].sort()).toEqual([3, 5, 7]);
  });

  it('scores 3 or 1.5 and is symmetric: the two counts always total 11 modulo 9, so both are never unfavourable', () => {
    for (const a of allPlacements) for (const b of allPlacements) {
      const t = ashtakootMilan(a, b).kootas[2];
      expect([1.5, 3]).toContain(t.score);
      expect(t.score).toBe(ashtakootMilan(b, a).kootas[2].score);
    }
    // Ashwini to Bharani: position 2 and 27 folded to 9, both favourable. Ashwini to Krittika: 3 and 26 folded to 8, one favourable.
    expect(ashtakootMilan(moon('Ashwini', 'Aries'), moon('Bharani', 'Aries')).kootas[2].score).toBe(3);
    expect(ashtakootMilan(moon('Ashwini', 'Aries'), moon('Krittika', 'Aries')).kootas[2].score).toBe(1.5);
  });

  it('Bhakoot dosha positions are 2/12, 5/9 and 6/8, and the verdict is the same both ways', () => {
    expect([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(bhakootPair)).toEqual([null, '2/12', null, null, '5/9', '6/8', null, '6/8', '5/9', null, null, '2/12']);
    for (const a of allPlacements) for (const b of allPlacements) {
      expect(ashtakootMilan(a, b).kootas[6].score).toBe(ashtakootMilan(b, a).kootas[6].score);
    }
  });
});

describe('totals and ranges', () => {
  const MAX = { varna: 1, vashya: 2, tara: 3, yoni: 4, grahaMaitri: 5, gana: 6, bhakoot: 7, nadi: 8 };
  it('the eight maxima add to 36 and no pair breaks them', () => {
    expect(Object.values(MAX).reduce((s, v) => s + v, 0)).toBe(36);
    for (const a of allPlacements) for (const b of allPlacements) {
      const r = ashtakootMilan(a, b);
      expect(r.kootas.map((k) => k.key)).toEqual(Object.keys(MAX));
      for (const k of r.kootas) {
        expect(k.max).toBe(MAX[k.key]);
        expect(k.score).toBeGreaterThanOrEqual(0);
        expect(k.score).toBeLessThanOrEqual(k.max);
        expect((k.score * 2) % 1).toBe(0);
      }
      expect(r.total).toBe(r.kootas.reduce((s, k) => s + k.score, 0));
      expect(r.total).toBeLessThanOrEqual(36);
      expect(r.max).toBe(36);
    }
  });

  it('a Moon matched with itself loses only the Nadi, which is the same by definition', () => {
    const r = ashtakootMilan(moon('Hasta', 'Virgo'), moon('Hasta', 'Virgo'));
    expect(r.kootas.map((k) => k.score)).toEqual([1, 2, 3, 4, 5, 6, 7, 0]);
    expect(r.total).toBe(28);
  });

  it('the tiers cover 0 to 36 without a gap or an overlap', () => {
    for (let t = 0; t <= 72; t++) expect(GUNA_MILAN_TIERS.filter((x) => t / 2 >= x.min && t / 2 <= x.max), String(t / 2)).toHaveLength(1);
  });
});

describe('symmetry exactly as the tradition defines it', () => {
  it('only Varna and Gana change when groom and bride are exchanged', () => {
    let varnaDiffers = 0, ganaDiffers = 0;
    for (const a of allPlacements) for (const b of allPlacements) {
      const x = ashtakootMilan(a, b).kootas, y = ashtakootMilan(b, a).kootas;
      x.forEach((k, i) => {
        if (k.key === 'varna') { if (k.score !== y[i].score) varnaDiffers++; }
        else if (k.key === 'gana') { if (k.score !== y[i].score) ganaDiffers++; }
        else expect(k.score, k.key).toBe(y[i].score);
      });
    }
    expect(varnaDiffers).toBeGreaterThan(0);
    expect(ganaDiffers).toBeGreaterThan(0);
  });

  it('Varna: the groom must rank equal or above the bride', () => {
    const brahmin = moon('Ashlesha', 'Cancer'), shudra = moon('Swati', 'Libra');
    expect(ashtakootMilan(brahmin, shudra).kootas[0].score).toBe(1);
    expect(ashtakootMilan(shudra, brahmin).kootas[0].score).toBe(0);
    expect(ashtakootMilan(shudra, shudra).kootas[0].score).toBe(1);
  });

  it('Nadi: the same nadi scores 0 and different nadis score 8', () => {
    for (const a of allPlacements) for (const b of allPlacements) {
      const same = NAKSHATRAS[a.nakshatraIndex].nadi === NAKSHATRAS[b.nakshatraIndex].nadi;
      expect(ashtakootMilan(a, b).kootas[7].score).toBe(same ? 0 : 8);
    }
  });
});

describe('worked examples printed by other publishers', () => {
  // Calcatools and Asksoma print a symmetric Deva-Manushya value (5 and 6 respectively), so they cannot tell the two
  // Gana readings apart; each is reproduced by the reading that gives its value, and the other differs by one point.
  it('Calcatools: bride Rohini in Taurus, groom Mrigashira in Taurus: 35 (all eight koota scores printed)', () => {
    const [groom, bride] = [moon('Mrigashira', 'Taurus'), moon('Rohini', 'Taurus')];
    expect(scores(groom, bride, { ganaReading: 'bride-rows' })).toEqual({ kootas: [1, 2, 3, 4, 5, 5, 7, 8], total: 35 });
    expect(scores(groom, bride).total).toBe(36);
  });

  it('Asksoma: groom Rohini in Taurus, bride Hasta in Virgo: 25', () => {
    const [groom, bride] = [moon('Rohini', 'Taurus'), moon('Hasta', 'Virgo')];
    expect(scores(groom, bride, { ganaReading: 'bride-rows' })).toEqual({ kootas: [1, 1, 3, 1, 5, 6, 0, 8], total: 25 });
    expect(scores(groom, bride).total).toBe(24);
  });

  it('Astrotalk: bride Shravana in Capricorn, groom Chitra in Virgo: 17.5 when Gana is read bride-rows, 18.5 by the default', () => {
    const groom = moon('Chitra', 'Virgo'), bride = moon('Shravana', 'Capricorn', 'second');
    expect(scores(groom, bride, { ganaReading: 'bride-rows' })).toEqual({ kootas: [1, 0.5, 3, 1, 4, 0, 0, 8], total: 17.5 });
    expect(scores(groom, bride)).toEqual({ kootas: [1, 0.5, 3, 1, 4, 1, 0, 8], total: 18.5 });
  });

  it('Swarnsiddhi: boy in Libra (Swati or Vishakha), girl in Taurus or Gemini: all eight printed totals', () => {
    const girls = [moon('Rohini', 'Taurus'), moon('Mrigashira', 'Taurus'), moon('Mrigashira', 'Gemini'), moon('Ardra', 'Gemini')];
    expect(girls.map((g) => scores(moon('Swati', 'Libra'), g).total)).toEqual([14.5, 24, 26, 27]);
    expect(girls.map((g) => scores(moon('Vishakha', 'Libra'), g).total)).toEqual([9.5, 18.5, 20.5, 20]);
  });

  it('the content page worked example is the Swarnsiddhi Swati and Mrigashira pair', () => {
    expect(scores(moon('Swati', 'Libra'), moon('Mrigashira', 'Gemini'))).toEqual({ kootas: [1, 2, 3, 1, 5, 6, 0, 8], total: 26 });
    expect(content.method.example).toContain('Varna 1, Vashya 2, Tara 3, Yoni 1, Graha Maitri 5, Gana 6, Bhakoot 0 and Nadi 8 give 26 of 36');
  });
});

describe('spot cells of a published nakshatra chart (Astromitra, scores out of 36)', () => {
  // [star A, padas, star B, padas, printed score, reproduced]. The chart gives one score per pair of stars and appears to add
  // back Bhakoot points where the same-lord or friendly-lord exception holds, so the check does the same, in either role order.
  // "reproduced" false marks cells that differ: mostly the chart's Vashya table, which is not the one used here.
  type Cell = [string, number[], string, number[], number, boolean];
  const ALL = [1, 2, 3, 4];
  const cells: Cell[] = [
    ['Ashwini', ALL, 'Purva Ashadha', ALL, 34, true], ['Purva Ashadha', ALL, 'Ashwini', ALL, 34, true],
    ['Ashwini', ALL, 'Purva Phalguni', ALL, 32, true], ['Purva Phalguni', ALL, 'Ashwini', ALL, 32, true],
    ['Anuradha', ALL, 'Revati', ALL, 33, true], ['Ashlesha', ALL, 'Pushya', ALL, 28, true],
    ['Chitra', [3, 4], 'Vishakha', [1, 2, 3], 34.5, true], ['Vishakha', [1, 2, 3], 'Chitra', [3, 4], 34.5, true],
    ['Dhanishta', [3, 4], 'Shatabhisha', ALL, 33, true], ['Hasta', ALL, 'Shatabhisha', ALL, 8.5, true],
    ['Jyeshtha', ALL, 'Anuradha', ALL, 30, true], ['Magha', ALL, 'Jyeshtha', ALL, 32, true],
    ['Magha', ALL, 'Purva Phalguni', ALL, 30, true], ['Magha', ALL, 'Uttara Ashadha', [2, 3, 4], 2.5, true],
    ['Magha', ALL, 'Shravana', ALL, 3.5, true], ['Magha', ALL, 'Swati', ALL, 10.5, true],
    ['Punarvasu', [1, 2, 3], 'Swati', ALL, 34, true], ['Purva Ashadha', ALL, 'Uttara Ashadha', [1], 35, true],
    ['Uttara Ashadha', [1], 'Purva Ashadha', ALL, 35, true], ['Purva Bhadrapada', [4], 'Uttara Bhadrapada', ALL, 33, true],
    ['Pushya', ALL, 'Punarvasu', [4], 34, true], ['Rohini', ALL, 'Magha', ALL, 10.5, true],
    ['Rohini', ALL, 'Mrigashira', [1, 2], 35, true], ['Shatabhisha', ALL, 'Chitra', [3, 4], 33, true],
    ['Swati', ALL, 'Hasta', ALL, 33.5, true], ['Uttara Bhadrapada', ALL, 'Revati', ALL, 33, true],
    ['Uttara Phalguni', [1], 'Purva Phalguni', ALL, 34, true],
    // Cells that differ, kept so the number of mismatches stays visible.
    ['Anuradha', ALL, 'Ashwini', ALL, 30.5, false], ['Ardra', ALL, 'Jyeshtha', ALL, 2, false],
    ['Ardra', ALL, 'Shatabhisha', ALL, 9, false], ['Ardra', ALL, 'Swati', ALL, 30, false],
    ['Ashwini', ALL, 'Hasta', ALL, 8, false], ['Bharani', ALL, 'Chitra', [1, 2], 3, false],
    ['Hasta', ALL, 'Mula', ALL, 11, false], ['Hasta', ALL, 'Pushya', ALL, 27.5, false],
    ['Krittika', [1], 'Mula', ALL, 31.5, false], ['Mrigashira', [1, 2], 'Shravana', ALL, 32, false],
    ['Punarvasu', [1, 2, 3], 'Jyeshtha', ALL, 5, false], ['Revati', ALL, 'Vishakha', [1, 2, 3], 5, false],
    ['Rohini', ALL, 'Ashlesha', ALL, 10, false], ['Rohini', ALL, 'Mrigashira', [3, 4], 32, false],
    ['Swati', ALL, 'Revati', ALL, 12, false],
  ];
  const at = (name: string, padas: number[]) => padas.map((p) => placementFromLongitude(star(name) * SPAN + (p - 0.5) * (SPAN / 4)));
  /** Totals in both role orders, with the Bhakoot points added back when a listed exception holds. */
  const totals = (a: BirthMoonPlacement, b: BirthMoonPlacement) => [[a, b], [b, a]].map(([g, br]) => {
    const r = ashtakootMilan(g, br);
    const bh = r.doshas.find((d) => d.key === 'bhakoot')!;
    return r.total + (bh.present && bh.exceptions.some((e) => e.applies) ? 7 : 0);
  });

  it('reproduces every cell marked as reproduced, and at least 27 of the 42 cells checked', () => {
    expect(cells.length).toBeGreaterThanOrEqual(30);
    expect(cells.filter((c) => c[5]).length).toBeGreaterThanOrEqual(27);
    for (const [a, pa, b, pb, printed, reproduced] of cells) {
      const hit = at(a, pa).some((x) => at(b, pb).some((y) => totals(x, y).includes(printed)));
      expect(hit, `${a} ${pa.join('')} with ${b} ${pb.join('')}: printed ${printed}`).toBe(reproduced);
    }
  });
});

describe('the 27 nakshatras by 4 padas map to the right sign', () => {
  it('pada number 1-108 runs through the signs nine at a time', () => {
    for (let n = 0; n < 27; n++) for (let pada = 1; pada <= 4; pada++) {
      const i = n * 4 + pada - 1;
      const p = placementFromLongitude(n * SPAN + (pada - 0.5) * (SPAN / 4));
      expect(p.nakshatraIndex).toBe(n);
      expect(p.pada).toBe(pada);
      expect(p.rashiIndex, `${NAKSHATRAS[n].name} pada ${pada}`).toBe(Math.floor(i / 9));
    }
  });

  it('known cases', () => {
    const at = (name: string, pada: number) => placementFromLongitude(star(name) * SPAN + (pada - 0.5) * (SPAN / 4)).rashiIndex;
    expect([1, 2, 3, 4].map((p) => at('Ashwini', p))).toEqual([0, 0, 0, 0]);
    expect([1, 2, 3, 4].map((p) => at('Krittika', p))).toEqual([0, 1, 1, 1]);
    expect([1, 2, 3, 4].map((p) => at('Mrigashira', p))).toEqual([1, 1, 2, 2]);
    expect([1, 2, 3, 4].map((p) => at('Punarvasu', p))).toEqual([2, 2, 2, 3]);
    expect([1, 2, 3, 4].map((p) => at('Uttara Ashadha', p))).toEqual([8, 9, 9, 9]);
    expect([1, 2, 3, 4].map((p) => at('Dhanishta', p))).toEqual([9, 9, 10, 10]);
    expect([1, 2, 3, 4].map((p) => at('Purva Bhadrapada', p))).toEqual([10, 10, 10, 11]);
    expect([1, 2, 3, 4].map((p) => at('Revati', p))).toEqual([11, 11, 11, 11]);
  });

  it('a nakshatra offers one or two signs, and nine of them offer two', () => {
    const counts = NAKSHATRAS.map((_, n) => rashisOfNakshatra(n).length);
    expect(counts.every((c) => c === 1 || c === 2)).toBe(true);
    expect(counts.filter((c) => c === 2)).toHaveLength(9);
  });

  it('the half of a sign matters only for Purva Ashadha in Dhanu and Shravana in Makara', () => {
    const need = NAKSHATRAS.flatMap((n, i) => rashisOfNakshatra(i).filter((r) => needsHalfOfSign(i, r)).map((r) => `${n.name}/${RASHI_ENGLISH[r]}`));
    expect(need).toEqual(['Purva Ashadha/Sagittarius', 'Shravana/Capricorn']);
    expect(placementFromChoice(star('Hasta'), sign('Libra'))).toBeNull();
    expect(placementFromChoice(99, 0)).toBeNull();
  });
});

describe('from birth details', () => {
  const delhi = { label: 'New Delhi, Delhi, India', lat: 28.6358, lon: 77.2245, zone: 'Asia/Kolkata' };
  it('uses the engine for the Moon and reports each partner', () => {
    const r = matchPeople(
      { kind: 'birth', name: 'A', date: '1990-04-12', time: '12:00', place: delhi },
      { kind: 'birth', name: 'B', date: '1992-08-23', time: '06:00', place: delhi },
    )!;
    expect(r.groom.placement.rashiIndex).toBe(sign('Libra'));
    expect(r.bride.placement.rashiIndex).toBe(sign('Taurus'));
    expect(r.ashtakoot.total).toBeGreaterThan(0);
    expect(r.swapped.total).toBeGreaterThanOrEqual(0);
  });

  it('survives bad input and an unknown time', () => {
    const bad = { kind: 'birth' as const, name: 'X', date: '1990-02-31', time: '12:00', place: delhi };
    expect(partnerMoon(bad)).toBeNull();
    expect(partnerMoon({ ...bad, date: '' })).toBeNull();
    expect(partnerMoon({ ...bad, date: '1990-04-12', time: '25:99x' })).toBeNull();
    expect(partnerMoon({ kind: 'chosen', name: 'Y', nakshatraIndex: 4, rashiIndex: 7 })).toBeNull();
    expect(matchPeople(bad, { ...bad, date: '1990-04-12' })).toBeNull();
    const unknownTime = partnerMoon({ ...bad, date: '1990-04-12', time: null })!;
    expect(unknownTime.placement.rashiIndex).toBeGreaterThanOrEqual(0);
    // The Moon passes from Swati to Vishakha on 12 April 1990, so an unknown time is flagged.
    expect(unknownTime.changesThatDay).toBe(true);
  });
});

describe('doshas and their listed exceptions', () => {
  it('Nadi: marked for the same nadi, with the exceptions that hold shown', () => {
    const d = ashtakootMilan(moon('Ashwini', 'Aries'), moon('Hasta', 'Virgo')).doshas[0];
    expect(d.present).toBe(true);
    expect(d.exceptions.map((e) => e.applies)).toEqual([false, false, false]);
    const sameStar = ashtakootMilan(moon('Krittika', 'Aries'), moon('Krittika', 'Taurus')).doshas[0];
    expect(sameStar.present).toBe(true);
    expect(sameStar.exceptions[0].applies).toBe(true);
    expect(sameStar.exceptions[2].applies).toBeNull(); // pada not entered
    expect(ashtakootMilan(moon('Ashwini', 'Aries'), moon('Bharani', 'Aries')).doshas[0].present).toBe(false);
  });

  it('Bhakoot: same lord and mutual friends', () => {
    const sameLord = ashtakootMilan(moon('Ashwini', 'Aries'), moon('Vishakha', 'Scorpio')).doshas[1]; // Mesha and Vrishchika, both Mars
    expect(sameLord.present).toBe(true);
    expect(sameLord.exceptions[0].applies).toBe(true);
    const friends = ashtakootMilan(moon('Rohini', 'Taurus'), moon('Hasta', 'Virgo')).doshas[1]; // Venus and Mercury
    expect(friends.present).toBe(true);
    expect(friends.exceptions.map((e) => e.applies)).toEqual([false, true]);
    expect(ashtakootMilan(moon('Ashwini', 'Aries'), moon('Rohini', 'Taurus')).doshas[1].present).toBe(true); // 2 and 12
    expect(ashtakootMilan(moon('Ashwini', 'Aries'), moon('Ardra', 'Gemini')).doshas[1].present).toBe(false);
  });
});

describe('claims rule', () => {
  it('no reading string the tool can show makes a prediction or a guarantee', () => {
    const texts = new Set<string>(Object.values(KOOTA_COMPARES));
    for (const a of allPlacements) for (const b of allPlacements) readingTexts(ashtakootMilan(a, b)).forEach((t) => texts.add(t));
    GUNA_MILAN_TIERS.forEach((t) => texts.add(t.label));
    expect([...texts].length).toBeGreaterThan(50);
    expect(claimHits([...texts])).toEqual([]);
  });

  it('the page content passes it too, and never says best, accurate or guaranteed', () => {
    const c = content;
    const all = [c.lede, ...c.about.paragraphs, ...c.howToUse.steps.flatMap((s) => [s.name, s.text]), ...c.howToRead.items.flatMap((i) => [i.term, i.text]),
      ...c.method.paragraphs, c.method.example ?? '', ...(c.method.limits ?? []), ...c.faq.items.flatMap((f) => [f.header, f.body]), ...c.features];
    expect(claimHits(all)).toEqual([]);
    expect(all.join(' ')).not.toMatch(/\b(best|accurate|guarantee)/i);
    expect(all.join(' ')).not.toMatch(/[<>]|https?:|\]\(|\*\*/);
  });
});

describe('content file', () => {
  const words = (s: string) => s.trim().split(/\s+/).filter(Boolean).length;
  it('keeps to the length and question rules for the page', () => {
    const c = content;
    const total = words([c.lede, ...c.about.paragraphs, ...c.howToUse.steps.flatMap((s) => [s.name, s.text]), ...c.howToRead.items.flatMap((i) => [i.term, i.text]),
      ...c.method.paragraphs, c.method.example ?? '', ...(c.method.limits ?? []), ...c.faq.items.flatMap((f) => [f.header, f.body])].join(' '));
    expect(total).toBeGreaterThanOrEqual(700);
    // 1,200 since 20 Dec 2026, when the page gained the line on names and the question on matching by name alone.
    expect(total).toBeLessThanOrEqual(1200);
    expect(c.faq.items.length).toBeGreaterThanOrEqual(5);
    expect(c.faq.items.length).toBeLessThanOrEqual(7);
    for (const f of c.faq.items) {
      expect(f.id).toMatch(/^km-/);
      expect(words(f.body), f.id).toBeGreaterThanOrEqual(40);
      expect(words(f.body), f.id).toBeLessThanOrEqual(90);
    }
    expect(c.lastReviewed).toBe('2026-12-20');
    expect(c.relatedTools.length).toBeGreaterThanOrEqual(3);
    for (const r of c.relatedTools) { expect(words(r.why)).toBeGreaterThanOrEqual(8); expect(words(r.why)).toBeLessThanOrEqual(16); }
  });
});
