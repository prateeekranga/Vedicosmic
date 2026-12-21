import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Clock } from 'lucide-react';
import { horas as horasFor, type Hora } from '@/engine/muhurta';
import { daySunTimes, sunTimesAt } from '@/engine/panchang';
import { dateInZone } from '@/engine/time';
import { HORA_ACTIVITIES } from '@/data/planetaryActivities';
import { HORA_META } from '@/data/grahas';
import { VARA_LORD, WEEKDAYS } from '@/data/panchangText';
import { formatClock, formatIsoDate } from '@/lib/format';
import { usePreferredPlace } from '@/hooks/usePreferredPlace';
import type { ChosenPlace } from '@/lib/places';
import { cityBySlug, cityPlace } from '@/content/reference/panchang/cities';
import { PlaceSearch } from '@/components/astro/PlaceSearch';
import { MethodLine } from '@/components/astro/MethodLine';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';

export default function PlanetaryHoursTool() {
  const [saved, setPlace] = usePreferredPlace();
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 30000);
    return () => clearInterval(t);
  }, []);

  // A link from the Panchang page can ask for another day with ?date=YYYY-MM-DD, and for one of the listed
  // cities with ?city=delhi. The city is a view only, as on the Panchang page: the place saved on this device is
  // left as it is, and choosing a place here drops the city from the address.
  const [params, setParams] = useSearchParams();
  const city = cityBySlug(params.get('city'));
  const place: ChosenPlace = useMemo(() => (city ? cityPlace(city) : saved), [city, saved]);
  const choosePlace = (p: ChosenPlace) => {
    setPlace(p);
    if (city) { const date = params.get('date'); setParams(date ? { date } : {}, { replace: true }); }
  };
  const asked = params.get('date');
  // A real calendar date between 1900 and 2100: "2026-02-31" would otherwise roll over into March.
  const askedDate = asked && /^\d{4}-\d{2}-\d{2}$/.test(asked) && +asked.slice(0, 4) >= 1900 && +asked.slice(0, 4) <= 2100
    && new Date(`${asked}T12:00:00Z`).toISOString().slice(0, 10) === asked ? asked : null;

  // The hora day runs sunrise to sunrise: before today's sunrise it is still yesterday's.
  const today = useMemo(() => sunTimesAt(now, place), [now, place]);
  const otherDay = askedDate !== null && askedDate !== today?.date;
  const day = useMemo(() => (otherDay ? daySunTimes(askedDate!, place) : today), [otherDay, askedDate, place, today]);
  const horas = useMemo(() => (day ? horasFor(day.sunrise, day.sunset, day.nextSunrise, day.vara) : []), [day]);
  const current = otherDay ? undefined : horas.find((h) => now >= h.start && now < h.end);
  const clock = (ms: number) => formatClock(ms, place.zone);
  // Between midnight and sunrise the calendar's today has not begun as a hora day: the horas running are still
  // those of the day before. A link for today's date then shows a day that starts at the coming sunrise.
  const notYetBegun = otherDay && !!day && now < day.sunrise && askedDate === dateInZone(now, place.zone);
  const nowLink = city ? `/tools/planetary-hours?city=${city.slug}` : '/tools/planetary-hours';

  return (
    <div className="space-y-8">
      <Card className="p-6 sm:p-8">
        <PlaceSearch id="ph-place" label="Your location" value={place} onChange={choosePlace} className="max-w-xl" />
        {day && (
          <p className="mt-3 text-xs text-white/60">
            Hora day of {formatIsoDate(day.date, { weekday: 'long', day: 'numeric', month: 'long' })}: sunrise {clock(day.sunrise)},
            sunset {clock(day.sunset)}. Times are local to {place.label}.
          </p>
        )}
        {day && (
          <p className="mt-2 text-sm text-white/80" data-testid="hora-ruler">
            {WEEKDAYS[day.vara]} is ruled by the {VARA_LORD[day.vara]}, and the first hora after sunrise belongs to it.
          </p>
        )}
        <p className="mt-6 text-sm leading-relaxed text-white/60">
          Each day is divided into 24 planetary hours (horas) — 12 between sunrise and sunset, 12 through the night —
          each ruled by one of the seven classical planets. Aligning an activity with its ruling hora is a timeless
          way to act in harmony with the day’s rhythm.
        </p>
        {otherDay && (
          <p className="mt-2 text-xs text-white/70" data-testid="hora-other-day">
            {notYetBegun && day
              ? `This hora day begins at sunrise, ${clock(day.sunrise)}. Until then the horas of the day before are still running.`
              : 'Showing another day, so no hora is marked as current.'}{' '}
            <Link to={nowLink} className="text-brand-cyan-soft underline underline-offset-2 hover:text-white">{notYetBegun ? 'Show the hora running now' : 'Show today’s horas'}</Link>
          </p>
        )}
      </Card>

      {!day && (
        <Card className="p-6 text-sm text-white/60">The Sun does not rise and set at this place on this day, so there are no horas to show.</Card>
      )}

      {current && (
        <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }}>
          <Card className="overflow-hidden p-0">
            <div className="flex flex-col items-center gap-3 p-8 text-center"
              style={{ background: `linear-gradient(135deg, ${HORA_META[current.planet].color}22, transparent)` }}>
              <Badge tone="cyan"><Clock className="h-3 w-3" /> Current Hora</Badge>
              <motion.div className="flex h-20 w-20 items-center justify-center rounded-full text-3xl font-display"
                style={{ background: `${HORA_META[current.planet].color}22`, color: HORA_META[current.planet].color, border: `1px solid ${HORA_META[current.planet].color}55` }}
                animate={{ boxShadow: [`0 0 0px ${HORA_META[current.planet].color}00`, `0 0 28px ${HORA_META[current.planet].color}66`, `0 0 0px ${HORA_META[current.planet].color}00`] }}
                transition={{ duration: 3, repeat: Infinity }}>
                {current.planet[0]}
              </motion.div>
              <div>
                <div className="font-heading text-h3 text-white">{current.planet} · {HORA_META[current.planet].sa}</div>
                <div className="text-sm text-white/50">{clock(current.start)} – {clock(current.end)} · {current.night ? 'Night' : 'Day'} hora</div>
              </div>
              <div className="mt-2 flex flex-wrap justify-center gap-2">
                {(HORA_ACTIVITIES[current.planet] ?? []).map((a) => <Badge key={a} tone="gold">{a}</Badge>)}
              </div>
            </div>
          </Card>
        </motion.div>
      )}

      {horas.length > 0 && (
        <div className="grid gap-6 lg:grid-cols-2">
          {[false, true].map((night) => (
            <Card key={String(night)} className="p-5">
              <h3 className="eyebrow mb-3 block">{night ? 'Night horas' : 'Day horas'}</h3>
              <div className="space-y-1.5">
                {horas.filter((h) => h.night === night).map((h: Hora, i) => {
                  const isCurrent = current && h.index === current.index;
                  return (
                    <motion.div key={h.index} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.03 }}
                      className={`flex flex-wrap items-center gap-x-3 gap-y-0.5 rounded-lg px-3 py-2 ${isCurrent ? 'bg-white/8 ring-1 ring-gold-soft/40' : 'hover:bg-white/3'}`}>
                      <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: HORA_META[h.planet].color }} />
                      <span className="w-24 text-sm text-white/80">{h.planet}</span>
                      <span className="text-xs text-white/60">{HORA_META[h.planet].sa}</span>
                      <span className="ml-auto whitespace-nowrap font-mono text-xs text-white/60" data-testid="hora-times">{clock(h.start)} – {clock(h.end)}</span>
                    </motion.div>
                  );
                })}
              </div>
            </Card>
          ))}
        </div>
      )}
      <MethodLine kind="day" />
    </div>
  );
}
