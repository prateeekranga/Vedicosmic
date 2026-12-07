import { Link } from 'react-router-dom';
import { cn } from '@/lib/cn';
import { REFERENCE_FAMILIES, type ReferenceFamily } from '@/content/siteReference';

/**
 * The reference page families, introduced on other pages: what each holds and the pages most
 * people want from it. Pass `ids` to show only some.
 */
export function ReferenceFamilies({ ids, className }: { ids?: readonly ReferenceFamily['id'][]; className?: string }) {
  const families = REFERENCE_FAMILIES.filter((f) => !ids || ids.includes(f.id));
  if (families.length === 0) return null;
  return (
    <ul className={cn('grid gap-6', families.length > 1 && 'md:grid-cols-2', className)}>
      {families.map((f) => (
        <li key={f.id} className="rounded-2xl border border-white/10 bg-white/[0.02] p-6">
          <h3 className="font-heading text-h3 text-white">
            <Link to={f.to} className="hover:text-gold-pale">{f.title}</Link>
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-white/65">{f.text}</p>
          <ul className="mt-4 flex flex-wrap gap-2">
            {f.links.map((l) => (
              <li key={l.to}>
                <Link to={l.to} className="block rounded-full border border-white/15 px-3.5 py-2 text-xs text-white/75 transition-colors hover:border-white/40 hover:text-white">{l.label}</Link>
              </li>
            ))}
          </ul>
        </li>
      ))}
    </ul>
  );
}
