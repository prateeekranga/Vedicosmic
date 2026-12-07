import { createElement, lazy, useState, type ComponentProps, type ComponentType, type ReactElement } from 'react';

/** What the browsers say when a hashed chunk no longer exists (after a deploy) or the network failed. */
export const CHUNK_ERROR = /dynamically imported module|Importing a module script failed|ChunkLoadError|Failed to fetch/i;

const FLAG = 'vc:chunk-reload';
const GUARD_MS = 10_000;

export function isChunkError(err: unknown): boolean {
  const msg = err instanceof Error ? `${err.name} ${err.message}` : String(err);
  return CHUNK_ERROR.test(msg);
}

/**
 * Reloads the page once so it picks up the newly deployed files. A sessionStorage stamp stops a
 * second reload within ten seconds, so a genuinely broken chunk cannot cause a reload loop.
 * Returns true when it reloaded.
 */
export function reloadOnce(now: () => number = Date.now): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const last = Number(sessionStorage.getItem(FLAG) ?? 0);
    if (last && now() - last < GUARD_MS) return false;
    sessionStorage.setItem(FLAG, String(now()));
  } catch { /* storage blocked: reload anyway, once per call */ }
  window.location.reload();
  return true;
}

/** Runs an import; retries once on failure; on a chunk error reloads once and then waits for it. */
export async function importWithRetry<T>(
  load: () => Promise<T>,
  reload: () => boolean = reloadOnce,
  pause = 400,
): Promise<T> {
  try {
    return await load();
  } catch {
    await new Promise((r) => setTimeout(r, pause));
    try {
      return await load();
    } catch (err) {
      if (isChunkError(err) && reload()) return new Promise<T>(() => { /* page is reloading */ });
      throw err;
    }
  }
}

/** A page whose code can be fetched ahead of rendering it. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any -- same bound React.lazy itself uses
export interface PreloadablePage<T extends ComponentType<any>> {
  (props: ComponentProps<T>): ReactElement;
  /** Fetches the page's code. Safe to call more than once; rejects if it cannot be fetched. */
  preload: () => Promise<void>;
}

/**
 * `lazy()` for a page, tolerant of a deploy replacing the chunk while the tab is open.
 *
 * Once the page's code has arrived the page renders straight away, with no pause. That matters on
 * the first page of a visit: src/main.tsx fetches its code before React starts, so React takes the
 * pre-rendered HTML over in one go. A page that pauses while React is still taking the HTML over
 * is thrown away and drawn again as soon as anything above it changes (React error 421).
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any -- same bound React.lazy itself uses
export function lazyRetry<T extends ComponentType<any>>(load: () => Promise<{ default: T }>): PreloadablePage<T> {
  let loaded: T | undefined;
  let pending: Promise<{ default: T }> | undefined;
  const once = () => (pending ??= importWithRetry(load).then(
    (m) => { loaded = m.default; return m; },
    (err) => { pending = undefined; throw err; },
  ));
  const Lazy = lazy(once);
  function Page(props: ComponentProps<T>): ReactElement {
    // Chosen once for each time the page is shown, so the page is never swapped for itself mid-visit.
    // eslint-disable-next-line @typescript-eslint/no-explicit-any -- either form takes the page's own props
    const [Shown] = useState<ComponentType<any>>(() => loaded ?? Lazy);
    return createElement(Shown, props);
  }
  Page.preload = () => once().then(() => undefined);
  return Page;
}
