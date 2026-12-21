import { Link } from 'react-router-dom';
import type { BlogSource } from '@/types/blog.types';

const LINK = 'text-brand-cyan-soft underline underline-offset-2 hover:text-white';

/**
 * What an article rests on, shown after its text: the section of /how-we-calculate behind its own
 * figures, and the works it draws on. The same works are the BlogPosting's `citation`.
 */
export function BlogSources({ sources, method, compact = false, className = '' }: { sources: BlogSource[]; method?: string; compact?: boolean; className?: string }) {
  if (!sources.length && !method) return null;
  return (
    <section aria-labelledby="sources" className={compact ? className : `rounded-2xl border border-white/10 bg-cosmic-light/40 p-6 ${className}`.trim()}>
      {/* Compact: set under another section's own heading, so no box and a smaller heading level. */}
      {compact
        ? <h3 id="sources" className="scroll-mt-24 font-heading text-base text-white">Sources and further reading</h3>
        : <h2 id="sources" className="scroll-mt-24 font-heading text-h4 text-white">Sources and further reading</h2>}
      {method && (
        <p className="mt-3 text-sm leading-relaxed text-white/60">
          The figures in this article come from the same calculation as the site’s tools.{' '}
          <Link to={`/how-we-calculate#${method}`} className={LINK}>How we calculate them</Link>.
        </p>
      )}
      {sources.length > 0 && (
        <ol className="mt-4 list-decimal space-y-2 pl-5 text-sm leading-relaxed text-white/60 marker:text-white/40">
          {sources.map((s) => (
            <li key={`${s.title}|${s.note ?? ''}`}>
              {s.url
                ? <a href={s.url} target="_blank" rel="noopener noreferrer" className={LINK}><cite className="not-italic">{s.title}</cite></a>
                : <cite className="not-italic text-white/80">{s.title}</cite>}
              {s.by && <>, {s.by}</>}
              {s.note && <>{/[.!?]$/.test(s.by ?? s.title) ? ' ' : '. '}{s.note}</>}
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
