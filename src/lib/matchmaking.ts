import {
  ashtakootMilan, placementFromChoice, placementFromLongitude, type AshtakootResult, type BirthMoonPlacement,
} from './ashtakoot';
import { birthInstant, UNKNOWN_TIME } from './birthTime';
import type { ChosenPlace } from './places';
import { siderealLongitude } from '@/engine/sky';
import { ENGINE_MARGIN_DEG, nearBoundary } from '@/engine/core';
import { parseISODate } from '@/engine/numerology/core';

/** A partner described by birth details; the Moon is worked out by the engine. */
export interface BirthInput {
  kind: 'birth';
  name: string;
  /** ISO date, YYYY-MM-DD. */
  date: string;
  /** HH:MM, or null when the birth time is not known (noon is then used and the result is flagged). */
  time: string | null;
  place: ChosenPlace;
}

/** A partner described by the Moon sign and birth star they already know. */
export interface ChosenInput {
  kind: 'chosen';
  name: string;
  nakshatraIndex: number;
  rashiIndex: number;
  half?: 'first' | 'second';
}

export type PartnerInput = BirthInput | ChosenInput;

export interface PartnerMoon {
  placement: BirthMoonPlacement;
  /** The Moon is close to a sign or star boundary, or the sign or star may have changed within half an hour. */
  uncertain: boolean;
  /** The sign or star changes during the day, so an unknown birth time cannot be settled. */
  changesThatDay: boolean;
}

const HALF_HOUR = 30 * 60000;
const DAY = 24 * 3600000;

/** The partner's Moon, or null if the input cannot be read (bad date, impossible choice). */
export function partnerMoon(p: PartnerInput): PartnerMoon | null {
  if (p.kind === 'chosen') {
    const placement = placementFromChoice(p.nakshatraIndex, p.rashiIndex, p.half);
    return placement ? { placement, uncertain: false, changesThatDay: false } : null;
  }
  if (parseISODate(p.date) === null || (p.time !== null && !/^\d{2}:\d{2}$/.test(p.time))) return null;
  const at = birthInstant(p.date, p.time ?? UNKNOWN_TIME, p.place);
  if (!Number.isFinite(at.utcMs)) return null;
  const lon = siderealLongitude('moon', at.utcMs);
  const placement = placementFromLongitude(lon);
  const differs = (dt: number) => {
    const q = placementFromLongitude(siderealLongitude('moon', at.utcMs + dt));
    return q.nakshatraIndex !== placement.nakshatraIndex || q.rashiIndex !== placement.rashiIndex;
  };
  if (p.time === null) {
    // Unknown time: the Moon is settled only if it stays in one sign and star all day.
    const day = birthInstant(p.date, '00:00', p.place).utcMs;
    const [start, end] = [day, day + DAY - 60000].map((t) => placementFromLongitude(siderealLongitude('moon', t)));
    const changes = start.nakshatraIndex !== end.nakshatraIndex || start.rashiIndex !== end.rashiIndex;
    return { placement, uncertain: changes, changesThatDay: changes };
  }
  return {
    placement, changesThatDay: false,
    uncertain: nearBoundary(lon, ENGINE_MARGIN_DEG) !== null || differs(-HALF_HOUR) || differs(HALF_HOUR),
  };
}

export interface MatchReport {
  groom: PartnerMoon;
  bride: PartnerMoon;
  ashtakoot: AshtakootResult;
  /** The same two Moons with the roles exchanged: only Varna and Gana can change. */
  swapped: AshtakootResult;
}

/** Guna milan for a groom and a bride; null if either partner cannot be read. */
export function matchPeople(groom: PartnerInput, bride: PartnerInput): MatchReport | null {
  const g = partnerMoon(groom);
  const b = partnerMoon(bride);
  if (!g || !b) return null;
  return {
    groom: g, bride: b,
    ashtakoot: ashtakootMilan(g.placement, b.placement),
    swapped: ashtakootMilan(b.placement, g.placement),
  };
}
