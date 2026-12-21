import { useEffect, useRef } from 'react';

const STEPS = 50;
/** Pre-built style strings, so a frame writes bar heights without creating any new strings. */
const SCALE_STYLE: string[] = Array.from({ length: STEPS + 1 }, (_, i) => `scaleY(${(i / STEPS).toFixed(2)})`);
const REST = Math.round(0.12 * STEPS);
const FRAME_MS = 33; // about 30 frames a second is plenty for a bar display

/**
 * Polls a live AnalyserNode and writes bar heights straight to cached DOM nodes' style.transform: no
 * per-frame React state, and no per-frame allocation (one buffer, reused; style strings from a table).
 * Reads time-domain samples, not a spectrum: a single sine would light one frequency bin, which would
 * overstate how many frequencies are present, whereas this shows the actual oscillation in the buffer.
 *
 * The loop runs only while `active`, the tab is visible and the bars are on screen.
 */
export function useAnalyserBars(
  getAnalyser: () => AnalyserNode | null,
  barCount: number,
  active: boolean,
) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!active || !el) return;
    const bars = Array.from(el.children) as HTMLElement[];
    if (bars.length === 0) return;

    let analyser: AnalyserNode | null = null;
    let buf: Uint8Array<ArrayBuffer> | null = null;
    let chunk = 1;
    const levels = new Int16Array(barCount).fill(-1);
    let raf = 0;
    let last = 0;
    let onScreen = true;

    const tick = (t: number) => {
      raf = requestAnimationFrame(tick);
      if (t - last < FRAME_MS) return;
      last = t;
      // The context may only come into being just after the first render; keep asking until it does.
      analyser ??= getAnalyser();
      if (!analyser) return;
      if (!buf) { buf = new Uint8Array(new ArrayBuffer(analyser.fftSize)); chunk = Math.max(1, Math.floor(buf.length / barCount)); }
      analyser.getByteTimeDomainData(buf);
      for (let i = 0; i < barCount; i++) {
        let peak = 0;
        const start = i * chunk;
        const end = Math.min(buf.length, start + chunk);
        for (let j = start; j < end; j++) {
          const d = buf[j] > 128 ? buf[j] - 128 : 128 - buf[j];
          if (d > peak) peak = d;
        }
        const q = Math.round((0.12 + Math.min(1, peak / 90) * 0.88) * STEPS); // never fully flat
        if (q !== levels[i]) { levels[i] = q; bars[i].style.transform = SCALE_STYLE[q]; }
      }
    };

    const sync = () => {
      const run = onScreen && document.visibilityState === 'visible';
      if (run && !raf) raf = requestAnimationFrame(tick);
      else if (!run && raf) { cancelAnimationFrame(raf); raf = 0; }
    };
    const io = typeof IntersectionObserver !== 'undefined'
      ? new IntersectionObserver((entries) => { onScreen = entries[entries.length - 1].isIntersecting; sync(); })
      : null;
    io?.observe(el);
    document.addEventListener('visibilitychange', sync);
    sync();

    return () => {
      if (raf) cancelAnimationFrame(raf);
      io?.disconnect();
      document.removeEventListener('visibilitychange', sync);
      bars.forEach((b) => { b.style.transform = SCALE_STYLE[REST]; });
    };
  }, [active, getAnalyser, barCount]);

  return containerRef;
}
