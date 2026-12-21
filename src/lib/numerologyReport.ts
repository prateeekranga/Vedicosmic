/**
 * How a Western core number is written out, shared by the tools and their printed reports
 * (src/lib/print/numerologyPrint.ts builds the reports themselves).
 */
import {
  lifeAreaSteps, marriageListStart, marriageSteps, marriageYears, normalizeName,
  type CalcStep, type CoreNumber, type DashaNow, type NameReading, type NumerologyProfile, type WesternProfile, type YMD,
} from '@/engine/numerology';
import { NUMBERS } from '@/data/numerology/numbers';
import { NAME_ERROR_NON_LATIN, NAME_ERROR_NO_LETTERS } from '@/data/numerology/coreText';

/** "Month 8 + Day 6 + Year 1 = 15, then 1 + 5 = 6". */
export function coreWorking(n: CoreNumber): string {
  const sum = n.parts.reduce((a, p) => a + p.reduced, 0);
  const parts = n.parts.map((p) => `${p.label} ${p.reduced}`).join(' + ');
  const trail = n.trail.slice(1).map((t, i) => `${String(n.trail[i]).split('').join(' + ')} = ${t}`).join(', then ');
  return n.parts.length > 1 ? `${parts} = ${sum}${trail ? `, then ${trail}` : ''}` : `${n.parts[0]?.total ?? n.input}${trail ? `: ${trail}` : ''}`;
}

/** A core number as printed: "11/2" for a master number, otherwise the number. */
export const coreLabel = (n: CoreNumber) => (n.master ? `${n.value}/${n.root}` : String(n.value));

/** The Western numbers as working steps: Life Path, then each name number that exists. */
export function westernSteps(w: WesternProfile): CalcStep[] {
  const step = (key: string, label: string, n: CoreNumber | null): CalcStep[] =>
    (n ? [{ key, label, working: `${coreWorking(n)}.`, result: coreLabel(n) }] : []);
  return [
    ...step('lp', 'Life Path (month, day and year)', w.lifePath),
    ...step('ex', 'Expression (every letter, word by word)', w.expression),
    ...step('su', 'Soul Urge (vowels A, E, I, O, U)', w.soulUrge),
    ...step('pe', 'Personality (consonants; Y counts as a consonant)', w.personality),
    ...step('ma', 'Maturity', w.maturity),
    ...step('rt', 'Rational Thought (first name plus the day of birth)', w.rationalThought),
    ...(w.balance ? [{ key: 'ba', label: 'Balance (initials)', working: `${w.balance.initials.map((i) => `${i.letter} ${i.value}`).join(' + ')} = ${w.balance.total}.`, result: String(w.balance.value) }] : []),
  ];
}

/**
 * Every step of the merged report, in one list for the Reference tab and the printed report: the Western
 * numbers, the grid, the dasha periods, the life areas, the marriage years and the Chaldean name number.
 */
export function reportSteps(p: { profile: NumerologyProfile; now: DashaNow | null; today: YMD; named: NameReading | null }): CalcStep[] {
  const g = p.profile.loShu;
  return [
    ...westernSteps(p.profile.western), ...g.steps, ...(p.now?.steps ?? []), ...lifeAreaSteps(g, p.now),
    // The Mulank Maha step shares its key with the Maha Dasha step; the steps are listed under their keys, so one is renamed.
    ...marriageSteps(g.date, marriageYears(g.date, marriageListStart(g.date, p.today.y), 1)[0]).map((s) => (s.key === 'maha' ? { ...s, key: 'mulank-maha' } : s)),
    ...(p.named?.chaldean.steps ?? []),
  ];
}

/** The one line kept with a saved reading: the Western numbers, then the Indian ones, then the periods and name. */
export function savedSummary(p: { profile: NumerologyProfile; now: DashaNow | null; named: NameReading | null; marriage: readonly number[] }): string {
  const g = p.profile.loShu;
  const w = p.profile.western;
  const parts = [
    `Life Path ${coreLabel(w.lifePath)}`,
    ...(w.expression ? [`Expression ${coreLabel(w.expression)}`] : []),
    `Mulank ${g.driver} (${NUMBERS[g.driver].planet})`,
    `Bhagyank ${g.conductor} (${NUMBERS[g.conductor].planet})`,
    ...(g.kua ? [`Kua ${g.kua.mansion}`] : []),
    `Missing: ${g.full.missing.length ? g.full.missing.join(', ') : 'none'}`,
    ...(p.now ? [`Maha Dasha ${p.now.maha.number}, Antar Dasha ${p.now.antar.number}`] : []),
    ...(p.named ? [`Name number ${p.named.chaldean.compound}/${p.named.chaldean.root}`] : []),
    ...(p.marriage.length ? [`Marriage years ${p.marriage.join(', ')}`] : []),
  ];
  return parts.join(' · ');
}

/**
 * Readings saved before the Lo Shu Grid Calculator became part of the Numerology Calculator carry the old
 * tool id and name. They are shown under the tool that now holds them, and anything that links from a saved
 * reading goes to the one page.
 */
export function savedReadingTool(r: { toolId: string; toolName: string }): { toolId: string; toolName: string; path: string } {
  const retired = r.toolId === 'loshu-grid';
  const toolId = retired ? 'numerology' : r.toolId;
  return { toolId, toolName: retired ? 'Numerology Calculator' : r.toolName, path: `/tools/${toolId}` };
}

/**
 * Whether a typed name can be counted in the letter tables: an empty string when it can (or no name was given), otherwise the
 * message to show. A name with even one letter from another script is refused, because the others would be counted without it
 * and the number would be wrong without saying so.
 */
export function nameProblem(raw: string): string {
  if (!raw.trim()) return '';
  const parsed = normalizeName(raw);
  if (parsed.hasNonLatin) return NAME_ERROR_NON_LATIN;
  if (!/[A-Z]/.test(parsed.letters)) return NAME_ERROR_NO_LETTERS;
  return '';
}
