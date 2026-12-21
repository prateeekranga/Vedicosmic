import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Star, Sparkles } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { DateSelect } from '@/components/ui/DateSelect';
import { NAKSHATRAS as NAKS, RULER_COLOR } from '@/data/nakshatras';
import { ShareBar } from '@/components/ShareBar';
import { useShareResult } from '@/contexts/ShareContext';
import { siderealLongitude } from '@/engine/sky';
import { ENGINE_MARGIN_DEG, nearBoundary, zodiacPosition, type Boundary } from '@/engine/core';
import type { ResolvedTime } from '@/engine/time';
import { PlaceSearch } from '@/components/astro/PlaceSearch';
import { AstroNote } from '@/components/astro/AstroNote';
import { ClockNote } from '@/components/astro/ClockNote';
import { MethodLine } from '@/components/astro/MethodLine';
import { birthInstant } from '@/lib/birthTime';
import { DEFAULT_DAY_ZONE, nakshatrasOfDay, type DayStars } from '@/lib/dayNakshatra';
import type { ChosenPlace } from '@/lib/places';
import { trackEvent } from '@/lib/analytics';

const rad = Math.PI / 180;

const SEG = 360 / 27;
/** The page for a nakshatra: /nakshatra/purva-phalguni. */
const starPath = (name: string): string => `/nakshatra/${name.toLowerCase().replace(/ /g, '-')}`;
const dayLabel = (date: string): string => new Date(`${date}T12:00:00Z`).toLocaleDateString('en-GB', { timeZone: 'UTC', day: 'numeric', month: 'long', year: 'numeric' });
const HALF_HOUR = 30 * 60000;

interface Result {
  idx: number;
  pada: number;
  lon: number;
  borderline: Boundary | null;
  /** The nakshatra differs half an hour either side of the birth time. */
  timeSensitive: boolean;
  resolved: ResolvedTime;
  zone: string;
  time: string;
}

/** What a date with no birth time gives: the star or stars the Moon crossed that civil day. */
interface DayResult {
  date: string;
  day: DayStars;
  /** The place the day was taken in, or null when the visitor gave none and it is Indian Standard Time. */
  placeName: string | null;
}

export default function NakshatraTool() {
  const [sel, setSel] = useState(0);
  const [dob, setDob] = useState('');
  const [time, setTime] = useState('');
  const [place, setPlace] = useState<ChosenPlace | null>(null);
  const [useLater, setUseLater] = useState(false);
  const [result, setResult] = useState<Result | null>(null);
  /** "I don't know the time": the date alone is used, and a place is optional. */
  const [noTime, setNoTime] = useState(false);
  const [dayResult, setDayResult] = useState<DayResult | null>(null);

  const compute = (later: boolean) => {
    if (!dob || !time || !place) return;
    const resolved = birthInstant(dob, time, place, later);
    if (!Number.isFinite(resolved.utcMs)) return;
    const lon = siderealLongitude('moon', resolved.utcMs);
    const pos = zodiacPosition(lon);
    const near = [-HALF_HOUR, HALF_HOUR].some((dt) => zodiacPosition(siderealLongitude('moon', resolved.utcMs + dt)).nakshatra !== pos.nakshatra);
    setResult({ idx: pos.nakshatra, pada: pos.pada, lon, borderline: nearBoundary(lon, ENGINE_MARGIN_DEG), timeSensitive: near, resolved, zone: place.zone, time });
    setSel(pos.nakshatra);
  };

  const computeDay = () => {
    if (!dob) return;
    const day = nakshatrasOfDay(dob, { zone: place?.zone ?? DEFAULT_DAY_ZONE, offsetMinutes: place?.offsetMinutes });
    if (day.stars.length === 0) return;
    setDayResult({ date: dob, day, placeName: place?.label ?? null });
    setSel(day.stars[0].nakshatra);
  };

  const find = () => {
    setUseLater(false);
    if (noTime) {
      setResult(null);
      computeDay();
      trackEvent('chart_created', { tool: 'nakshatra', time: 'unknown' });
      return;
    }
    setDayResult(null);
    compute(false);
    trackEvent('chart_created', { tool: 'nakshatra' });
  };

  const nak = NAKS[sel];
  const dayNames = dayResult ? dayResult.day.stars.map((d) => NAKS[d.nakshatra]) : [];
  useShareResult(result
    ? `My Moon Nakshatra is ${NAKS[result.idx].name} (${NAKS[result.idx].dev}), pada ${result.pada} 🌙`
    : dayResult
      ? (dayNames.length === 1
        ? `My Moon Nakshatra is ${dayNames[0].name} (${dayNames[0].dev}) 🌙`
        : `The Moon was in ${dayNames.map((n) => n.name).join(' and ')} on my birth date 🌙`)
      : null);

  /* wheel geometry */
  const C = 150, R1 = 96, R2 = 138;
  const pt = (a: number, r: number) => ({ x: C + r * Math.cos(a * rad), y: C + r * Math.sin(a * rad) });
  const segPath = (i: number) => {
    const a1 = i * SEG - 90, a2 = (i + 1) * SEG - 90;
    const p1 = pt(a1, R1), p2 = pt(a1, R2), p3 = pt(a2, R2), p4 = pt(a2, R1);
    return `M ${p1.x} ${p1.y} L ${p2.x} ${p2.y} A ${R2} ${R2} 0 0 1 ${p3.x} ${p3.y} L ${p4.x} ${p4.y} A ${R1} ${R1} 0 0 0 ${p1.x} ${p1.y} Z`;
  };
  const moonAngle = result ? result.lon - 90 : null;

  const stars = useMemo(() => Array.from({ length: 40 }, () => ({
    x: 20 + Math.random() * 260, y: 20 + Math.random() * 260, r: Math.random() * 1.1 + 0.3, o: Math.random() * 0.5 + 0.15,
  })), []);

  return (
    <div className="space-y-8">
      <Card className="p-6 sm:p-8">
        <p className="max-w-2xl text-sm leading-relaxed text-white/65">
          The Moon crosses one of <b className="text-white">27 nakshatras</b> — lunar mansions — every day of its monthly
          journey. The mansion it occupied at your birth is your <b className="text-white">janma nakshatra</b>, the
          seed-star of your temperament. Explore the wheel, or enter your birth details to find yours.
        </p>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <DateSelect value={dob} onChange={setDob} />
          <div>
            <label className="text-sm text-white/70">Birth time
              <input type="time" value={time} onChange={(e) => setTime(e.target.value)} disabled={noTime}
                className="mt-1.5 block w-full rounded-xl border border-white/12 bg-cosmic-darker/60 px-4 py-3 text-white outline-none focus:border-brand-cyan disabled:opacity-40" />
            </label>
            <label className="mt-2 flex items-center gap-2 text-sm text-white/70">
              <input type="checkbox" checked={noTime} onChange={(e) => { setNoTime(e.target.checked); setResult(null); setDayResult(null); }}
                className="h-4 w-4 accent-brand-cyan" />
              I don’t know the time
            </label>
          </div>
          <PlaceSearch id="nak-place" label={noTime ? 'Place of birth (optional)' : 'Place of birth'} value={place} onChange={setPlace} allowOffsetOverride className="sm:col-span-2" />
        </div>
        <Button className="mt-5" onClick={find} disabled={!dob || (!noTime && (!time || !place))}><Star className="mr-2 h-4 w-4" /> Find my star</Button>
        {result && (
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-4 text-sm text-white/75">
            <Sparkles className="mr-1 inline h-4 w-4 text-gold-300" />
            Your janma nakshatra is <b className="text-gold-300">{NAKS[result.idx].name} · {NAKS[result.idx].dev}</b>, pada {result.pada}
            <span className="text-white/60"> (sidereal Moon {result.lon.toFixed(2)}°)</span>
            {' '}<Link to={starPath(NAKS[result.idx].name)} className="text-brand-cyan underline underline-offset-2">Read about {NAKS[result.idx].name}</Link>
          </motion.p>
        )}
        {dayResult && <DayStarsResult r={dayResult} />}
        {result && (
          <div className="mt-3 space-y-2">
            <ClockNote resolved={result.resolved} time={result.time} zone={result.zone} useLater={useLater}
              onUseLater={(later) => { setUseLater(later); compute(later); }} />
            {result.borderline && (
              <AstroNote>
                The Moon is within 0.05° of the edge of a {result.borderline}: even an exact calculation cannot say which side,
                so either reading is possible.
              </AstroNote>
            )}
            {!result.borderline && result.timeSensitive && (
              <AstroNote>The Moon changes nakshatra within 30 minutes of this time, so a less exact birth time could give the neighbouring nakshatra.</AstroNote>
            )}
          </div>
        )}
        {result && (
          <div className="mt-4 flex flex-wrap items-center gap-3 rounded-2xl border border-white/8 bg-white/[0.02] px-5 py-3.5">
            <p className="text-sm text-white/60">Share your result</p>
            <ShareBar url={window.location.href} title="Nakshatra Explorer · VediCosmic"
              text={`My Moon Nakshatra is ${NAKS[result.idx].name} (${NAKS[result.idx].dev}), pada ${result.pada} 🌙`} className="ml-auto" />
          </div>
        )}
      </Card>

      <div className="grid gap-8 lg:grid-cols-2">
        {/* wheel */}
        <Card className="p-6">
          <span className="eyebrow">The wheel of 27 mansions</span>
          <svg viewBox="0 0 300 300" className="mx-auto mt-3 w-full max-w-[400px]">
            {stars.map((s, i) => <circle key={i} cx={s.x} cy={s.y} r={s.r} fill="#fff" opacity={s.o} />)}
            {NAKS.map((nk, i) => {
              const active = i === sel;
              const mid = (i + 0.5) * SEG - 90;
              const lp = pt(mid, (R1 + R2) / 2);
              return (
                <g key={nk.n} onClick={() => setSel(i)} className="cursor-pointer">
                  <motion.path d={segPath(i)} fill={RULER_COLOR[nk.ruler]}
                    animate={{ opacity: active ? 0.85 : 0.22 }} whileHover={{ opacity: 0.6 }}
                    stroke="rgba(0,0,0,0.5)" strokeWidth="0.6" />
                  <text x={lp.x} y={lp.y + 2.5} textAnchor="middle" fontSize="7.5"
                    fill={active ? '#fff' : 'rgba(255,255,255,0.55)'} className="pointer-events-none select-none">{nk.n}</text>
                </g>
              );
            })}
            <circle cx={C} cy={C} r={R1 - 8} fill="rgba(10,8,30,0.85)" stroke="rgba(255,255,255,0.1)" />
            {/* moon marker */}
            {moonAngle != null && (() => { const p = pt(moonAngle, (R1 + R2) / 2); return (
              <motion.g initial={{ scale: 0 }} animate={{ scale: 1 }}>
                <circle cx={p.x} cy={p.y} r="7" fill="#FFF7DB" style={{ filter: 'drop-shadow(0 0 8px #FFD700)' }} />
                <circle cx={p.x + 2} cy={p.y - 1} r="5.4" fill="#0a081e" opacity="0.85" />
              </motion.g>
            ); })()}
            {/* centre: selected */}
            <text x={C} y={C - 14} textAnchor="middle" className="font-sacred" fontSize="17" fill="#FFD700">{nak.dev}</text>
            <text x={C} y={C + 4} textAnchor="middle" fontSize="11" fill="rgba(255,255,255,0.85)">{nak.name}</text>
            <text x={C} y={C + 18} textAnchor="middle" fontSize="8" fill="rgba(255,255,255,0.45)">#{nak.n} of 27 · {nak.ruler}</text>
          </svg>
          <p className="mt-2 text-center text-[11px] text-white/60">Tap any segment · colours show the ruling planet</p>
        </Card>

        {/* details */}
        <AnimatePresence mode="wait">
          <motion.div key={nak.n} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}>
            <Card className="space-y-4 p-6">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="font-heading text-h3 text-white">{nak.name} <span className="font-sacred text-gold-300">{nak.dev}</span></h3>
                {result && result.idx === sel && <Badge tone="gold">Your star</Badge>}
                {dayResult && dayNames.some((n) => n.n === nak.n) && <Badge tone="gold">{dayNames.length === 1 ? 'Your star' : 'One of the day’s stars'}</Badge>}
              </div>
              <div className="grid gap-3 text-sm sm:grid-cols-2">
                <div className="rounded-xl border border-white/8 bg-white/[0.02] p-3">
                  <p className="text-xs text-white/60">Ruling planet</p>
                  <p className="mt-0.5 flex items-center gap-2 text-white/85">
                    <span className="h-2.5 w-2.5 rounded-full" style={{ background: RULER_COLOR[nak.ruler] }} />{nak.ruler}
                  </p>
                </div>
                <div className="rounded-xl border border-white/8 bg-white/[0.02] p-3">
                  <p className="text-xs text-white/60">Presiding deity</p>
                  <p className="mt-0.5 text-white/85">{nak.deity}</p>
                </div>
                <div className="rounded-xl border border-white/8 bg-white/[0.02] p-3">
                  <p className="text-xs text-white/60">Symbol</p>
                  <p className="mt-0.5 text-white/85">{nak.symbol}</p>
                </div>
                <div className="rounded-xl border border-white/8 bg-white/[0.02] p-3">
                  <p className="text-xs text-white/60">Span</p>
                  <p className="mt-0.5 text-white/85">{(sel * SEG).toFixed(2)}° – {((sel + 1) * SEG).toFixed(2)}°</p>
                </div>
              </div>
              <p className="text-sm leading-relaxed text-white/65"><Sparkles className="mr-1 inline h-4 w-4 text-gold-soft" />{nak.trait}</p>
              <div className="flex flex-wrap gap-2">
                {[1, 2, 3, 4].map((p) => (
                  <span key={p} className={`rounded-full border px-2.5 py-1 text-xs ${result && result.idx === sel && result.pada === p ? 'border-gold-soft/60 bg-gold-bright/10 text-gold-pale' : 'border-white/10 text-white/60'}`}>
                    Pada {p}
                  </span>
                ))}
              </div>
              <MethodLine kind="moon" />
            </Card>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}

/** The result of a date with no time: one star, or each star in turn with the clock time of the change. */
function DayStarsResult({ r }: { r: DayResult }) {
  const { stars } = r.day;
  const names = stars.map((d) => NAKS[d.nakshatra]);
  const where = r.placeName ? `the clock of ${r.placeName}` : 'Indian Standard Time (UTC+5:30), as no place was given';
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-4 space-y-3 text-sm text-white/75">
      {stars.length === 1 ? (
        <p>
          <Sparkles className="mr-1 inline h-4 w-4 text-gold-300" />
          Your janma nakshatra is <b className="text-gold-300">{names[0].name} · {names[0].dev}</b>. The Moon stayed in it for the whole of
          {' '}{dayLabel(r.date)}, so the birth time was not needed. The pada does need the time.
        </p>
      ) : (
        <>
          <p>
            <Sparkles className="mr-1 inline h-4 w-4 text-gold-300" />
            On {dayLabel(r.date)} the Moon was in {stars.length === 2 ? 'two' : 'three'} nakshatras, so the date alone does not name one.
            Which applies depends on the birth time:
          </p>
          <ul className="space-y-1.5">
            {stars.map((d, i) => (
              <li key={d.nakshatra} className="rounded-xl border border-white/8 bg-white/[0.02] px-4 py-2.5">
                <b className="text-gold-300">{names[i].name} · {names[i].dev}</b>
                <span className="text-white/65">
                  {i === 0 ? ` for a birth before ${d.toClock}` : i === stars.length - 1 ? ` for a birth from ${d.fromClock}` : ` for a birth from ${d.fromClock} to ${d.toClock}`}
                </span>
              </li>
            ))}
          </ul>
        </>
      )}
      <p className="text-xs text-white/60">The day is taken from midnight to midnight on {where}.</p>
      <p className="flex flex-wrap gap-x-4 gap-y-1">
        {names.map((n) => (
          <Link key={n.n} to={starPath(n.name)} className="text-brand-cyan underline underline-offset-2">Read about {n.name}</Link>
        ))}
      </p>
    </motion.div>
  );
}
