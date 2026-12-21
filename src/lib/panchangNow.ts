import { activeAt, type DayOverview } from '@/engine/day';
import { CHOGHADIYA_QUALITY } from '@/engine/muhurta';
import { CHOGHADIYA_LABEL } from '@/data/panchangText';
import { clockLabelOn } from '@/lib/format';

/**
 * The one line at the top of today's panchang: the Choghadiya part running now and when it ends,
 * whether Rahu Kaal is running, and when the next good part starts. It reads the engine's own
 * windows (`activeAt`) and writes times with the tool's clock, in the place's zone.
 *
 * `before` and `after` are the days either side of `day`: before sunrise the part running is the
 * last night part of the day before, and the next good part can be tomorrow's. Null when `now`
 * falls in no part of the days given.
 */
export function runningNowLine(
  day: DayOverview, before: DayOverview | null, after: DayOverview | null, now: number, zone: string,
): string | null {
  const parts = [...(before?.choghadiya ?? []), ...day.choghadiya, ...(after?.choghadiya ?? [])];
  const current = activeAt(parts, now);
  if (!current) return null;
  const at = (ms: number) => clockLabelOn(ms, zone, day.date);
  const rahu = activeAt([day.rahuKaal], now);
  const next = parts.find((c) => c.start > now && CHOGHADIYA_QUALITY[c.name] === 'good');
  const quality = CHOGHADIYA_LABEL[CHOGHADIYA_QUALITY[current.name]].toLowerCase();
  return [
    `Running now: ${current.name} Choghadiya (${quality}) until ${at(current.end)}.`,
    rahu ? `Rahu Kaal is running until ${at(rahu.end)}.` : 'Rahu Kaal is not running.',
    next ? `Next good window: ${next.name} from ${at(next.start)}.` : '',
  ].filter(Boolean).join(' ');
}
