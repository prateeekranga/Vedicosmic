/**
 * The Numerology Calculator that joined the Lo Shu Grid Calculator: the text of the parts that join the two, the checks on a typed
 * name, the line kept with a saved reading, and the readings saved under the old Lo Shu tool.
 */
import { describe, expect, it } from 'vitest';
import { dashaOn, nameReading, profile, type YMD } from '@/engine/numerology';
import * as CORE from '@/data/numerology/coreText';
import { reportSteps, nameProblem, savedReadingTool, savedSummary } from '@/lib/numerologyReport';
import { claimHits } from './helpers/claims';

const today: YMD = { y: 2026, m: 11, d: 15 };
const date: YMD = { y: 1990, m: 8, d: 15 };
const words = (s: string) => s.trim().split(/\s+/).length;

describe('the text that joins the Western and the Lo Shu parts', () => {
  const texts = [
    CORE.REPORT_HEADING, CORE.FORM_NOTE, CORE.NAME_HELP, CORE.NAME_ERROR_NO_LETTERS, CORE.NAME_ERROR_NON_LATIN, CORE.NAME_ERROR_HINT,
    CORE.CORE_LEDE, CORE.CORE_LEDE_NO_NAME, CORE.CORE_ADD_NAME, CORE.CORE_NO_VOWELS, CORE.CORE_NOT_WORKED, CORE.CORE_NO_FIRST_VOWEL,
    CORE.NAME_MORE_LEDE, CORE.WESTERN_NO_NAME, CORE.METHOD_LINE, CORE.METHOD_SHORT, CORE.NO_COMPOUND, CORE.LIFE_PATH_LINK_TAIL,
    CORE.lifePathAlternative(11, 2), ...CORE.REPORT_INCLUDES, ...CORE.WESTERN_GLOSSARY.map((g) => g.text),
  ];

  it('avoids banned claim words', () => {
    expect(claimHits(texts)).toEqual([]);
  });

  it('keeps each glossary entry as short as the others', () => {
    for (const g of CORE.WESTERN_GLOSSARY) expect(words(g.text), g.term).toBeLessThanOrEqual(48);
  });

  it('names all three systems in the one method line', () => {
    expect(CORE.METHOD_LINE).toMatch(/Pythagorean letter values and the component method/);
    expect(CORE.METHOD_LINE).toMatch(/Indian Lo Shu method/);
    expect(CORE.METHOD_LINE).toMatch(/Cheiro’s Chaldean values/);
  });

  it('says how the Life Path sits beside the Bhagyank: one digit, unless a master number is kept', () => {
    const plain = profile({ date }).western.lifePath;
    expect(CORE.lifePathNote(plain, 6)).toBe('The same digit as your Bhagyank.');
    const master = profile({ date: { y: 1987, m: 11, d: 29 } }).western.lifePath;
    expect(master.master).toBe(true);
    expect(CORE.lifePathNote(master, master.root)).toContain(`its single digit, ${master.root}, is your Bhagyank`);
  });

  it('lists an icon-ready line for every part of the report once', () => {
    expect(new Set(CORE.REPORT_INCLUDES).size).toBe(CORE.REPORT_INCLUDES.length);
    expect(CORE.REPORT_INCLUDES).toHaveLength(10);
  });
});

describe('a typed name', () => {
  it('is usable when it has letters A to Z, accents and punctuation included', () => {
    for (const ok of ['John Smith', 'Asha Rao', 'José Núñez', "O'Brien-Smith", '  Glynn ']) expect(nameProblem(ok), ok).toBe('');
  });

  it('is not needed', () => {
    expect(nameProblem('')).toBe('');
    expect(nameProblem('   ')).toBe('');
  });

  it('is refused with the old two messages when it has no A to Z letter or a letter from another script', () => {
    expect(nameProblem('1234')).toBe(CORE.NAME_ERROR_NO_LETTERS);
    expect(nameProblem('!!!')).toBe(CORE.NAME_ERROR_NO_LETTERS);
    expect(nameProblem('प्रतीक')).toBe(CORE.NAME_ERROR_NON_LATIN);
    expect(CORE.NAME_ERROR_NO_LETTERS).toBe('Please type your name using the letters A to Z.');
    expect(CORE.NAME_ERROR_NON_LATIN).toBe('The name numbers are defined for the English alphabet. Please type your name in English letters.');
  });

  it('is refused when only part of it is in another script, so no number is counted from the rest', () => {
    expect(nameProblem('Prateek प्रतीक')).toBe(CORE.NAME_ERROR_NON_LATIN);
    expect(nameProblem('John 李')).toBe(CORE.NAME_ERROR_NON_LATIN);
  });
});

describe('the Western numbers of John Smith, hand-checked', () => {
  // J1 O6 H8 N5 = 20 → 2; S1 M4 I9 T2 H8 = 24 → 6; 2 + 6 = 8. Vowels O, I = 6 + 9 = 15 → 6.
  const w = profile({ date, gender: null, name: 'John Smith' }).western;
  it('gives Expression 8 and Soul Urge 6', () => {
    expect(w.expression?.value).toBe(8);
    expect(w.soulUrge?.value).toBe(6);
  });
  it('has no name numbers without a name, only those from the date', () => {
    const none = profile({ date }).western;
    expect(none.expression).toBeNull();
    expect(none.soulUrge).toBeNull();
    expect(none.hiddenPassion).toBeNull();
    expect(none.lifePath.value).toBe(w.lifePath.value);
    expect(none.birthday.value).toBe(w.birthday.value);
  });
});

describe('the working and the saved line', () => {
  const prof = profile({ date, gender: 'female', name: 'Asha Rao' });
  const now = dashaOn(date, today);
  const named = nameReading('Asha Rao', prof.loShu);

  it('lists the Western steps with the others, each under its own key', () => {
    const steps = reportSteps({ profile: prof, now, today, named });
    const keys = steps.map((s) => s.key);
    expect(new Set(keys).size).toBe(keys.length);
    for (const k of ['lp', 'ex', 'su', 'pe', 'ma', 'rt', 'ba', 'maha', 'mulank-maha', 'compound', 'root']) expect(keys, k).toContain(k);
    // The Western steps come first.
    expect(keys.indexOf('lp')).toBeLessThan(keys.indexOf('digits'));
  });

  it('leaves the name steps out without a name', () => {
    const keys = reportSteps({ profile: profile({ date }), now, today, named: null }).map((s) => s.key);
    expect(keys).toContain('lp');
    for (const k of ['ex', 'su', 'pe', 'rt', 'ba', 'compound']) expect(keys, k).not.toContain(k);
  });

  it('keeps one summary line for both sides: Life Path, Expression, Mulank, Bhagyank, Kua, missing, dasha, name number, marriage years', () => {
    const line = savedSummary({ profile: prof, now, named, marriage: [2027, 2029] });
    expect(line).toMatch(/^Life Path 6 · Expression 9 · Mulank 6 \(Venus\) · Bhagyank 6 \(Venus\) · Kua \d · Missing: [\d, ]+ · Maha Dasha \d, Antar Dasha \d · Name number \d+\/\d · Marriage years 2027, 2029$/);
    const bare = savedSummary({ profile: profile({ date }), now: null, named: null, marriage: [] });
    expect(bare).toBe(`Life Path 6 · Mulank 6 (Venus) · Bhagyank 6 (Venus) · Missing: ${profile({ date }).loShu.full.missing.join(', ') || 'none'}`);
  });
});

describe('readings saved before the merge', () => {
  it('show an old Lo Shu Grid reading under the Numerology Calculator, which now holds it', () => {
    expect(savedReadingTool({ toolId: 'loshu-grid', toolName: 'Lo Shu Grid' })).toEqual({ toolId: 'numerology', toolName: 'Numerology Calculator', path: '/tools/numerology' });
  });

  it('leave a new reading and every other tool’s reading as saved', () => {
    expect(savedReadingTool({ toolId: 'numerology', toolName: 'Numerology Calculator' })).toEqual({ toolId: 'numerology', toolName: 'Numerology Calculator', path: '/tools/numerology' });
    expect(savedReadingTool({ toolId: 'life-path', toolName: 'Life Path Number' })).toEqual({ toolId: 'life-path', toolName: 'Life Path Number', path: '/tools/life-path' });
  });
});
