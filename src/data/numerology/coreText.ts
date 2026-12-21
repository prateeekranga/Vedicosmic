/**
 * Words used by the merged Numerology Calculator for the parts that join the Western numbers to the
 * Lo Shu report: the Core numbers tab, the Western line on the Summary, the name checks on the form,
 * and the method statement. They sit here, with the other reading texts, so the wording tests cover them.
 */
import type { CoreNumber } from '@/engine/numerology';

export const REPORT_HEADING = 'Your numerology report';
export const SHOW_BUTTON = 'Show my numbers';

/** What the form says about the optional fields. */
export const FORM_NOTE = 'Only the date of birth is needed. Gender adds the Kua number; a name adds the Western core numbers and the name number; a mobile number adds its own check.';
export const NAME_HELP = 'As you use it, in English letters.';

/** A typed name must be countable in the letter tables, or it is not used. Shown under the name box; the report waits until it is fixed or cleared. */
export const NAME_ERROR_NO_LETTERS = 'Please type your name using the letters A to Z.';
export const NAME_ERROR_NON_LATIN = 'The name numbers are defined for the English alphabet. Please type your name in English letters.';
export const NAME_ERROR_HINT = 'Or leave the name empty to see every number that comes from the date of birth.';

/** Core numbers tab. */
export const CORE_HEADING = 'Core numbers (Western)';
export const CORE_LEDE = 'The Pythagorean system reads six numbers from a date of birth and a name. Master numbers 11, 22 and 33 are kept and written with their digit, for example 11/2.';
export const CORE_LEDE_NO_NAME = 'The Pythagorean system reads six numbers from a date of birth and a name. Two come from the date alone and are shown here; master numbers 11, 22 and 33 are kept and written with their digit, for example 11/2.';
export const CORE_ADD_NAME = 'Expression, Soul Urge, Personality and Maturity, the karmic numbers of the name and everything else read from the letters of a name appear here once a name is added under Edit details.';
export const CORE_NO_VOWELS = 'This name has no vowels (A, E, I, O, U), so it has no Soul Urge number.';
export const CORE_NOT_WORKED = 'This number could not be worked out from the name as typed.';
export const CORE_NO_FIRST_VOWEL = 'Your first name has none of A, E, I, O, U, so it has no First Vowel.';
export const KARMIC_HEADING = 'Karmic numbers';
export const NAME_MORE_HEADING = 'More from your name';
export const NAME_MORE_LEDE = 'Four further numbers, three letters and the planes of expression, all read from the name as you typed it.';
export const YEAR_HEADING = 'Your personal year';
export const PLANES_HEADING = 'Planes of Expression';
export const PLANES_CAPTION = 'How many letters of the name fall on each of the four planes of expression';
/** Follows a link whose text is "Life Path report". */
export const LIFE_PATH_LINK_TAIL = 'adds your personal month and day and the four pinnacles of your life.';

/** Other calculators add every digit of the date in one go; this page reduces month, day and year separately. */
export const lifePathAlternative = (alt: number, root: number) =>
  `Other calculators may show a Life Path of ${alt}, from adding every digit of the date in one go. This page reduces month, day and year separately; the single digit, ${root}, is the same either way.`;

/** The Western line on the Summary. */
export const WESTERN_HEADING = 'Western numbers';
export const WESTERN_NO_NAME = 'Add a name under Edit details for Expression, Soul Urge and Personality.';
export const WESTERN_LINK = 'All core numbers';

/**
 * How the Life Path sits beside the Bhagyank. The two are the same single digit; the Life Path keeps a master number
 * (11, 22, 33) where the Bhagyank is always one digit.
 */
export function lifePathNote(lp: CoreNumber, bhagyank: number): string {
  if (lp.root !== bhagyank) return 'The Western Life Path.';
  return lp.master ? `Keeps the master number; its single digit, ${lp.root}, is your Bhagyank.` : 'The same digit as your Bhagyank.';
}

/** The three systems, named once, for the method line of the Reference tab and the printed report. */
export const METHOD_LINE =
  'Western numbers use Pythagorean letter values and the component method. The grid, Mulank, Bhagyank and dasha follow the Indian Lo Shu method: the date digits with the Driver, Conductor and Kua added to the grid, zeros without a cell, and dasha periods that start with the Driver and turn on the birthday. The name number uses Cheiro’s Chaldean values. Marriage years: the year plus the Mulank Maha, added down to the Vivah Mulank.';

/** The same, in a sentence, for the foot of a printed page. */
export const METHOD_SHORT =
  'Western: Pythagorean letter values. Grid, Mulank, Bhagyank and dasha: the Indian Lo Shu method. Name number: Cheiro’s Chaldean values.';

/** Reference tab glossary: the Western words, so the Core numbers tab is explained once, in one place. */
export const WESTERN_GLOSSARY: readonly { term: string; text: string }[] = [
  { term: 'Life Path', text: 'Month, day and year each added down to one digit, then added together and reduced again, keeping 11, 22 and 33. Read as the road a life travels. Its single digit is the same as the Bhagyank.' },
  { term: 'Expression, Soul Urge and Personality', text: 'The whole name, its vowels and its consonants, each added down with the Pythagorean letter values (A to I are 1 to 9, then the table repeats). They need a name.' },
];

/** The name adds to one digit, so the Chaldean reading has a root but no compound number. */
export const NO_COMPOUND = 'The name adds to a single digit, so it has a root number but no compound number.';

/** Beside the form: what the report holds, in the order of its tabs. The tool pairs each line with an icon. */
export const REPORT_INCLUDES: readonly string[] = [
  'Your Life Path and the Western core numbers',
  'Karmic numbers and your personal year',
  'Your Lo Shu grid, its planes and Raj Yogs',
  'Career, money, love and health',
  'The years ahead and your dasha periods',
  'Years that favour marriage',
  'Remedies for every missing and repeated number',
  'Your name number and mobile number fit',
  'Lucky numbers, dates and colours for your pair',
  'A printable report',
];

/** One click to a finished report for a sample date, so a first visit shows what the tool gives. Nothing is saved. */
export const EXAMPLE_BUTTON = 'Try an example';
export const EXAMPLE_DOB = '1990-08-15';
export const EXAMPLE_NOTE = 'Sample date, not saved';
