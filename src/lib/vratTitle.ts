import { dayOverview } from '@/engine/day';
import type { MonthName, Place } from '@/engine/panchang';
import type { Vrat } from '@/engine/vrat';
import { ekadashiName, type EkadashiName } from '@/data/ekadashiNames';

/**
 * The two Purnimas widely known by another name. Festivals kept around a Purnima, such as Holi and
 * Raksha Bandhan, follow rules of their own and are left out.
 */
const PURNIMA_ALIAS: Record<string, string> = { Vaishakha: 'Buddha Purnima', Ashadha: 'Guru Purnima' };

export interface VratNaming {
  /** The name a reader looks for: "Nirjala Ekadashi", "Ashadha Purnima"; otherwise the engine's own name. */
  title: string;
  /** Ekadashi only: its traditional name and the other names it goes by. */
  named: EkadashiName | null;
  /** Purnima only: the other name it is widely known by ("Guru Purnima"). */
  alias: string | null;
}

/**
 * How the site names a vrat, from the lunar month in force at that day's sunrise, counted the
 * northern way (purnimanta). The calendar pages and the Vrat Calendar tool both ask here, so they
 * cannot name a day differently.
 */
export function vratNaming(v: Vrat, month: MonthName | null): VratNaming {
  if (month && v.kind === 'ekadashi') {
    const named = ekadashiName(month.name, v.paksha, month.adhika);
    return { title: named ? `${named.name} Ekadashi` : v.name, named, alias: null };
  }
  if (month && v.kind === 'purnima') {
    const label = month.adhika ? `Adhika ${month.name}` : month.name;
    return { title: `${label} Purnima`, named: null, alias: month.adhika ? null : PURNIMA_ALIAS[month.name] ?? null };
  }
  return { title: v.name, named: null, alias: null };
}

/** A vrat's name at a place: "Nirjala Ekadashi" where the engine says "Shukla Ekadashi". */
export function vratTitle(v: Vrat, place: Place): string {
  const byMonth = v.kind === 'ekadashi' || v.kind === 'purnima';
  return vratNaming(v, byMonth ? dayOverview(v.date, place)?.month.purnimanta ?? null : null).title;
}
