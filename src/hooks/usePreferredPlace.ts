import { useCallback, useEffect, useState } from 'react';
import { DEFAULT_PLACE, type ChosenPlace } from '@/lib/places';
import { isValidZone } from '@/engine/time';
import { trackEvent } from '@/lib/analytics';
import { DEVICE_CLEARED_EVENT } from '@/lib/deviceKeys';

const KEY = 'vc:place:v1';

/**
 * A stored place is trusted only when every field the tools rely on is sane; otherwise null.
 * The name of the place is its `label`, the field a chosen place is saved with. (This check once looked for
 * `name`, which a saved place never had, so the chosen city was forgotten on every visit.) What comes back is
 * built from the checked fields only, so nothing else that was in storage travels on into the tools.
 */
export function validPlace(p: unknown): ChosenPlace | null {
  if (!p || typeof p !== 'object') return null;
  const o = p as Record<string, unknown>;
  const label = typeof o.label === 'string' ? o.label.trim() : '';
  if (!label || label.length > 200) return null;
  if (typeof o.lat !== 'number' || !Number.isFinite(o.lat) || Math.abs(o.lat) > 90) return null;
  if (typeof o.lon !== 'number' || !Number.isFinite(o.lon) || Math.abs(o.lon) > 180) return null;
  if (typeof o.zone !== 'string' || !isValidZone(o.zone)) return null;
  return { label, lat: o.lat, lon: o.lon, zone: o.zone, offsetMinutes: null };
}

function read(): ChosenPlace {
  try {
    const raw = localStorage.getItem(KEY);
    return (raw && validPlace(JSON.parse(raw))) || DEFAULT_PLACE;
  } catch { return DEFAULT_PLACE; }
}

/**
 * The city used for daily timings (panchang, horas, vrats), shared by those tools and
 * remembered in this browser as a preference. Never used for birth places, which are not stored.
 */
export function usePreferredPlace() {
  const [place, setPlace] = useState<ChosenPlace>(read);
  // "Delete everything on this device" removes the saved city: show the default again at once.
  useEffect(() => {
    const reset = () => setPlace(DEFAULT_PLACE);
    window.addEventListener(DEVICE_CLEARED_EVENT, reset);
    return () => window.removeEventListener(DEVICE_CLEARED_EVENT, reset);
  }, []);
  const choose = useCallback((p: ChosenPlace) => {
    setPlace(p);
    try { localStorage.setItem(KEY, JSON.stringify({ ...p, offsetMinutes: null })); } catch { /* storage unavailable */ }
    trackEvent('city_set');
  }, []);
  return [place, choose] as const;
}
