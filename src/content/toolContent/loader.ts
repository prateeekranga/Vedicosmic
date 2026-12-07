/**
 * The browser's way to a tool page's copy: one file per tool, fetched on its own. Only src/main.tsx
 * imports this. The static build and the tests use ./index.ts, which holds every page's copy.
 *
 * A tool's copy must live in a file named after its slug (tests/toolContent.test.ts checks it).
 */
import type { ToolContent } from '@/types/tool.types';

const FILES = import.meta.glob<{ default: ToolContent }>(['./*.ts', '!./index.ts', '!./loader.ts']);
const fileOf = (slug: string) => FILES[`./${slug}.ts`];

/** The slug of every tool that has a copy file. */
export const TOOL_CONTENT_SLUGS: readonly string[] = Object.keys(FILES).map((f) => f.slice(2, -3));

/** `null` marks a tool with no copy, or one whose copy did not arrive. */
const loaded = new Map<string, ToolContent | null>();
const pending = new Map<string, Promise<void>>();

/** Starts fetching a tool's copy. Safe to call more than once; never rejects. */
export function preloadToolContent(slug: string): Promise<void> {
  const known = pending.get(slug);
  if (known) return known;
  const load = fileOf(slug);
  const p = load
    ? load().then(
      (m) => { loaded.set(slug, m.default); },
      // The file did not arrive (offline, or a deploy replaced it): the tool still works without its copy.
      () => { loaded.set(slug, null); },
    )
    : Promise.resolve().then(() => { loaded.set(slug, null); });
  pending.set(slug, p);
  return p;
}

/** A tool's copy, for React: waits (suspends) until the file has arrived. */
export function readToolContent(slug: string): ToolContent | undefined {
  if (loaded.has(slug)) return loaded.get(slug) ?? undefined;
  if (!fileOf(slug)) return undefined;
  throw preloadToolContent(slug);
}
