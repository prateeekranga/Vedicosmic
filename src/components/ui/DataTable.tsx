import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { cn } from '@/lib/cn';

/**
 * A wide table keeps its columns readable and scrolls sideways inside its own box on a phone. From the
 * widest layout up (where side columns leave the text about 640px on a small laptop) it takes the room it
 * has, and scrolls only if its own words do not fit.
 */
const TABLE_MIN: Record<number, string> = {
  4: 'min-w-[30rem] xl:min-w-0', 5: 'min-w-[36rem] xl:min-w-0', 6: 'min-w-[42rem] xl:min-w-0', 7: 'min-w-[48rem] xl:min-w-0',
};
const tableMin = (columns: number): string => (columns <= 3 ? '' : TABLE_MIN[Math.min(columns, 7)]);

const TEXT_LINK = 'text-brand-cyan-soft underline underline-offset-2 hover:text-white';

/**
 * A small table of fixed facts, used by reference pages and tool pages: a caption, column headings
 * (`scope="col"`) and the first cell of each row as its heading (`scope="row"`), optionally a link.
 * A table of more than three columns can be focused and scrolled sideways with the keyboard.
 *
 * When columns are hidden to the right (a phone), the right edge fades and a small "Scroll" tab sits on
 * the top border, both gone once the last column is in view. They are drawn over the box, so nothing
 * on the page moves when they appear.
 */
export function DataTable({ caption, head, rows, links }: { caption: string; head: string[]; rows: string[][]; links?: (string | null)[] }) {
  const wide = head.length > 3;
  const box = useRef<HTMLDivElement>(null);
  const [more, setMore] = useState(false);

  // Measured again when the box or the table changes size (a turned phone, another page's table in the same place).
  useEffect(() => {
    const el = box.current;
    const check = () => setMore(!!el && wide && el.scrollWidth - el.clientWidth - el.scrollLeft > 8);
    check();
    if (!el || !wide) return;
    el.addEventListener('scroll', check, { passive: true });
    const watcher = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(check);
    watcher?.observe(el);
    if (el.firstElementChild) watcher?.observe(el.firstElementChild);
    return () => { el.removeEventListener('scroll', check); watcher?.disconnect(); };
  }, [wide]);

  return (
    <div className="relative">
      <div ref={box} className="overflow-x-auto rounded-xl border border-white/10" {...(wide ? { tabIndex: 0, role: 'region', 'aria-label': caption } : {})}>
        <table className={cn('w-full border-collapse text-left text-sm', tableMin(head.length))}>
          <caption className="border-b border-white/10 px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-white/55">
            {/* Kept at the left of the box, and no wider than a phone, so the caption is read whole while the columns scroll. */}
            <span className="sticky left-4 inline-block max-w-[calc(100vw-5rem)]">{caption}</span>
          </caption>
          <thead>
            <tr>
              {head.map((h, i) => (
                <th key={i} scope="col" className="border-b border-white/10 px-4 py-2.5 text-xs font-semibold text-gold-pale">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-white/8">
            {rows.map((row, r) => {
              const to = links?.[r];
              return (
                <tr key={r}>
                  {row.map((cell, c) => (c === 0
                    ? (
                      <th key={c} scope="row" className="px-4 py-2.5 align-top font-medium text-white/90">
                        {to ? <Link to={to} className={TEXT_LINK}>{cell}</Link> : cell}
                      </th>
                    )
                    : <td key={c} className="px-4 py-2.5 align-top leading-relaxed text-white/70">{cell}</td>))}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {more && (
        <>
          <div aria-hidden="true" className="pointer-events-none absolute inset-y-px right-px w-12 rounded-r-xl bg-gradient-to-l from-cosmic-dark via-cosmic-dark/70 to-transparent" />
          <span aria-hidden="true" data-testid="table-more"
            className="pointer-events-none absolute -top-3 right-3 inline-flex items-center gap-1 rounded-full border border-gold-soft/40 bg-cosmic-dark px-2 py-0.5 text-[11px] font-medium text-gold-pale">
            Scroll <ArrowRight className="h-3 w-3" />
          </span>
        </>
      )}
    </div>
  );
}
