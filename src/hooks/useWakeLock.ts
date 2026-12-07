import { useEffect } from 'react';

/** Keeps the screen on while `active` is true (a timer or a guided practice). Does nothing where unsupported. */
export function useWakeLock(active: boolean): void {
  useEffect(() => {
    if (!active || typeof navigator === 'undefined' || !('wakeLock' in navigator)) return;
    let sentinel: WakeLockSentinel | null = null;
    let cancelled = false;

    const request = async () => {
      if (cancelled || document.visibilityState !== 'visible') return;
      try {
        const s = await navigator.wakeLock.request('screen');
        if (cancelled) { void s.release().catch(() => {}); return; }
        sentinel = s;
        s.addEventListener('release', () => { if (sentinel === s) sentinel = null; });
      } catch { /* refused (low battery, not allowed): the screen simply may dim */ }
    };
    // The browser drops the lock when the tab is hidden; ask again when it comes back.
    const onVisible = () => { if (document.visibilityState === 'visible' && !sentinel) void request(); };

    void request();
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      cancelled = true;
      document.removeEventListener('visibilitychange', onVisible);
      const s = sentinel; sentinel = null;
      if (s) void s.release().catch(() => {});
    };
  }, [active]);
}
