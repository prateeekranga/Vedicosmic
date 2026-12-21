import { Link } from 'react-router-dom';
import { Pencil } from 'lucide-react';
import type { CoreNumber, ExpressionPlane, PersonalCycles, WesternProfile } from '@/engine/numerology';
import { NUMBERS } from '@/data/numerology/numbers';
import { CORE_ROLE, CYCLE_TEXT, KARMIC_DEBT_TEXT, KARMIC_LESSON_TEXT, NUMBER_TRAIT } from '@/data/numerology/westernText';
import {
  BALANCE_TEXT, EXTRA_ROLE, HIDDEN_PASSION_TEXT, PLANE_TEXT, letterReading, rationalThoughtReading, subconsciousReading,
} from '@/data/numerology/nameExtraText';
import {
  CORE_ADD_NAME, CORE_HEADING, CORE_LEDE, CORE_LEDE_NO_NAME, CORE_NOT_WORKED, CORE_NO_FIRST_VOWEL, CORE_NO_VOWELS, KARMIC_HEADING,
  LIFE_PATH_LINK_TAIL, NAME_MORE_HEADING, NAME_MORE_LEDE, PLANES_CAPTION, PLANES_HEADING, YEAR_HEADING, lifePathAlternative,
} from '@/data/numerology/coreText';
import { coreLabel } from '@/lib/numerologyReport';
import { Button } from '@/components/ui/Button';
import { NumberCard } from '@/components/numerology/NumberCard';
import { PanelSection, Rows } from './bits';

const PLANES: readonly ExpressionPlane[] = ['physical', 'mental', 'emotional', 'intuitive'];
const SYSTEM = 'Pythagorean (Western)';
const LINK = 'text-brand-cyan-soft underline underline-offset-2 hover:text-white';

/** A number the name could not give, in the place its card would stand. */
function EmptyCard({ label, children }: { label: string; children: string }) {
  return (
    <div className="rounded-xl border border-dashed border-white/20 p-4 text-sm leading-relaxed text-white/65" style={{ gridRow: 'span 3' }}>
      <h4 className="font-medium text-white">{label}</h4>
      <p className="mt-1">{children}</p>
    </div>
  );
}

/** One of the three special letters of the first name, with its role and reading. */
function LetterCard({ label, letter, role }: { label: string; letter: string; role: string }) {
  return (
    <div className="h-full rounded-xl border border-white/10 bg-white/[0.04] p-4">
      <div className="flex items-center gap-3">
        <span className="grid h-12 min-w-12 flex-none place-items-center rounded-lg border border-gold-soft/40 bg-gold-bright/10 px-2 font-heading text-xl font-bold text-gold-pale">{letter}</span>
        <h4 className="text-sm font-medium text-white">{label}</h4>
      </div>
      <p className="mt-2 text-xs leading-snug text-white/60">{role}</p>
      <p className="mt-2 text-sm leading-relaxed text-white/75">{letterReading(letter)}</p>
    </div>
  );
}

/** What the name would add, in the place the name's cards stand. */
function AddName({ onEdit }: { onEdit: () => void }) {
  return (
    <div className="flex flex-col justify-between gap-4 rounded-xl border border-dashed border-gold-soft/35 bg-gold-bright/[0.04] p-4" style={{ gridRow: 'span 3' }} data-testid="core-add-name">
      <p className="text-sm leading-relaxed text-white/75">{CORE_ADD_NAME}</p>
      <Button variant="outline" size="sm" className="self-start" onClick={onEdit}><Pencil className="h-4 w-4" /> Add a name</Button>
    </div>
  );
}

/**
 * The Western (Pythagorean) numbers: the six core numbers, the karmic numbers, what else the letters of a name give,
 * and the personal year. Without a name only the two that come from the date are shown, with a way to add one.
 */
export function CorePanel({ western: w, cycles, name, onEdit }: { western: WesternProfile; cycles: PersonalCycles; name: boolean; onEdit: () => void }) {
  const cards: { label: string; role: string; n: CoreNumber | null }[] = [
    { label: 'Life Path', role: CORE_ROLE.lifePath, n: w.lifePath },
    ...(name ? [
      { label: 'Expression', role: CORE_ROLE.expression, n: w.expression },
      { label: 'Soul Urge', role: CORE_ROLE.soulUrge, n: w.soulUrge },
      { label: 'Personality', role: CORE_ROLE.personality, n: w.personality },
    ] : []),
    { label: 'Birthday', role: CORE_ROLE.birthday, n: w.birthday },
    ...(name ? [{ label: 'Maturity', role: CORE_ROLE.maturity, n: w.maturity }] : []),
  ];
  const hasKarmic = w.karmicDebts.length > 0 || w.karmicLessons.length > 0;
  const karmic = [
    ...w.karmicDebts.map((k) => ({ label: `Debt ${k.debt} · ${k.from}`, content: KARMIC_DEBT_TEXT[k.debt] })),
    ...w.karmicLessons.map((d) => ({ label: `Lesson ${d} · ${NUMBERS[d].planet}`, content: KARMIC_LESSON_TEXT[d] })),
  ];

  return (
    <div className="space-y-10" data-testid="loshu-core">
      <PanelSection title={CORE_HEADING} lede={name ? CORE_LEDE : CORE_LEDE_NO_NAME}>
        {/* Each card lies on three rows of this grid (title, note, reading), so the cards in a row start every part at one height. */}
        <div className="grid gap-x-3 gap-y-3 sm:grid-cols-2 lg:grid-cols-3">
          {cards.map(({ label, role, n }) => (n ? (
            <NumberCard key={label} aligned label={`${label} ${n.master ? coreLabel(n) : ''}`.trim()} value={n.value} system={SYSTEM} note={role}>
              Read as {NUMBER_TRAIT[n.value]}.
            </NumberCard>
          ) : (
            <EmptyCard key={label} label={label}>{label === 'Soul Urge' ? CORE_NO_VOWELS : CORE_NOT_WORKED}</EmptyCard>
          )))}
          {!name && <AddName onEdit={onEdit} />}
        </div>
        {w.lifePath.alternative && (
          <p className="mt-3 max-w-3xl text-sm leading-relaxed text-white/65">{lifePathAlternative(w.lifePath.alternative.value, w.lifePath.root)}</p>
        )}
      </PanelSection>

      {hasKarmic && (
        <PanelSection title={KARMIC_HEADING}>
          <Rows rows={karmic} />
        </PanelSection>
      )}

      {w.hiddenPassion && (
        <PanelSection title={NAME_MORE_HEADING} lede={NAME_MORE_LEDE} testId="numerology-more">
          <div className="grid gap-x-3 gap-y-3 sm:grid-cols-2">
            {w.hiddenPassion.numbers.map((d) => (
              <NumberCard key={d} aligned label="Hidden Passion" value={d} system={SYSTEM} note={EXTRA_ROLE.hiddenPassion}>
                {HIDDEN_PASSION_TEXT[d]} {w.hiddenPassion!.count} of your {w.planes?.letters ?? ''} letters carry it.
              </NumberCard>
            ))}
            {w.subconsciousSelf && (
              <NumberCard aligned label="Subconscious Self" value={w.subconsciousSelf} system={SYSTEM} note={EXTRA_ROLE.subconsciousSelf}>
                {subconsciousReading(w.subconsciousSelf)}
              </NumberCard>
            )}
            {w.balance && (
              <NumberCard aligned label="Balance" value={w.balance.value} system={SYSTEM} note={EXTRA_ROLE.balance}>
                {BALANCE_TEXT[w.balance.value]}
              </NumberCard>
            )}
            {w.rationalThought && (
              <NumberCard aligned label={`Rational Thought ${w.rationalThought.master ? coreLabel(w.rationalThought) : ''}`.trim()} value={w.rationalThought.value} system={SYSTEM} note={EXTRA_ROLE.rationalThought}>
                {rationalThoughtReading(w.rationalThought.value)}
              </NumberCard>
            )}
          </div>
          {w.specialLetters && (
            <div className="mt-3 grid gap-3 md:grid-cols-3">
              <LetterCard label="Cornerstone" letter={w.specialLetters.cornerstone} role={EXTRA_ROLE.cornerstone} />
              <LetterCard label="Capstone" letter={w.specialLetters.capstone} role={EXTRA_ROLE.capstone} />
              {w.specialLetters.firstVowel
                ? <LetterCard label="First Vowel" letter={w.specialLetters.firstVowel} role={EXTRA_ROLE.firstVowel} />
                : (
                  <div className="rounded-xl border border-dashed border-white/20 p-4 text-sm leading-relaxed text-white/65">
                    <h4 className="font-medium text-white">First Vowel</h4>
                    <p className="mt-1">{CORE_NO_FIRST_VOWEL}</p>
                  </div>
                )}
            </div>
          )}
          {w.planes && (
            <div className="mt-3 rounded-xl border border-white/10 bg-white/[0.04] p-4">
              <h4 className="font-medium text-white">{PLANES_HEADING}</h4>
              <table className="mt-2 w-full text-sm">
                <caption className="sr-only">{PLANES_CAPTION}</caption>
                <thead className="sr-only"><tr><th scope="col">Plane</th><th scope="col">Letters</th></tr></thead>
                <tbody>
                  {PLANES.map((plane) => {
                    const count = w.planes!.counts[plane];
                    const top = Math.max(...PLANES.map((k) => w.planes!.counts[k]), 1);
                    return (
                      <tr key={plane}>
                        <th scope="row" className="w-36 py-1.5 pr-3 text-left font-normal align-top">
                          <span className="block text-white">{PLANE_TEXT[plane].name}</span>
                          <span className="block text-xs text-white/55">{PLANE_TEXT[plane].letters}</span>
                        </th>
                        <td className="py-1.5">
                          <span className="flex items-center gap-3">
                            <span aria-hidden="true" className="h-2.5 rounded-full bg-brand-cyan/70" style={{ width: `${(count / top) * 60}%`, minWidth: count ? '0.5rem' : 0 }} />
                            <span className="text-white/75">{count === 1 ? '1 letter' : `${count} letters`}{w.planes!.strongest.includes(plane) && count > 0 ? ', strongest' : ''}</span>
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              <p className="mt-3 text-sm leading-relaxed text-white/70">
                {w.planes.strongest.map((plane) => `${PLANE_TEXT[plane].name}. ${PLANE_TEXT[plane].text}`).join(' ')}
              </p>
            </div>
          )}
        </PanelSection>
      )}

      <PanelSection title={YEAR_HEADING}>
        <div className="grid gap-3 md:grid-cols-[minmax(0,280px)_1fr]">
          <NumberCard label={`Personal year · ${CYCLE_TEXT[cycles.year].keyword}`} value={cycles.year} system={SYSTEM} />
          <div className="rounded-xl border border-white/10 bg-white/[0.03] p-4 text-sm leading-relaxed text-white/70">
            <p>{CYCLE_TEXT[cycles.year].year}</p>
            <p className="mt-2 text-white/65">
              The <Link to="/tools/life-path" className={LINK}>Life Path report</Link> {LIFE_PATH_LINK_TAIL}
            </p>
          </div>
        </div>
      </PanelSection>
    </div>
  );
}
