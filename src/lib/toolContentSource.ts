import { createContext, useContext } from 'react';
import type { ToolContent } from '@/types/tool.types';

/**
 * Where a tool page gets its written copy from. The static build hands over every page's copy at
 * once (src/entry-server.tsx). The browser fetches one tool's file at a time and waits for it
 * (src/content/toolContent/loader.ts), so a tool page never downloads another tool's copy.
 * With neither in place a tool page shows its short description instead.
 */
export type ToolContentSource = (slug: string) => ToolContent | undefined;

export const ToolContentContext = createContext<ToolContentSource>(() => undefined);

/** The written copy of a tool page. In the browser this waits (suspends) until the copy has arrived. */
export const useToolContent = (slug: string): ToolContent | undefined => useContext(ToolContentContext)(slug);
