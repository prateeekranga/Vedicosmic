import { describe, it, expect, vi } from 'vitest';
import { validPlace } from '@/hooks/usePreferredPlace';
import { DEFAULT_PLACE, placeFromResult } from '@/lib/places';
import type { PlaceResult } from '@/engine/places';
import { isUsableDob } from '@/lib/resultLink';
import { todayKey } from '@/lib/format';
import { importWithRetry, isChunkError, lazyRetry } from '@/lib/lazyRetry';
import { DEVICE_STORE_KEY, NOT_VISITOR_DATA, OTHER_SAVED, clearOtherSaved, otherSaved } from '@/lib/deviceKeys';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

const good = { label: 'Delhi, Delhi, India', lat: 28.6, lon: 77.2, zone: 'Asia/Kolkata', offsetMinutes: null };

describe('validPlace', () => {
  it('accepts a sane place', () => expect(validPlace(good)).toEqual(good));
  // The shape must be the one a chosen place is saved with, or the city is forgotten on the next visit.
  it('accepts exactly what choosing a place saves', () => {
    const saved = JSON.parse(JSON.stringify({ ...placeFromResult({ name: 'Rohtak', state: 'Haryana', country: 'India', lat: 28.8955, lon: 76.6066, zone: 'Asia/Kolkata' } as PlaceResult), offsetMinutes: null }));
    expect(validPlace(saved)).toEqual({ label: 'Rohtak, Haryana, India', lat: 28.8955, lon: 76.6066, zone: 'Asia/Kolkata', offsetMinutes: null });
    expect(validPlace({ ...DEFAULT_PLACE })).toEqual({ ...DEFAULT_PLACE, offsetMinutes: null });
  });
  it('passes on only the checked fields', () => {
    expect(validPlace({ ...good, offsetMinutes: 330, extra: '<b>x</b>' })).toEqual(good);
  });
  it.each([
    ['null', null], ['string', 'x'], ['no label', { ...good, label: 5 }], ['empty label', { ...good, label: '  ' }],
    ['a name but no label', { name: 'Delhi', lat: 28.6, lon: 77.2, zone: 'Asia/Kolkata' }],
    ['NaN lat', { ...good, lat: NaN }], ['lat 91', { ...good, lat: 91 }], ['lon -181', { ...good, lon: -181 }],
    ['string lat', { ...good, lat: '28' }], ['bad zone', { ...good, zone: 'Mars/Base' }], ['zone number', { ...good, zone: 3 }],
    ['Infinity lon', { ...good, lon: Infinity }],
  ])('rejects %s', (_n, v) => expect(validPlace(v)).toBeNull());
});

describe('isUsableDob', () => {
  const now = new Date(2026, 11, 7, 10);
  it('accepts a past date and today', () => {
    expect(isUsableDob('1990-08-15', now)).toBe(true);
    expect(isUsableDob('2026-12-07', now)).toBe(true);
  });
  it('rejects future, pre-1900 and impossible dates', () => {
    expect(isUsableDob('2026-12-08', now)).toBe(false);
    expect(isUsableDob('2999-01-01', now)).toBe(false);
    expect(isUsableDob('1899-12-31', now)).toBe(false);
    expect(isUsableDob('2001-02-30', now)).toBe(false);
    expect(isUsableDob('nope', now)).toBe(false);
  });
});

describe('todayKey', () => {
  it('uses the local calendar day, not UTC', () => {
    expect(todayKey(new Date(2026, 0, 5, 0, 10))).toBe('2026-01-05');
    expect(todayKey(new Date(2026, 0, 5, 23, 50))).toBe('2026-01-05');
  });
});

describe('lazyRetry', () => {
  const chunkErr = new TypeError('Failed to fetch dynamically imported module: /assets/About-x.js');
  it('retries once and returns the module', async () => {
    const load = vi.fn().mockRejectedValueOnce(chunkErr).mockResolvedValueOnce({ default: 1 });
    await expect(importWithRetry(load, () => false, 0)).resolves.toEqual({ default: 1 });
    expect(load).toHaveBeenCalledTimes(2);
  });
  it('reloads after a second chunk failure', async () => {
    const load = vi.fn().mockRejectedValue(chunkErr);
    const reload = vi.fn().mockReturnValue(true);
    void importWithRetry(load, reload, 0);
    await new Promise((r) => setTimeout(r, 20));
    expect(load).toHaveBeenCalledTimes(2);
    expect(reload).toHaveBeenCalledTimes(1);
  });
  it('rethrows when the reload guard blocks or the error is not a chunk error', async () => {
    await expect(importWithRetry(() => Promise.reject(chunkErr), () => false, 0)).rejects.toBe(chunkErr);
    const other = new Error('boom');
    const reload = vi.fn();
    await expect(importWithRetry(() => Promise.reject(other), reload, 0)).rejects.toBe(other);
    expect(reload).not.toHaveBeenCalled();
  });
  it('recognises chunk errors', () => {
    expect(isChunkError(new Error('Importing a module script failed.'))).toBe(true);
    expect(isChunkError(new Error('x is undefined'))).toBe(false);
  });
});

describe('what the site keeps in the browser', () => {
  const sourceFiles = (dir: string): string[] => readdirSync(dir).flatMap((name) => {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) return sourceFiles(full);
    return /\.tsx?$/.test(name) ? [full] : [];
  });

  it('is all removed by "Delete everything": no saved item is missing from the list', () => {
    const known = new Set([DEVICE_STORE_KEY, ...OTHER_SAVED.map((o) => o.key), ...NOT_VISITOR_DATA]);
    const unknown: string[] = [];
    for (const file of sourceFiles('src')) {
      if (file.split('\\').join('/').endsWith('src/lib/deviceKeys.ts')) continue;
      for (const m of readFileSync(file, 'utf8').matchAll(/['"`](vc[.:][A-Za-z0-9_.:-]+)['"`]/g)) {
        if (!known.has(m[1])) unknown.push(`${file}: ${m[1]}`);
      }
    }
    expect(unknown).toEqual([]);
    expect(new Set(OTHER_SAVED.map((o) => o.key)).size).toBe(OTHER_SAVED.length);
  });

  it('reports and clears the other saved items', () => {
    const store = new Map<string, string>();
    vi.stubGlobal('localStorage', {
      getItem: (k: string) => (store.has(k) ? store.get(k)! : null),
      setItem: (k: string, v: string) => { store.set(k, v); },
      removeItem: (k: string) => { store.delete(k); },
    });
    try {
      expect(otherSaved()).toEqual([]);
      store.set('vc.japa.v1', '{}');
      store.set('vc:place:v1', '{}');
      store.set('vc.seo', '{}');
      expect(otherSaved()).toEqual(['japa counts', 'the city you chose']);
      clearOtherSaved();
      expect(otherSaved()).toEqual([]);
      // An admin's edits are not a visitor's data and stay.
      expect(store.has('vc.seo')).toBe(true);
    } finally {
      vi.unstubAllGlobals();
    }
  });
});

describe('lazyRetry', () => {
  it('fetches a page once however often it is asked for', async () => {
    let calls = 0;
    const Page = lazyRetry(async () => { calls += 1; return { default: () => null }; });
    await Promise.all([Page.preload(), Page.preload()]);
    await Page.preload();
    expect(calls).toBe(1);
  });

  it('asks again after a failure, so one bad moment does not leave a page unloadable', async () => {
    let calls = 0;
    let failing = true;
    const Page = lazyRetry(async () => {
      calls += 1;
      if (failing) throw new Error('network down');
      return { default: () => null };
    });
    // One quiet retry inside the same attempt, then the failure is reported.
    await expect(Page.preload()).rejects.toThrow('network down');
    expect(calls).toBe(2);
    failing = false;
    await Page.preload();
    expect(calls).toBe(3);
  });
});
