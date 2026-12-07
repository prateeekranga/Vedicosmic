/**
 * How a reference page gets its data. The static build looks the page up from the builders and
 * writes it into the page's HTML and into a small JSON file beside it. The browser reads the copy
 * in the HTML on arrival and fetches the JSON file when a visitor moves to another reference page
 * inside the app, so the builders, the numerology tables and the astronomy engine never download.
 */
import { createContext, useContext, useEffect, useState } from 'react';
import type { PlainRefPage } from '@/types/reference.types';
import { useHydrated } from '@/lib/hydration';

/** Set by the static build only: returns the page at a path. */
export const RefDataContext = createContext<((path: string) => PlainRefPage | undefined) | null>(null);

/** The element that carries the page's data inside its HTML. */
export const REF_DATA_ID = 'vc-ref-data';
/** Where the static build saves a page's data for in-app navigation. */
export const refDataUrl = (path: string): string => `/ref-data${path}.json`;

export type RefState =
  | { status: 'ready'; page: PlainRefPage }
  | { status: 'loading' }
  | { status: 'missing' }
  | { status: 'error' };

const cache = new Map<string, PlainRefPage>();
/** Addresses that arrived from the server with no data: the server answered them with the 404 page. */
const missingOnArrival = new Set<string>();

function fromDocument(path: string): PlainRefPage | undefined {
  if (typeof document === 'undefined') return undefined;
  const el = document.getElementById(REF_DATA_ID);
  if (!el || el.getAttribute('data-path') !== path) return undefined;
  try {
    const page = JSON.parse(el.getAttribute('data-page') ?? '') as PlainRefPage;
    cache.set(path, page);
    return page;
  } catch {
    return undefined;
  }
}

async function load(path: string): Promise<RefState> {
  try {
    if (import.meta.env.DEV) {
      // The dev server has no built files: build the page here. This branch is not in the production bundle.
      const { getRefPage } = await import('@/content/reference');
      const page = getRefPage(path);
      if (!page) return { status: 'missing' };
      cache.set(path, page);
      return { status: 'ready', page };
    }
    const res = await fetch(refDataUrl(path), { headers: { accept: 'application/json' } });
    if (res.status === 404 || res.status === 410) return { status: 'missing' };
    if (!res.ok) return { status: 'error' };
    // A host that answers an unknown address with its 404 page would send HTML here.
    if (!(res.headers.get('content-type') ?? '').includes('json')) return { status: 'missing' };
    const page = (await res.json()) as PlainRefPage;
    if (page.path !== path) return { status: 'missing' };
    cache.set(path, page);
    return { status: 'ready', page };
  } catch {
    return { status: 'error' };
  }
}

/** The reference page at a path, and whether it is ready, still loading, or does not exist. */
export function useRefPage(path: string): RefState {
  const lookup = useContext(RefDataContext);
  const hydrated = useHydrated();
  const known = lookup ? lookup(path) : cache.get(path) ?? fromDocument(path);
  const [fetched, setFetched] = useState<{ path: string; state: RefState } | null>(null);
  const waitForFetch = !known && !lookup && hydrated && !missingOnArrival.has(path);

  useEffect(() => {
    if (!waitForFetch) return;
    let live = true;
    void load(path).then((state) => { if (live) setFetched({ path, state }); });
    return () => { live = false; };
  }, [path, waitForFetch]);

  if (known) return { status: 'ready', page: known };
  if (lookup) return { status: 'missing' };
  if (!hydrated) {
    // The first paint of a page that came from the server without data: it sent the 404 page.
    missingOnArrival.add(path);
    return { status: 'missing' };
  }
  if (missingOnArrival.has(path)) return { status: 'missing' };
  return fetched && fetched.path === path ? fetched.state : { status: 'loading' };
}
