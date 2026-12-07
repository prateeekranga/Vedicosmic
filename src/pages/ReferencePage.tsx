import { useMemo } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { Accordion } from '@/components/ui/Accordion';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { Button } from '@/components/ui/Button';
import { OnThisPage, type OnThisPageItem } from '@/components/ui/OnThisPage';
import { useSEO } from '@/hooks/useSEO';
import { breadcrumbList, faqPageSchema, webPageSchema } from '@/lib/schema';
import { formatLongDate } from '@/lib/format';
import { cn } from '@/lib/cn';
import { SITE_URL } from '@/config/site';
import { REF_DATA_ID, useRefPage } from '@/lib/refData';
import type { PlainBlock, PlainMatrix, PlainRefPage, RefLink } from '@/types/reference.types';
import NotFound from '@/pages/NotFound';

/** The same rhythm as the tool pages: a reading column between a page menu and related links. */
const SECTION = 'mt-16 scroll-mt-24 first:mt-0';
const SIDE_SECTION = 'mt-16 scroll-mt-24 first:mt-0 xl:mt-10 xl:first:mt-0';
const H2 = 'font-heading text-h3 text-white';
const SIDE_H2 = `${H2} xl:font-body xl:text-xs xl:font-semibold xl:uppercase xl:tracking-[0.2em] xl:text-gold-soft/80`;
const PROSE = 'text-body leading-relaxed text-white/70';
const TEXT_LINK = 'text-brand-cyan-soft underline underline-offset-2 hover:text-white';

const NINE = [1, 2, 3, 4, 5, 6, 7, 8, 9];
/** The Lo Shu square as it is drawn everywhere (tests/reference.test.ts holds it to the engine's layout). */
export const SQUARE_LAYOUT: readonly number[] = [4, 9, 2, 3, 5, 7, 8, 1, 6];

/** A wide table keeps its columns readable and scrolls sideways inside its own box on a phone. */
const TABLE_MIN: Record<number, string> = { 4: 'min-w-[30rem]', 5: 'min-w-[36rem]', 6: 'min-w-[42rem]', 7: 'min-w-[48rem]' };
const tableMin = (columns: number): string => (columns <= 3 ? '' : TABLE_MIN[Math.min(columns, 7)]);

/**
 * The summary tiles under the heading, laid out so no row is left with one tile on its own.
 * A phone shows two a row, and an odd last tile takes the whole row. A wider screen shows four as
 * one row, five as three over two, six as three over three and seven as four over three.
 */
const GLANCE_GRID: Record<number, string> = { 4: 'md:grid-cols-4', 5: 'md:grid-cols-6', 7: 'md:grid-cols-12', 8: 'md:grid-cols-4' };
export const glanceGrid = (count: number): string => GLANCE_GRID[count] ?? 'md:grid-cols-3';
export function glanceTile(count: number, index: number): string {
  const phone = count % 2 === 1 && index === count - 1 ? 'col-span-2' : '';
  if (count === 5) return `${phone} ${index < 3 ? 'md:col-span-2' : 'md:col-span-3'}`.trim();
  if (count === 7) return `${phone} ${index < 4 ? 'md:col-span-3' : 'md:col-span-4'}`.trim();
  return phone ? `${phone} md:col-span-1` : '';
}

/** Every structured-data object for a reference page, in one place so the page and its tests agree. */
export function referenceJsonLd(page: PlainRefPage): object[] {
  const url = SITE_URL + page.path;
  const isHub = page.crumbs.length <= 2;
  return [
    {
      ...webPageSchema({
        path: page.path, name: page.title, description: page.description, type: isHub ? 'CollectionPage' : 'WebPage',
        dateModified: page.lastReviewed, about: page.about, hasBreadcrumb: true,
      }),
      primaryImageOfPage: { '@type': 'ImageObject', url: SITE_URL + page.image, width: 1200, height: 630 },
    },
    breadcrumbList(page.crumbs, `${url}#breadcrumb`),
    ...(page.faqs.length ? [faqPageSchema(page.faqs, `${url}#faq`)] : []),
  ];
}

export default function ReferencePage() {
  const { pathname } = useLocation();
  const path = pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname;
  const state = useRefPage(path);
  // An address with no page behind it is a missing page: show the 404 page and keep the address.
  if (state.status === 'missing') return <NotFound />;
  if (state.status !== 'ready') return <Waiting failed={state.status === 'error'} path={path} />;
  return <ReferenceBody key={path} page={state.page} />;
}

function Waiting({ failed, path }: { failed: boolean; path: string }) {
  return (
    <div className="container-vc pb-12 pt-20">
      <div className="grid min-h-[50vh] place-items-center text-center text-sm text-white/60" role="status">
        {failed
          ? <p>This page did not load. <a href={path} className={TEXT_LINK}>Load it again</a>.</p>
          : <p>Loading…</p>}
      </div>
    </div>
  );
}

function LinkGrid({ items }: { items: RefLink[] }) {
  return (
    <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {items.map((l) => (
        <li key={`${l.to}|${l.label}`}>
          <Link to={l.to} className="group flex h-full flex-col rounded-xl border border-white/10 bg-white/[0.02] px-4 py-3 transition-colors hover:border-white/25">
            <span className="text-sm font-medium text-white/90 group-hover:text-gold-pale">{l.label}</span>
            {l.note && <span className="mt-0.5 text-xs leading-snug text-white/60">{l.note}</span>}
          </Link>
        </li>
      ))}
    </ul>
  );
}

function Matrix({ block }: { block: PlainMatrix }) {
  const [currentRow, currentCol] = block.current ?? [0, 0];
  return (
    <div className="overflow-x-auto rounded-xl border border-white/10" tabIndex={0} role="region" aria-label={block.caption}>
      <table className="w-full min-w-[34rem] border-collapse text-center text-sm">
        <caption className="border-b border-white/10 px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-white/55">{block.caption}</caption>
        <thead>
          <tr>
            <th scope="col" className="border-b border-white/10 px-3 py-2 text-left text-[0.6875rem] font-semibold uppercase leading-tight tracking-wide text-white/55">
              <span className="block">{block.rowLabel} down</span>
              <span className="block">{block.colLabel} across</span>
            </th>
            {NINE.map((c) => (
              <th key={c} scope="col" className={cn('border-b border-white/10 px-1 py-2 font-semibold', c === currentCol ? 'text-gold-pale' : 'text-white/70')}>{c}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {NINE.map((r) => (
            <tr key={r}>
              <th scope="row" className={cn('px-3 py-1 text-left font-semibold', r === currentRow ? 'text-gold-pale' : 'text-white/70')}>{r}</th>
              {NINE.map((c) => {
                const here = r === currentRow && c === currentCol;
                return (
                  <td key={c} className="p-1">
                    <Link to={block.hrefs[r - 1][c - 1]} aria-current={here ? 'page' : undefined}
                      className={cn('block rounded-md border px-1 py-2 transition-colors',
                        here ? 'border-gold-bright bg-gold-bright/15 text-gold-pale'
                          : r === currentRow || c === currentCol ? 'border-white/15 bg-white/[0.05] text-white/85 hover:border-white/40'
                            : 'border-transparent text-white/70 hover:border-white/25 hover:text-white')}>
                      {/* Read out in full; the cell shows only its short form. */}
                      <span className="sr-only">{block.rowLabel} {r}, {block.colLabel} {c}: </span>
                      {block.cells[r - 1][c - 1]}
                    </Link>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Block({ block }: { block: PlainBlock }) {
  switch (block.kind) {
    case 'p':
      return <p className={PROSE}>{block.text}</p>;
    case 'note':
      return <p className="rounded-xl border border-white/10 bg-white/[0.03] p-4 text-sm leading-relaxed text-white/70">{block.text}</p>;
    case 'list': {
      const List = block.ordered ? 'ol' : 'ul';
      return (
        <List className={cn('space-y-2 pl-5 text-[0.9375rem] leading-relaxed text-white/70', block.ordered ? 'list-decimal' : 'list-disc')}>
          {block.items.map((item) => <li key={item}>{item}</li>)}
        </List>
      );
    }
    case 'facts':
      return (
        <dl className="divide-y divide-white/8 rounded-xl border border-white/10 bg-white/[0.02]">
          {block.rows.map((row) => (
            <div key={row.label} className="grid gap-1 px-4 py-3 sm:grid-cols-[11rem_minmax(0,1fr)] sm:gap-6 sm:px-5">
              <dt className="text-sm font-medium text-gold-pale">{row.label}</dt>
              <dd className="text-[0.9375rem] leading-relaxed text-white/75">{row.value}</dd>
            </div>
          ))}
        </dl>
      );
    case 'table': {
      const wide = block.head.length > 3;
      return (
        <div className="overflow-x-auto rounded-xl border border-white/10" {...(wide ? { tabIndex: 0, role: 'region', 'aria-label': block.caption } : {})}>
          <table className={cn('w-full border-collapse text-left text-sm', tableMin(block.head.length))}>
            <caption className="border-b border-white/10 px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-white/55">{block.caption}</caption>
            <thead>
              <tr>
                {block.head.map((h) => (
                  <th key={h} scope="col" className="border-b border-white/10 px-4 py-2.5 text-xs font-semibold text-gold-pale">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-white/8">
              {block.rows.map((row, r) => {
                const to = block.links?.[r];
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
      );
    }
    case 'links':
      return <LinkGrid items={block.items} />;
    case 'square': {
      const soft = block.soft ?? [];
      return (
        <figure className="mx-auto w-full max-w-[16rem]">
          <div role="img" aria-label={block.caption} className="grid grid-cols-3 gap-2">
            {SQUARE_LAYOUT.map((n) => (
              <span key={n} className={cn('grid aspect-square place-items-center rounded-xl border font-display text-2xl',
                block.mark.includes(n) ? 'border-gold-bright bg-gold-bright/15 text-gold-pale'
                  : soft.includes(n) ? 'border-white/30 bg-white/[0.07] text-white/85'
                    : 'border-white/10 text-white/60')}>{n}</span>
            ))}
          </div>
          <figcaption className="mt-3 text-center text-sm leading-relaxed text-white/60">{block.caption}</figcaption>
        </figure>
      );
    }
    case 'matrix':
      return <Matrix block={block} />;
  }
}

function ReferenceBody({ page }: { page: PlainRefPage }) {
  useSEO({
    key: `ref:${page.path}`,
    path: page.path,
    title: page.title,
    description: page.description,
    image: page.image,
    type: 'article',
    jsonLd: referenceJsonLd(page),
  });

  // The page's own data travels in its HTML, so the browser shows it without loading how it was built.
  const data = useMemo(() => JSON.stringify(page), [page]);
  const menu: OnThisPageItem[] = [
    ...page.sections.map((s) => ({ id: s.id, label: s.menu ?? s.heading })),
    ...(page.faqs.length ? [{ id: 'faq', label: 'Questions' }] : []),
  ];

  return (
    <div className="container-vc pb-12 pt-20">
      <Breadcrumbs items={page.crumbs} className="mb-6" />

      <header className="mb-10 max-w-4xl">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-soft/80">{page.eyebrow}</p>
        <div className="mt-3 flex items-center gap-4">
          {page.badge && (
            <span aria-hidden="true" className="grid h-14 min-w-[3.5rem] flex-none place-items-center rounded-2xl px-3 font-display text-2xl"
              style={{ backgroundColor: page.badge.fill, color: page.badge.ink }}>{page.badge.text}</span>
          )}
          <h1 className="font-display text-h1 text-white">{page.h1}</h1>
        </div>
        <p className={`mt-4 max-w-3xl ${PROSE}`}>{page.lede}</p>
        <p className="mt-3 text-xs uppercase tracking-wide text-white/55">Reviewed {formatLongDate(page.lastReviewed)}</p>
      </header>

      {page.glance && page.glance.length > 0 && (
        <dl className={`grid grid-cols-2 gap-3 ${glanceGrid(page.glance.length)}`}>
          {page.glance.map((g, i) => (
            <div key={g.label} className={`rounded-xl border border-white/10 bg-white/[0.02] p-4 ${glanceTile(page.glance!.length, i)}`}>
              <dt className="text-xs uppercase tracking-wide text-white/55">{g.label}</dt>
              <dd className="mt-1 text-sm leading-snug text-white/90">{g.value}</dd>
            </div>
          ))}
        </dl>
      )}

      {page.cta && (
        <aside className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-gold-soft/25 bg-gold-bright/[0.04] p-5">
          <p className="min-w-0 flex-1 basis-64 text-sm leading-relaxed text-white/75">{page.cta.text}</p>
          <Button to={page.cta.to}>{page.cta.label} <ArrowRight aria-hidden="true" className="h-4 w-4" /></Button>
        </aside>
      )}

      {/* On narrow screens the page menu is a row of jumps; on wide ones it is the left column. */}
      <nav aria-label="On this page" className="mt-8 xl:hidden">
        <ul className="flex flex-wrap gap-2">
          {menu.map((m) => (
            <li key={m.id}>
              <a href={`#${m.id}`} className="block rounded-full border border-white/15 px-3 py-1.5 text-xs text-white/75 hover:border-white/40 hover:text-white">{m.label}</a>
            </li>
          ))}
        </ul>
      </nav>

      <div className="mt-12 xl:mt-16 xl:grid xl:grid-cols-[12rem_minmax(0,1fr)_18rem] xl:items-start xl:gap-10 2xl:grid-cols-[14rem_minmax(0,1fr)_21rem] 2xl:gap-14">
        <div className="hidden xl:block xl:self-stretch">
          <OnThisPage items={menu} className="side-sticky" />
        </div>

        <div className="mx-auto min-w-0 max-w-3xl xl:mx-0 xl:max-w-none">
          {page.sections.map((s) => (
            <section key={s.id} id={s.id} className={SECTION}>
              <h2 className={H2}>{s.heading}</h2>
              <div className="mt-4 space-y-4">
                {s.blocks.map((b, i) => <Block key={i} block={b} />)}
              </div>
            </section>
          ))}

          {page.faqs.length > 0 && (
            <section id="faq" className={SECTION}>
              <h2 className={H2}>{page.faqHeading}</h2>
              <div className="mt-6">
                <Accordion items={page.faqs} defaultOpen={page.faqs[0]?.id} />
              </div>
            </section>
          )}

          <section id="source" className={SECTION}>
            <h2 className={H2}>About this page</h2>
            <p className="mt-4 text-sm leading-relaxed text-white/65">{page.source}</p>
            <p className="mt-3 text-sm text-white/60">
              <Link to="/how-we-calculate" className={TEXT_LINK}>How we calculate</Link>
            </p>
          </section>
        </div>

        <div className="mx-auto mt-16 max-w-3xl xl:mx-0 xl:mt-0 xl:max-w-none xl:self-stretch">
          <div className="side-sticky">
            <section id="related" className={SIDE_SECTION}>
              <h2 className={SIDE_H2}>Related</h2>
              <ul className="mt-5 grid gap-3 sm:grid-cols-2 xl:mt-3 xl:grid-cols-1 xl:gap-2">
                {page.related.map((l) => (
                  <li key={`${l.to}|${l.label}`}>
                    <Link to={l.to} className="group flex h-full items-start gap-3 rounded-xl border border-white/10 bg-white/[0.02] p-4 transition-colors hover:border-white/25 xl:p-3">
                      <ArrowRight aria-hidden="true" className="mt-1 h-4 w-4 shrink-0 text-gold-soft xl:mt-0.5" />
                      <span className="min-w-0">
                        <span className="block text-sm leading-snug text-white/85 group-hover:text-white">{l.label}</span>
                        {l.note && <span className="mt-0.5 block text-xs leading-snug text-white/60">{l.note}</span>}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          </div>
        </div>
      </div>

      <div id={REF_DATA_ID} hidden data-path={page.path} data-page={data} suppressHydrationWarning />
    </div>
  );
}
