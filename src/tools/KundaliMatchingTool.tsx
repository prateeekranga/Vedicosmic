import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { AlertTriangle, ArrowLeftRight, Check, HelpCircle, Heart, RotateCcw, Sparkles, X } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Input, Select } from '@/components/ui/Field';
import { DateSelect } from '@/components/ui/DateSelect';
import { PlaceSearch } from '@/components/astro/PlaceSearch';
import type { ChosenPlace } from '@/lib/places';
import { NAKSHATRAS } from '@/data/nakshatras';
import { rashiLabel } from '@/data/ashtakoot';
import { DOSHA_NOTE, READING_TEXT, needsHalfOfSign, rashisOfNakshatra, type DoshaReport } from '@/lib/ashtakoot';
import { matchPeople, type MatchReport, type PartnerInput, type PartnerMoon } from '@/lib/matchmaking';
import { SaveOnDeviceButton } from '@/components/device/SaveOnDeviceButton';
import { useDeviceStore } from '@/contexts/DeviceStoreContext';
import { useToast } from '@/contexts/ToastContext';
import { parseISODate } from '@/engine/numerology/core';

function useCountUp(target: number, dur = 1000) {
  const [v, setV] = useState(0);
  useEffect(() => {
    let raf = 0; const t0 = performance.now();
    const tick = (t: number) => {
      const p = Math.min(1, (t - t0) / dur);
      setV(target * (1 - Math.pow(1 - p, 3)));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, dur]);
  return v;
}

const fmt = (n: number): string => (Number.isInteger(n) ? String(n) : n.toFixed(1));

type Mode = 'birth' | 'chosen';
interface Partner {
  name: string;
  mode: Mode;
  dob: string;
  time: string;
  timeUnknown: boolean;
  place: ChosenPlace | null;
  nakshatra: string; // index as text, '' = not chosen
  rashi: string;
  half: '' | 'first' | 'second';
}
const blank = (): Partner => ({ name: '', mode: 'birth', dob: '', time: '', timeUnknown: false, place: null, nakshatra: '', rashi: '', half: '' });

/** The partner as the matching code reads it, or what is still missing. */
function readPartner(p: Partner, fallbackName: string): { input: PartnerInput } | { missing: string } {
  const name = p.name.trim() || fallbackName;
  if (p.mode === 'chosen') {
    if (p.nakshatra === '') return { missing: 'Choose the birth star.' };
    const n = Number(p.nakshatra);
    const rashis = rashisOfNakshatra(n);
    const rashi = rashis.length === 1 ? rashis[0] : p.rashi === '' ? -1 : Number(p.rashi);
    if (!rashis.includes(rashi)) return { missing: 'Choose the Moon sign.' };
    const split = needsHalfOfSign(n, rashi);
    if (split && p.half === '') return { missing: 'Choose which half of the sign the Moon was in.' };
    return { input: { kind: 'chosen', name, nakshatraIndex: n, rashiIndex: rashi, half: split ? (p.half as 'first' | 'second') : undefined } };
  }
  if (!p.dob) return { missing: 'Enter the date of birth.' };
  if (!parseISODate(p.dob)) return { missing: 'That date does not exist. Check the day and month.' };
  if (!p.timeUnknown && !p.time) return { missing: 'Enter the time of birth, or tick that you do not know it.' };
  if (!p.place) return { missing: 'Choose the place of birth from the list.' };
  return { input: { kind: 'birth', name, date: p.dob, time: p.timeUnknown ? null : p.time, place: p.place } };
}

function PartnerForm({ id, label, p, setP, showMissing }: { id: string; label: string; p: Partner; setP: (p: Partner) => void; showMissing: boolean }) {
  const read = readPartner(p, label);
  const n = p.nakshatra === '' ? null : Number(p.nakshatra);
  const rashis = n === null ? [] : rashisOfNakshatra(n);
  const rashi = rashis.length === 1 ? rashis[0] : p.rashi === '' ? null : Number(p.rashi);
  const dateBad = p.mode === 'birth' && p.dob !== '' && !parseISODate(p.dob);
  return (
    <fieldset className="min-w-0 space-y-4">
      <legend className="mb-3 font-heading text-h5 text-gold-pale">{label}</legend>
      <Input id={`${id}-name`} label="Name (optional)" value={p.name} maxLength={40} onChange={(e) => setP({ ...p, name: e.target.value })} placeholder={label === 'Groom' ? 'e.g. Arjuna' : 'e.g. Subhadra'} />
      <div role="group" aria-label={`${label}: how to enter the Moon`} className="grid grid-cols-2 gap-2">
        {([['birth', 'Birth details'], ['chosen', 'Moon sign and star']] as const).map(([m, text]) => (
          <button key={m} type="button" aria-pressed={p.mode === m} onClick={() => setP({ ...p, mode: m })} data-sound="tap"
            className={`rounded-xl border px-2 py-2 text-sm transition-all ${p.mode === m ? 'border-gold-400/60 bg-gold-400/10 text-gold-200' : 'border-white/12 text-white/60'}`}>
            {text}
          </button>
        ))}
      </div>

      {p.mode === 'birth' ? (
        <div className="space-y-4">
          <DateSelect value={p.dob} onChange={(iso) => setP({ ...p, dob: iso })} label="Date of birth" />
          {dateBad && <p role="alert" className="text-xs text-error">That date does not exist. Check the day and month.</p>}
          <Input id={`${id}-time`} type="time" label="Time of birth" value={p.time} disabled={p.timeUnknown}
            onChange={(e) => setP({ ...p, time: e.target.value })} />
          <label className="flex cursor-pointer items-center gap-2 text-sm text-white/70">
            <input type="checkbox" checked={p.timeUnknown} onChange={(e) => setP({ ...p, timeUnknown: e.target.checked, time: e.target.checked ? '' : p.time })} className="h-4 w-4 accent-gold-400" />
            I do not know the time of birth
          </label>
          <PlaceSearch id={`${id}-place`} label="Place of birth" value={p.place} onChange={(place) => setP({ ...p, place })} allowOffsetOverride />
        </div>
      ) : (
        <div className="space-y-4">
          <p className="text-xs text-white/60">{READING_TEXT.quickIntro}</p>
          <Select id={`${id}-nak`} label="Birth star (nakshatra)" value={p.nakshatra}
            onChange={(e) => setP({ ...p, nakshatra: e.target.value, rashi: '', half: '' })}>
            <option value="">Choose…</option>
            {NAKSHATRAS.map((x, i) => <option key={x.name} value={i}>{x.name}</option>)}
          </Select>
          {n !== null && rashis.length === 1 && <p className="text-sm text-white/70">Moon sign: <span className="text-white">{rashiLabel(rashis[0])}</span></p>}
          {n !== null && rashis.length > 1 && (
            <Select id={`${id}-rashi`} label="Moon sign (this star covers two)" value={p.rashi} onChange={(e) => setP({ ...p, rashi: e.target.value, half: '' })}>
              <option value="">Choose…</option>
              {rashis.map((r) => <option key={r} value={r}>{rashiLabel(r)}</option>)}
            </Select>
          )}
          {n !== null && rashi !== null && needsHalfOfSign(n, rashi) && (
            <Select id={`${id}-half`} label="Which half of the sign was the Moon in?" value={p.half} onChange={(e) => setP({ ...p, half: e.target.value as Partner['half'] })}>
              <option value="">Choose…</option>
              <option value="first">First half (0° to 15°)</option>
              <option value="second">Second half (15° to 30°)</option>
            </Select>
          )}
        </div>
      )}
      {showMissing && 'missing' in read && <p role="alert" className="text-xs text-error">{read.missing}</p>}
    </fieldset>
  );
}

const moonLine = (m: PartnerMoon): string => {
  const pl = m.placement;
  return `${rashiLabel(pl.rashiIndex)}, ${NAKSHATRAS[pl.nakshatraIndex].name}${pl.pada ? `, pada ${pl.pada}` : ''}`;
};

function DoshaCard({ d }: { d: DoshaReport }) {
  return (
    <Card className="p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h4 className="font-heading text-base text-white">{d.name}</h4>
        <Badge tone={d.present ? 'warning' : 'success'}>{d.present ? 'Marked' : 'Not marked'}</Badge>
      </div>
      <p className="mt-2 text-sm leading-relaxed text-white/70">{d.summary}</p>
      {d.exceptions.length > 0 && (
        <div className="mt-3">
          <p className="text-xs uppercase tracking-wider text-white/60">Exceptions the tradition lists</p>
          <ul className="mt-2 space-y-2">
            {d.exceptions.map((e) => (
              <li key={e.text} className="flex items-start gap-2 text-sm text-white/70">
                {e.applies === true ? <Check className="mt-0.5 h-4 w-4 shrink-0 text-success" aria-label="Holds for this pair" />
                  : e.applies === null ? <HelpCircle className="mt-0.5 h-4 w-4 shrink-0 text-white/60" aria-label="Needs a detail not entered" />
                    : <X className="mt-0.5 h-4 w-4 shrink-0 text-white/60" aria-label="Does not hold for this pair" />}
                <span>{e.text} <span className="text-white/60">{e.applies === true ? 'Holds for this pair.' : e.applies === null ? 'Needs the pada, which was not entered.' : 'Does not hold for this pair.'}</span></span>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-xs text-white/60">{DOSHA_NOTE}</p>
        </div>
      )}
    </Card>
  );
}

export default function KundaliMatchingTool() {
  const [groom, setGroom] = useState<Partner>(blank());
  const [bride, setBride] = useState<Partner>(blank());
  const [report, setReport] = useState<MatchReport | null>(null);
  const [tried, setTried] = useState(false);
  const [failed, setFailed] = useState(false);
  const [names, setNames] = useState<[string, string]>(['Groom', 'Bride']);
  const { saveReading } = useDeviceStore();
  const { notify } = useToast();

  const g = readPartner(groom, 'Groom');
  const b = readPartner(bride, 'Bride');
  const ready = 'input' in g && 'input' in b;
  const animated = useCountUp(report?.ashtakoot.total ?? 0);
  const swap = () => { setGroom(bride); setBride(groom); };
  const sameEntry = useMemo(() => {
    const strip = (p: Partner) => JSON.stringify([p.mode, p.dob, p.time, p.timeUnknown, p.place?.label, p.nakshatra, p.rashi, p.half]);
    return groom.mode === bride.mode && strip(groom) === strip(bride) && (groom.dob !== '' || groom.nakshatra !== '');
  }, [groom, bride]);

  const calculate = () => {
    setTried(true);
    if (!('input' in g) || !('input' in b)) return;
    const r = matchPeople(g.input, b.input);
    if (!r) { setFailed(true); return; }
    setFailed(false);
    setNames([g.input.name, b.input.name]);
    setReport(r);
  };

  const save = () => {
    if (!report) return;
    saveReading({
      toolId: 'kundali-matching', toolName: 'Kundali Matching',
      summary: `${names[0]} and ${names[1]}: ${fmt(report.ashtakoot.total)} of 36 on the Ashtakoot`,
    });
    notify('Match saved on this device');
  };

  if (!report) {
    return (
      <div className="mx-auto max-w-3xl">
        <Card className="p-5 sm:p-8">
          <div className="mb-6 text-center">
            <span className="mx-auto mb-3 grid h-12 w-12 place-items-center rounded-full bg-gold-400/10 text-gold-300"><Heart className="h-6 w-6" /></span>
            <h2 className="font-heading text-h3 text-white">Match two Moon charts</h2>
            <p className="mt-1 text-sm text-white/55">Enter each partner by birth details, or by the Moon sign and birth star if the birth time is not known.</p>
          </div>
          <div className="mb-4 flex justify-center">
            <Button variant="ghost" size="sm" onClick={swap}><ArrowLeftRight className="mr-2 h-4 w-4" /> Swap groom and bride</Button>
          </div>
          <p className="mb-6 text-center text-xs text-white/60">Names are optional labels for the report. They do not change the score.</p>
          <div className="grid gap-8 sm:grid-cols-2">
            <PartnerForm id="km-groom" label="Groom" p={groom} setP={setGroom} showMissing={tried} />
            <PartnerForm id="km-bride" label="Bride" p={bride} setP={setBride} showMissing={tried} />
          </div>
          <p className="mt-4 text-xs text-white/60">{READING_TEXT.roles}</p>
          {sameEntry && (
            <p className="mt-4 flex items-start gap-2 rounded-xl border border-gold-soft/20 bg-gold-bright/5 px-4 py-3 text-sm text-white/70">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-gold-soft" />
              These two entries are identical. Matching compares two different Moons, so check the second set of details.
            </p>
          )}
          {failed && <p role="alert" className="mt-4 text-sm text-error">The birth details could not be read. Check the date, the time and the place.</p>}
          {tried && !ready && <p role="alert" className="mt-4 text-sm text-error">Complete both partners’ details to see the result.</p>}
          <Button className="mt-6 w-full" onClick={calculate}>
            <Sparkles className="mr-2 h-4 w-4" /> Match the two charts
          </Button>
        </Card>
      </div>
    );
  }

  const { ashtakoot, groom: gm, bride: bm, swapped } = report;
  const pct = (ashtakoot.total / 36) * 100;
  const uncertain = gm.uncertain || bm.uncertain;
  const dayChange = gm.changesThatDay || bm.changesThatDay;
  const rolesMatter = swapped.total !== ashtakoot.total;

  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="mx-auto max-w-3xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="min-w-0 break-words font-heading text-h3 text-white">{names[0]} <span className="text-white/60">and</span> {names[1]}</h2>
        <Button variant="ghost" size="sm" onClick={() => setReport(null)}><RotateCcw className="mr-2 h-4 w-4" /> Change details</Button>
      </div>

      <Card className="p-5 text-center sm:p-8">
        <p className="text-sm uppercase tracking-wider text-white/60">Ashtakoota · guna milan</p>
        <p className="mt-2 font-display text-6xl text-gradient-gold" aria-label={`${fmt(ashtakoot.total)} out of 36`}>
          {fmt(Math.round(animated * 2) / 2)}<span className="text-2xl text-white/60">/36</span>
        </p>
        <div className="mx-auto mt-4 h-2 w-full max-w-sm overflow-hidden rounded-full bg-white/10" role="presentation">
          <div className="h-full rounded-full bg-gold-bright transition-[width] duration-700" style={{ width: `${pct}%` }} />
        </div>
        <div className="mt-4 flex justify-center"><Badge tone={ashtakoot.tier.tone}>{ashtakoot.tier.label}</Badge></div>
        <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-white/60">{READING_TEXT.caveat}</p>
      </Card>

      {(uncertain || dayChange) && (
        <p className="flex items-start gap-2 rounded-xl border border-gold-soft/20 bg-gold-bright/5 px-4 py-3 text-sm text-white/70">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-gold-soft" />
          {dayChange ? READING_TEXT.dayChange : READING_TEXT.uncertain}
        </p>
      )}

      <Card className="p-5">
        <h3 className="mb-3 font-heading text-h5 text-white">The two Moons</h3>
        <dl className="grid gap-3 text-sm sm:grid-cols-2">
          {([['Groom', names[0], gm], ['Bride', names[1], bm]] as const).map(([role, name, m]) => (
            <div key={role} className="min-w-0">
              <dt className="text-xs uppercase tracking-wider text-white/60">{role}: {name}</dt>
              <dd className="mt-1 break-words text-white/80">{moonLine(m)}</dd>
            </div>
          ))}
        </dl>
      </Card>

      <div>
        <h3 className="mb-3 font-heading text-h5 text-white">The eight kootas</h3>
        <ul className="space-y-3">
          {ashtakoot.kootas.map((k) => (
            <li key={k.key}>
              <details className="group rounded-2xl border border-white/10 bg-cosmic-light/20" open={k.key === 'nadi' || k.key === 'bhakoot'}>
                <summary className="cursor-pointer list-none px-4 py-3 [&::-webkit-details-marker]:hidden">
                  <span className="flex items-baseline justify-between gap-3">
                    <span className="font-medium text-white/90">{k.label}</span>
                    <span className="shrink-0 text-gold-soft">{fmt(k.score)}<span className="text-white/60"> / {k.max}</span></span>
                  </span>
                  <span className="mt-2 block h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                    <span className="block h-full rounded-full bg-gold-bright" style={{ width: `${(k.score / k.max) * 100}%` }} />
                  </span>
                  <span className="mt-2 block break-words text-xs text-white/60">Groom: {k.groom} · Bride: {k.bride}</span>
                </summary>
                <div className="space-y-2 px-4 pb-4 text-sm leading-relaxed text-white/60">
                  <p><span className="text-white/60">Compares: </span>{k.compares}</p>
                  <p><span className="text-white/60">Working: </span>{k.working}</p>
                </div>
              </details>
            </li>
          ))}
        </ul>
        {rolesMatter && (
          <p className="mt-3 text-xs text-white/60">{READING_TEXT.roles} With the two partners’ roles exchanged this pair would score {fmt(swapped.total)} of 36.</p>
        )}
      </div>

      <div>
        <h3 className="mb-3 font-heading text-h5 text-white">Doshas and listed exceptions</h3>
        <div className="space-y-3">{ashtakoot.doshas.map((d) => <DoshaCard key={d.key} d={d} />)}</div>
        <p className="mt-3 text-xs text-white/50">{READING_TEXT.manglik}</p>
      </div>

      <p className="text-center text-xs text-white/60">{READING_TEXT.method}</p>

      <div className="text-center">
        <SaveOnDeviceButton label="Save this match" onSave={save} />
      </div>
    </motion.div>
  );
}
