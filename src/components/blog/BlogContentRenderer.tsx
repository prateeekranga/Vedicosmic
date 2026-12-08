import { Fragment } from 'react';
import { Link } from 'react-router-dom';
import { Info, Lightbulb, TriangleAlert, ArrowRight } from 'lucide-react';
import { getTool } from '@/content/routes';
import { getBlogPostMeta } from '@/data/blog/meta';
import { headingSlugs } from '@/lib/blogUtils';
import { LoshuGridEmblem } from '@/components/blog/emblems/LoshuGridEmblem';
import { NakshatraWheelEmblem } from '@/components/blog/emblems/NakshatraWheelEmblem';
import { ChakraColumnEmblem } from '@/components/blog/emblems/ChakraColumnEmblem';
import type { ComponentType, ReactNode } from 'react';
import type { BlogContentBlock } from '@/types/blog.types';

const DIAGRAM_COMPONENTS: Record<Extract<BlogContentBlock, { type: 'diagram' }>['id'], ComponentType<{ className?: string }>> = {
  'loshu-grid': LoshuGridEmblem,
  'nakshatra-wheel': NakshatraWheelEmblem,
  'chakra-column': ChakraColumnEmblem,
};

/** Splits on `**bold**` and wraps matches in <strong> — no markdown parser, no dangerouslySetInnerHTML. */
function renderInlineBold(text: string) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return <strong key={i} className="font-semibold text-white">{part.slice(2, -2)}</strong>;
    }
    return <Fragment key={i}>{part}</Fragment>;
  });
}

/** Minimum widths for tables of four columns or more, the same steps as the reference pages use. */
const TABLE_MIN: Record<number, string> = { 4: 'min-w-[30rem]', 5: 'min-w-[36rem]', 6: 'min-w-[42rem]', 7: 'min-w-[48rem]' };

const CALLOUT_STYLE: Record<'info' | 'tip' | 'warning', { box: string; Icon: typeof Info }> = {
  info: { box: 'border-brand-cyan/30 bg-brand-cyan/8 text-brand-cyan-soft', Icon: Info },
  tip: { box: 'border-gold-soft/30 bg-gold-bright/8 text-gold-pale', Icon: Lightbulb },
  warning: { box: 'border-warning/30 bg-warning/8 text-warning', Icon: TriangleAlert },
};

/** Shared wrapper for cta-tool/internal-link/internal-page — these block types render this same layout. */
function InlineCta({
  to, icon, eyebrow, title, subtitle, ctaLabel,
}: { to: string; icon?: ReactNode; eyebrow?: string; title: string; subtitle: string; ctaLabel: string }) {
  return (
    // A long link label wraps inside its own share of the row (or onto a line of its own on a
    // phone) instead of squeezing the title into a narrow strip.
    <Link to={to} className="group flex flex-wrap items-center gap-x-4 gap-y-3 rounded-2xl border border-white/10 bg-cosmic-light/40 p-6 transition-colors hover:border-gold-soft/30">
      {icon && (
        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-gold-bright/10 text-gold-soft">
          {icon}
        </span>
      )}
      <div className="min-w-[12rem] flex-1">
        {eyebrow && <p className="text-xs uppercase tracking-wide text-white/55">{eyebrow}</p>}
        <p className="font-medium text-white">{title}</p>
        <p className="truncate text-sm text-white/50">{subtitle}</p>
      </div>
      <span className="max-w-full text-sm leading-snug text-brand-cyan-soft sm:max-w-[40%] sm:text-right">
        {ctaLabel} <ArrowRight className="inline h-3.5 w-3.5 align-[-2px] transition-transform group-hover:translate-x-1" />
      </span>
    </Link>
  );
}

export function BlogContentRenderer({ blocks }: { blocks: BlogContentBlock[] }) {
  const ids = headingSlugs(blocks);
  return <div className="space-y-6">{blocks.map((b, i) => <Block key={i} block={b} headingId={ids[i]} />)}</div>;
}

function Block({ block, headingId }: { block: BlogContentBlock; headingId: string }) {
  switch (block.type) {
    case 'heading':
      return block.level === 2
        ? <h2 id={headingId} className="mt-10 scroll-mt-24 font-heading text-h3 text-white">{block.text}</h2>
        : <h3 id={headingId} className="mt-8 scroll-mt-24 font-heading text-h4 text-white">{block.text}</h3>;

    case 'paragraph':
      return <p className="text-body leading-relaxed text-white/70">{renderInlineBold(block.text)}</p>;

    case 'list': {
      const Tag = block.style === 'number' ? 'ol' : 'ul';
      return (
        <Tag className={`space-y-2 pl-5 text-body leading-relaxed text-white/70 ${block.style === 'number' ? 'list-decimal' : 'list-disc'}`}>
          {block.items.map((item, i) => <li key={i}>{renderInlineBold(item)}</li>)}
        </Tag>
      );
    }

    case 'image':
      return (
        <figure>
          <img src={block.src} alt={block.alt} width={1200} height={675} loading="lazy" decoding="async" className="h-auto w-full rounded-2xl border border-white/10" />
          {block.caption && <figcaption className="mt-2 text-center text-xs text-white/60">{block.caption}</figcaption>}
        </figure>
      );

    case 'quote':
      return (
        <blockquote className="border-l-4 border-gold-soft/40 pl-5 italic text-white/70">
          <p>{renderInlineBold(block.text)}</p>
          {block.attribution && <footer className="mt-2 text-sm not-italic text-white/60">— {block.attribution}</footer>}
        </blockquote>
      );

    case 'callout': {
      const { box, Icon } = CALLOUT_STYLE[block.tone];
      return (
        <div className={`flex gap-3 rounded-2xl border p-5 ${box}`}>
          <Icon className="mt-0.5 h-5 w-5 shrink-0" />
          <div>
            {block.title && <p className="mb-1 font-medium">{block.title}</p>}
            <p className="text-sm leading-relaxed text-white/70">{renderInlineBold(block.text)}</p>
          </div>
        </div>
      );
    }

    case 'cta-tool': {
      const tool = getTool(block.toolSlug);
      if (!tool) {
        if (import.meta.env.DEV) console.warn(`BlogContentRenderer: unknown toolSlug "${block.toolSlug}"`);
        return null;
      }
      return (
        <InlineCta to={`/tools/${tool.slug}`} icon={<tool.Icon className="h-5 w-5" />}
          title={tool.name} subtitle={tool.subtitle} ctaLabel={block.label ?? 'Try it free'} />
      );
    }

    case 'internal-link': {
      // The card shows the other post's title and summary: its list record, not the article.
      const linked = getBlogPostMeta(block.postSlug);
      if (!linked) {
        if (import.meta.env.DEV) console.warn(`BlogContentRenderer: unknown postSlug "${block.postSlug}"`);
        return null;
      }
      return (
        <InlineCta to={`/blog/${linked.slug}`} eyebrow="Related reading"
          title={linked.title} subtitle={linked.excerpt} ctaLabel={block.label ?? 'Read more'} />
      );
    }

    case 'internal-page':
      return (
        <InlineCta to={block.path} eyebrow="Reference page"
          title={block.label} subtitle={block.description} ctaLabel="Open the page" />
      );

    case 'diagram': {
      const Diagram = DIAGRAM_COMPONENTS[block.id];
      return (
        <figure className="rounded-2xl border border-white/10 bg-cosmic-light/40 p-6">
          <Diagram className="mx-auto h-56 w-56" />
          {block.caption && <figcaption className="mt-3 text-center text-xs text-white/60">{block.caption}</figcaption>}
        </figure>
      );
    }

    case 'table': {
      // The same table as the reference pages: a wide one keeps its columns readable and scrolls
      // sideways inside its own box on a phone, which keyboard users can reach and scroll.
      const wide = block.head.length > 3;
      return (
        <div className="overflow-x-auto rounded-xl border border-white/10" {...(wide ? { tabIndex: 0, role: 'region', 'aria-label': block.caption } : {})}>
          <table className={`w-full border-collapse text-left text-sm ${TABLE_MIN[Math.min(block.head.length, 7)] ?? ''}`}>
            <caption className="border-b border-white/10 px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-white/55">{block.caption}</caption>
            <thead>
              <tr>
                {block.head.map((h, c) => (
                  <th key={c} scope="col" className="border-b border-white/10 px-4 py-2.5 text-xs font-semibold text-gold-pale">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-white/8">
              {block.rows.map((row, r) => (
                <tr key={r}>
                  {row.map((cell, c) => (c === 0
                    ? <th key={c} scope="row" className="px-4 py-2.5 align-top font-medium text-white/90">{renderInlineBold(cell)}</th>
                    : <td key={c} className="px-4 py-2.5 align-top leading-relaxed text-white/70">{renderInlineBold(cell)}</td>))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    }

    case 'divider':
      return <hr className="my-8 border-white/10" />;

    default: {
      const _exhaustive: never = block;
      return _exhaustive;
    }
  }
}
