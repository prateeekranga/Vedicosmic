/**
 * The traditional name of each Ekadashi.
 *
 * A name belongs to a lunar month and a fortnight, with the month counted the northern way
 * (purnimanta, ending at the full moon). This is the list north Indian panchangs print. Under the
 * southern (amanta) count the dark-fortnight Ekadashi sits in the month before, but it is the same
 * day and carries the same name. The two Ekadashis of an added (Adhika) month have names of their own.
 *
 * `alias` holds other names the same day is widely known by.
 */
export interface EkadashiName {
  name: string;
  alias?: readonly string[];
}

type Paksha = 'Shukla' | 'Krishna';

const BY_MONTH: Record<string, Record<Paksha, EkadashiName>> = {
  Chaitra: { Krishna: { name: 'Papmochani' }, Shukla: { name: 'Kamada' } },
  Vaishakha: { Krishna: { name: 'Varuthini' }, Shukla: { name: 'Mohini' } },
  Jyeshtha: { Krishna: { name: 'Apara' }, Shukla: { name: 'Nirjala', alias: ['Bhimaseni'] } },
  Ashadha: { Krishna: { name: 'Yogini' }, Shukla: { name: 'Devshayani', alias: ['Shayani', 'Ashadhi'] } },
  Shravana: { Krishna: { name: 'Kamika' }, Shukla: { name: 'Shravana Putrada' } },
  Bhadrapada: { Krishna: { name: 'Aja' }, Shukla: { name: 'Parsva', alias: ['Parivartini'] } },
  Ashwin: { Krishna: { name: 'Indira' }, Shukla: { name: 'Papankusha' } },
  Kartika: { Krishna: { name: 'Rama' }, Shukla: { name: 'Devutthana', alias: ['Prabodhini', 'Dev Uthani'] } },
  Margashirsha: { Krishna: { name: 'Utpanna' }, Shukla: { name: 'Mokshada' } },
  Pausha: { Krishna: { name: 'Saphala' }, Shukla: { name: 'Pausha Putrada' } },
  Magha: { Krishna: { name: 'Shattila' }, Shukla: { name: 'Jaya' } },
  Phalguna: { Krishna: { name: 'Vijaya' }, Shukla: { name: 'Amalaki' } },
};

const ADHIKA: Record<Paksha, EkadashiName> = { Krishna: { name: 'Parama' }, Shukla: { name: 'Padmini' } };

/** Every lunar month the list covers, for tests. */
export const EKADASHI_MONTHS: readonly string[] = Object.keys(BY_MONTH);

/**
 * The name of the Ekadashi of a lunar month and fortnight. `adhika` marks an added month.
 * Null for a month the list does not know, so a page can fall back to the plain name.
 */
export function ekadashiName(purnimantaMonth: string, paksha: Paksha, adhika = false): EkadashiName | null {
  if (adhika) return ADHIKA[paksha];
  return BY_MONTH[purnimantaMonth]?.[paksha] ?? null;
}
