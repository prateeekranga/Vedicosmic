import { describe, expect, it } from 'vitest';
import { ALL_TOOL_CONTENT } from '@/content/toolContent';

/** The two optional fields every tool copy file may carry (ToolContent.table and ToolContent.sources). */
describe('tool copy: tables and sources', () => {
  it('a table has at most 12 rows and every row is as long as its head', () => {
    for (const c of ALL_TOOL_CONTENT) {
      if (!c.table) continue;
      expect(c.table.caption.trim(), `${c.slug} table caption`).not.toBe('');
      expect(c.table.head.length, `${c.slug} table head`).toBeGreaterThanOrEqual(2);
      expect(c.table.rows.length, `${c.slug} table rows`).toBeGreaterThan(0);
      expect(c.table.rows.length, `${c.slug} table rows`).toBeLessThanOrEqual(12);
      c.table.rows.forEach((row, i) => {
        expect(row.length, `${c.slug} table row ${i + 1}`).toBe(c.table!.head.length);
        for (const cell of row) expect(cell.trim(), `${c.slug} table row ${i + 1} has an empty cell`).not.toBe('');
      });
    }
  });
  it('every source has a title, and an address starts with https://', () => {
    for (const c of ALL_TOOL_CONTENT) {
      for (const s of c.sources ?? []) {
        expect(s.title.trim(), `${c.slug} source title`).not.toBe('');
        if (s.url !== undefined) expect(s.url, `${c.slug}: ${s.title}`).toMatch(/^https:\/\//);
      }
    }
  });
});
