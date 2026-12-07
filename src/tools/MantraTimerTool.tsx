import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Plus, RotateCcw, Flame, Check } from 'lucide-react';
import { MANTRAS } from '@/data/mantras';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { useDeviceStore } from '@/contexts/DeviceStoreContext';
import { useToast } from '@/contexts/ToastContext';
import { useWakeLock } from '@/hooks/useWakeLock';

const MALA = 108;

/** One mantra's tally for the sitting: the count so far and how much of it is already in the streak. */
export interface Tally { count: number; logged: number }
export type Tallies = Record<string, Tally>;
export interface JapaSitting { idx: number; tallies: Tallies }
const KEY = 'vc.japa.v1';
const whole = (n: unknown) => (typeof n === 'number' && Number.isFinite(n) && n > 0 ? Math.floor(n) : 0);

/** Whatever was saved, made safe: unknown mantras are dropped, bad numbers become 0, and `logged` never passes `count`. */
export function normaliseSitting(raw: unknown, ids: readonly string[]): JapaSitting {
  const r = (raw && typeof raw === 'object' ? raw : {}) as { idx?: unknown; tallies?: unknown };
  const src = (r.tallies && typeof r.tallies === 'object' ? r.tallies : {}) as Record<string, { count?: unknown; logged?: unknown } | null>;
  const tallies: Tallies = {};
  for (const id of ids) {
    const t = src[id];
    const count = whole(t?.count);
    if (count > 0) tallies[id] = { count, logged: Math.min(count, whole(t?.logged)) };
  }
  const idx = typeof r.idx === 'number' && Number.isInteger(r.idx) && r.idx >= 0 && r.idx < ids.length ? r.idx : 0;
  return { idx, tallies };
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
const ids = MANTRAS.map((m) => m.id);
const loadSitting = (): JapaSitting => {
  try { return normaliseSitting(JSON.parse(localStorage.getItem(KEY) || 'null'), ids); } catch { return normaliseSitting(null, ids); }
};
/** Written only while there is a count to keep, so a visit that never counts leaves nothing behind. */
const saveSitting = (s: JapaSitting) => {
  try {
    if (Object.keys(s.tallies).length === 0) localStorage.removeItem(KEY);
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
  const { data, streakNow, recordPracticeSession } = useDeviceStore();
  const { notify } = useToast();
  const mantra = MANTRAS[idx];
  const tally = sitting.tallies[mantra.id] ?? { count: 0, logged: 0 };
  const count = tally.count;
  const loggedAt = tally.logged;
  useWakeLock(awake);
  useEffect(() => () => { if (awakeTimer.current) window.clearTimeout(awakeTimer.current); }, []);
  const commit = (next: JapaSitting) => { sittingRef.current = next; setSitting(next); saveSitting(next); };

  const rounds = Math.floor(count / MALA);
  const inRound = count % MALA;
  const ratio = inRound / MALA;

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
    const id = MANTRAS[cur.idx].id;
    const tallies = addCount(cur.tallies, id);
    const next = tallies[id].count;
    commit({ ...cur, tallies });
    setAwake(true);
    if (awakeTimer.current) window.clearTimeout(awakeTimer.current);
    awakeTimer.current = window.setTimeout(() => setAwake(false), 5 * 60 * 1000);
    if (next % MALA === 0) notify(`Mala complete — ${next / MALA} round${next / MALA > 1 ? 's' : ''} 🙏`, 'success');
    if (navigator.vibrate) navigator.vibrate(8);
  };

  const startAgain = () => {
    commit({ ...sittingRef.current, tallies: clearCount(sittingRef.current.tallies, mantra.id) });
    notify(`${mantra.name}: count cleared`);
  };
  const choose = (i: number) => commit({ ...sittingRef.current, idx: i });

  // Counting on after a log adds a new batch: only the repetitions since the last log are recorded.
  const pending = count - loggedAt;
  const complete = () => {
    if (pending <= 0) return;
    recordPracticeSession(pending);
    commit({ ...sittingRef.current, tallies: { ...sittingRef.current.tallies, [mantra.id]: { count, logged: count } } });
    notify(`Session logged: ${pending} repetitions`);
  };

  // Circle geometry
  const R = 130, C = 2 * Math.PI * R;

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap gap-2">
        {MANTRAS.map((m, i) => (
          <button key={m.id} onClick={() => choose(i)}
            className={`rounded-full border px-4 py-1.5 text-sm transition-all ${
              i === idx ? 'border-gold-soft/60 bg-gold-bright/10 text-gold-pale' : 'border-white/10 text-white/60 hover:border-white/30'
            }`}>{m.name}</button>
        ))}
      </div>

      <div className="grid gap-8 lg:grid-cols-[320px_1fr]">
        <Card className="flex flex-col items-center p-8">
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
              <span className="mt-1 text-xs text-white/60">of {MALA} · tap or press space</span>
            </motion.div>
          </button>
          <div className="mt-6 flex gap-3">
            <Button onClick={tick}><Plus className="h-4 w-4" /> Count</Button>
            <Button variant="ghost" onClick={startAgain} disabled={count === 0}><RotateCcw className="h-4 w-4" /> Start again</Button>
          </div>
          {rounds > 0 && <Badge tone="gold" className="mt-4">{rounds} mala{rounds > 1 ? 's' : ''} · {count} total</Badge>}
        </Card>

        <div className="space-y-5">
          <Card className="p-6">
            <span className="eyebrow">{mantra.deity} · {mantra.purpose}</span>
            <p className="mt-3 font-sacred text-2xl leading-relaxed text-gold-pale">{mantra.devanagari}</p>
            <p className="mt-3 text-sm italic text-white/70">{mantra.transliteration}</p>
            <p className="mt-4 text-sm leading-relaxed text-white/60">{mantra.meaning}</p>
          </Card>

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
