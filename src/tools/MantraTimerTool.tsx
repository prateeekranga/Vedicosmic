import { useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { motion } from 'framer-motion';
import { Plus, RotateCcw, Flame, Check } from 'lucide-react';
import { MANTRAS } from '@/data/mantras';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Field';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { useDeviceStore } from '@/contexts/DeviceStoreContext';
import { useToast } from '@/contexts/ToastContext';
import { useWakeLock } from '@/hooks/useWakeLock';

/** Beads in a round the visitor can choose. 108 is the default, so every count saved before the choice existed keeps its meaning. */
export const TARGETS = [27, 54, 108, 1008] as const;
export const DEFAULT_TARGET = 108;
/** The id the visitor's own mantra or name is counted under, after the eight listed mantras. */
export const OWN_ID = 'own';
export const OWN_MAX = 40;

/** One mantra's tally for the sitting: the count so far and how much of it is already in the streak. */
export interface Tally { count: number; logged: number }
export type Tallies = Record<string, Tally>;
export interface JapaSitting { idx: number; tallies: Tallies; target: number; own: string }
const KEY = 'vc.japa.v1';
const whole = (n: unknown) => (typeof n === 'number' && Number.isFinite(n) && n > 0 ? Math.floor(n) : 0);

/** Whatever was saved, made safe: unknown mantras are dropped, bad numbers become 0, and `logged` never passes `count`. */
export function normaliseSitting(raw: unknown, ids: readonly string[]): JapaSitting {
  const r = (raw && typeof raw === 'object' ? raw : {}) as { idx?: unknown; tallies?: unknown; target?: unknown; own?: unknown };
  const src = (r.tallies && typeof r.tallies === 'object' ? r.tallies : {}) as Record<string, { count?: unknown; logged?: unknown } | null>;
  const tallies: Tallies = {};
  for (const id of ids) {
    const t = src[id];
    const count = whole(t?.count);
    if (count > 0) tallies[id] = { count, logged: Math.min(count, whole(t?.logged)) };
  }
  const idx = typeof r.idx === 'number' && Number.isInteger(r.idx) && r.idx >= 0 && r.idx < ids.length ? r.idx : 0;
  // A count saved before the target could be chosen has no target: it was always a round of 108.
  const target = (TARGETS as readonly number[]).includes(r.target as number) ? (r.target as number) : DEFAULT_TARGET;
  return { idx, tallies, target, own: cleanOwn(r.own) };
}
/**
 * The name or mantra the visitor typed, kept as plain text: no control characters, at most OWN_MAX long.
 * It is read character by character, so one written as a pair of code units (an emoji, a rare letter) is
 * kept whole or left out whole, and half of a pair on its own is dropped.
 */
export function cleanOwn(v: unknown): string {
  if (typeof v !== 'string') return '';
  let out = '';
  for (const ch of v) {
    const code = ch.charCodeAt(0);
    if (ch.length === 1 && code >= 0xd800 && code <= 0xdfff) continue;
    const next = code < 32 || code === 127 ? ' ' : ch;
    if (out.length + next.length > OWN_MAX) break;
    out += next;
  }
  return out;
}
/** Completed rounds and the place in the current round for a count and a chosen target. */
export function roundOf(count: number, target: number): { rounds: number; inRound: number } {
  return { rounds: Math.floor(count / target), inRound: count % target };
}
/** The tally after one more repetition of mantra `id`. */
export function addCount(tallies: Tallies, id: string): Tallies {
  const t = tallies[id] ?? { count: 0, logged: 0 };
  return { ...tallies, [id]: { ...t, count: t.count + 1 } };
}
/** The tally after Start again on mantra `id`: only that mantra is cleared. */
export function clearCount(tallies: Tallies, id: string): Tallies {
  const rest = { ...tallies };
  delete rest[id];
  return rest;
}
const ids = [...MANTRAS.map((m) => m.id), OWN_ID];
const OWN_IDX = MANTRAS.length;
const loadSitting = (): JapaSitting => {
  try { return normaliseSitting(JSON.parse(localStorage.getItem(KEY) || 'null'), ids); } catch { return normaliseSitting(null, ids); }
};
/** Written only while there is a count, an own mantra or a chosen target to keep, so a visit that changes nothing leaves nothing behind. */
const saveSitting = (s: JapaSitting) => {
  try {
    if (Object.keys(s.tallies).length === 0 && !s.own.trim() && s.target === DEFAULT_TARGET) localStorage.removeItem(KEY);
    else localStorage.setItem(KEY, JSON.stringify(s));
  } catch { /* storage full or blocked */ }
};

export default function MantraTimerTool() {
  const [sitting, setSitting] = useState<JapaSitting>(loadSitting);
  const [awake, setAwake] = useState(false);     // true for a few minutes after each count
  const awakeTimer = useRef<number | null>(null);
  const sittingRef = useRef(sitting);
  const idx = sitting.idx;
  const pulseRef = useRef<HTMLButtonElement>(null);
  const ownRef = useRef<HTMLInputElement>(null);
  const { data, streakNow, recordPracticeSession } = useDeviceStore();
  const { notify } = useToast();
  const isOwn = idx === OWN_IDX;
  const mantra = MANTRAS[idx] ?? MANTRAS[0];
  const curId = isOwn ? OWN_ID : mantra.id;
  const curName = isOwn ? (sitting.own.trim() || 'Your own mantra') : mantra.name;
  // The chip shows the first 18 characters of an own mantra, counted as characters so none is cut in half.
  const ownChars = Array.from(sitting.own.trim());
  const ownChip = ownChars.length ? `Own: ${ownChars.slice(0, 18).join('')}${ownChars.length > 18 ? '…' : ''}` : 'Own mantra or name';
  const target = sitting.target;
  const tally = sitting.tallies[curId] ?? { count: 0, logged: 0 };
  const count = tally.count;
  const loggedAt = tally.logged;
  useWakeLock(awake);
  useEffect(() => () => { if (awakeTimer.current) window.clearTimeout(awakeTimer.current); }, []);
  const commit = (next: JapaSitting) => { sittingRef.current = next; setSitting(next); saveSitting(next); };

  const { rounds, inRound } = roundOf(count, target);
  const ratio = inRound / target;
  const roundWord = target === DEFAULT_TARGET ? 'mala' : 'round';

  // Keyboard: space to count. A held key does not count again and again, and a focused field keeps its own Space.
  // Space on a focused button is swallowed on key-up too, so it counts once instead of also clicking that button.
  useEffect(() => {
    const typing = () => { const tag = document.activeElement?.tagName; return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT'; };
    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'Space' && !typing()) {
        e.preventDefault();
        if (!e.repeat) tick();
      }
    };
    const onKeyUp = (e: KeyboardEvent) => { if (e.code === 'Space' && !typing()) e.preventDefault(); };
    window.addEventListener('keydown', onKey);
    window.addEventListener('keyup', onKeyUp);
    return () => { window.removeEventListener('keydown', onKey); window.removeEventListener('keyup', onKeyUp); };
  });

  // The running tallies live in a ref as well, so quick taps never read a stale count and the toast
  // is raised once, outside the state update.
  const tick = () => {
    const cur = sittingRef.current;
    const id = cur.idx === OWN_IDX ? OWN_ID : MANTRAS[cur.idx].id;
    const tallies = addCount(cur.tallies, id);
    const next = tallies[id].count;
    commit({ ...cur, tallies });
    setAwake(true);
    if (awakeTimer.current) window.clearTimeout(awakeTimer.current);
    awakeTimer.current = window.setTimeout(() => setAwake(false), 5 * 60 * 1000);
    const done = next % cur.target === 0;
    if (done) notify(`${cur.target === DEFAULT_TARGET ? 'Mala' : `Round of ${cur.target}`} complete — ${next / cur.target} round${next / cur.target > 1 ? 's' : ''} 🙏`, 'success');
    // A longer pulse marks a finished round; phones and browsers without vibration simply skip it.
    if (navigator.vibrate) navigator.vibrate(done ? [60, 50, 60] : 8);
  };

  const startAgain = () => {
    commit({ ...sittingRef.current, tallies: clearCount(sittingRef.current.tallies, curId) });
    notify(`${curName}: count cleared`);
  };
  // Choosing "Own" with nothing typed yet puts the cursor in its field, inside the tap itself so a phone opens its keyboard.
  const choose = (i: number) => {
    const next = { ...sittingRef.current, idx: i };
    if (i === OWN_IDX && !next.own.trim()) {
      flushSync(() => commit(next));
      ownRef.current?.focus();
    } else commit(next);
  };
  const chooseTarget = (t: number) => commit({ ...sittingRef.current, target: t });
  const setOwn = (v: string) => commit({ ...sittingRef.current, own: cleanOwn(v) });

  // Counting on after a log adds a new batch: only the repetitions since the last log are recorded.
  const pending = count - loggedAt;
  const complete = () => {
    if (pending <= 0) return;
    recordPracticeSession(pending);
    commit({ ...sittingRef.current, tallies: { ...sittingRef.current.tallies, [curId]: { count, logged: count } } });
    notify(`Session logged: ${pending} repetitions`);
  };

  // Circle geometry
  const R = 130, C = 2 * Math.PI * R;

  return (
    <div className="space-y-8">
      <div className="space-y-4">
        <div className="flex flex-wrap gap-2">
          {MANTRAS.map((m, i) => (
            <button key={m.id} onClick={() => choose(i)} aria-pressed={i === idx}
              className={`rounded-full border px-4 py-1.5 text-sm transition-all ${
                i === idx ? 'border-gold-soft/60 bg-gold-bright/10 text-gold-pale' : 'border-white/10 text-white/60 hover:border-white/30'
              }`}>{m.name}</button>
          ))}
          <button onClick={() => choose(OWN_IDX)} aria-pressed={isOwn}
            className={`rounded-full border px-4 py-1.5 text-sm transition-all ${
              isOwn ? 'border-gold-soft/60 bg-gold-bright/10 text-gold-pale' : 'border-white/10 text-white/60 hover:border-white/30'
            }`}>{ownChip}</button>
        </div>
        {/* Right under the choice, so the field is in view the moment "Own" is chosen, on a phone too. */}
        {isOwn && (
          <div className="max-w-xl" data-testid="japa-own-field">
            <Input ref={ownRef} id="japa-own" label="Mantra or name to count (for example Ram or Radha)" value={sitting.own} maxLength={OWN_MAX}
              autoComplete="off" onChange={(e) => setOwn(e.target.value)} />
            <p className="mt-2 text-xs leading-relaxed text-white/60">Plain text, up to {OWN_MAX} characters. It is kept on this device with your count and never sent anywhere.</p>
          </div>
        )}
      </div>

      <div className="grid gap-8 lg:grid-cols-[320px_1fr]">
        <Card className="flex flex-col items-center p-8">
          {/* What is being counted, on the counter itself. */}
          <p data-testid="japa-name" className="mb-4 max-w-full break-words text-center font-heading text-base text-gold-pale">{curName}</p>
          <button ref={pulseRef} onClick={tick}
            className="relative flex items-center justify-center rounded-full">
            <span className="sr-only">Count one repetition. </span>
            <svg width="300" height="300" viewBox="0 0 300 300" className="h-auto w-full max-w-[300px]">
              <circle cx="150" cy="150" r={R} fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="6" />
              <motion.circle cx="150" cy="150" r={R} fill="none" stroke="#FFD700" strokeWidth="6"
                strokeLinecap="round" strokeDasharray={C} transform="rotate(-90 150 150)"
                animate={{ strokeDashoffset: C - ratio * C }} transition={{ type: 'spring', stiffness: 120, damping: 20 }} />
            </svg>
            <motion.div key={count} initial={{ scale: 0.85 }} animate={{ scale: 1 }}
              className="absolute flex flex-col items-center">
              <span className="font-display text-6xl text-gradient-gold">{inRound}</span>
              <span className="mt-1 text-xs text-white/60">of {target} · tap or press space</span>
            </motion.div>
          </button>
          <div className="mt-6 flex gap-3">
            <Button onClick={tick}><Plus className="h-4 w-4" /> Count</Button>
            <Button variant="ghost" onClick={startAgain} disabled={count === 0}><RotateCcw className="h-4 w-4" /> Start again</Button>
          </div>
          <fieldset className="mt-6 w-full">
            <legend className="mb-2 w-full text-center text-xs text-white/60">Beads in a round</legend>
            <div className="flex justify-center gap-2">
              {TARGETS.map((t) => (
                <button key={t} type="button" onClick={() => chooseTarget(t)} aria-pressed={t === target}
                  className={`min-h-[44px] min-w-[56px] rounded-xl border px-3 text-sm transition-colors ${
                    t === target ? 'border-gold-soft/60 bg-gold-bright/10 text-gold-pale' : 'border-white/15 text-white/70 hover:border-white/30'
                  }`}>{t}</button>
              ))}
            </div>
          </fieldset>
          {rounds > 0 && <Badge tone="gold" className="mt-4">{rounds} {roundWord}{rounds > 1 ? 's' : ''} · {count} total</Badge>}
        </Card>

        <div className="space-y-5">
          {/* A listed mantra shows its text and meaning; an own mantra is already named on the counter. */}
          {!isOwn && (
            <Card className="p-6">
              <span className="eyebrow">{mantra.deity} · {mantra.purpose}</span>
              <p className="mt-3 font-sacred text-2xl leading-relaxed text-gold-pale">{mantra.devanagari}</p>
              <p className="mt-3 text-sm italic text-white/70">{mantra.transliteration}</p>
              <p className="mt-4 text-sm leading-relaxed text-white/60">{mantra.meaning}</p>
            </Card>
          )}

          <Card className="p-6">
              <div className="flex items-center gap-3">
                <Flame className="h-5 w-5 text-warning" />
                <div className="flex-1">
                  <div className="font-medium text-white">Your japa streak</div>
                  <div className="text-xs text-white/60">Kept on this device</div>
                </div>
                <div className="text-right">
                  <div className="font-display text-3xl text-gradient-gold">{streakNow}</div>
                  <div className="text-xs text-white/60">day{streakNow !== 1 ? 's' : ''}</div>
                </div>
              </div>
              <div className="mt-4 grid grid-cols-2 gap-3 text-center text-sm">
                <div className="rounded-xl bg-cosmic-light/30 py-3">
                  <div className="text-xl text-white">{data.practiceStreak.totalSessions}</div>
                  <div className="text-xs text-white/60">sessions</div>
                </div>
                <div className="rounded-xl bg-cosmic-light/30 py-3">
                  <div className="text-xl text-white">{data.practiceStreak.totalRepetitions.toLocaleString('en-IN')}</div>
                  <div className="text-xs text-white/60">repetitions</div>
                </div>
              </div>
              <Button variant="outline" className="mt-4 w-full" onClick={complete} disabled={pending <= 0}>
                {count > 0 && pending <= 0 ? <><Check className="h-4 w-4" /> Logged</> : `Log this session (${pending})`}
              </Button>
            </Card>
        </div>
      </div>
    </div>
  );
}
