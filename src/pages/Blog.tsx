import { useDeferredValue, useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { Search, X, ArrowRight, Clock } from 'lucide-react';
import { BLOG_CATEGORIES, getBlogCategory } from '@/data/blogCategories';
import { getPerson } from '@/content/people';
import { useAllBlogPosts } from '@/hooks/useAllBlogPosts';
import { useOverridesVersion } from '@/hooks/useOverridesVersion';
import { useSEO } from '@/hooks/useSEO';
import { breadcrumbList, collectionPageSchema } from '@/lib/schema';
import { formatPostDate } from '@/lib/postDate';
import { BlogPostCard } from '@/components/blog/BlogPostCard';
import { CategoryEmblem } from '@/components/blog/CategoryEmblem';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Breadcrumbs, type Crumb } from '@/components/ui/Breadcrumbs';
import { SectionHeading } from '@/components/ui/SectionHeading';
import type { BlogPostMeta } from '@/types/blog.types';
import { enter } from '@/lib/hydration';
import { SITE_URL } from '@/config/site';
import NotFound from '@/pages/NotFound';

/** Editorial spotlight for the latest article — shown only on the unfiltered blog
 *  hub, so search/category/author views stay a plain, predictable grid. */
function SpotlightPost({ post }: { post: BlogPostMeta }) {
  const category = getBlogCategory(post.category);
  const author = getPerson(post.authorId);
  const readingTime = post.readingTimeMin;
  const date = formatPostDate(post.publishedAt, 'long');
  const [failed, setFailed] = useState(false);
  const imgRef = useRef<HTMLImageElement>(null);
  // An image that failed before hydration never fires onError in React, so look once on mount.
  useEffect(() => {
    const img = imgRef.current;
    if (img && img.complete && img.naturalWidth === 0) setFailed(true);
  }, []);
  const showImage = !!post.heroImage && !failed;

  return (
    <Link to={`/blog/${post.slug}`}>
      <Card hover className="group grid overflow-hidden p-0 lg:grid-cols-2 xl:grid-cols-[3fr_2fr]">
        {/* Beside the text the picture fills a fixed-height frame, so a tall photo cannot stretch the card. */}
        <div className="relative aspect-[16/10] overflow-hidden bg-cosmic-light lg:aspect-auto lg:min-h-[24rem] xl:min-h-[28rem]">
          {showImage ? (
            // The largest picture on the page: loaded at once and at high priority. React 18 does not know
            // `fetchPriority`, so the attribute is passed in its HTML spelling.
            <img
              ref={imgRef} src={post.heroImage} alt={post.title} width={1200} height={750} loading="eager" decoding="async"
              {...{ fetchpriority: 'high' }}
              className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-110 lg:absolute lg:inset-0"
              onError={() => setFailed(true)}
            />
          ) : (
            <CategoryEmblem category={post.category} className="absolute inset-0 h-full w-full opacity-70" />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-cosmic-darker via-transparent to-transparent lg:bg-gradient-to-r" />
        </div>
        <div className="flex flex-col justify-center p-6 sm:p-8 xl:p-10">
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone="gold">Latest Article</Badge>
            {category && <Badge>{category.label}</Badge>}
          </div>
          <h3 className="mt-4 font-heading text-h2 text-white group-hover:text-gold-pale">{post.title}</h3>
          <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-white/60">{post.excerpt}</p>
          <div className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-white/60">
            {author && <span>{author.name}</span>}
            {author && <span aria-hidden>·</span>}
            <span>{date}</span>
            <span aria-hidden>·</span>
            <span className="inline-flex items-center gap-1"><Clock className="h-3 w-3" /> {readingTime} min read</span>
          </div>
          <span className="mt-6 inline-flex items-center gap-1 text-sm text-brand-cyan-soft">
            Read article <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
          </span>
        </div>
      </Card>
    </Link>
  );
}

/** Unknown /blog/category/<x> is a real 404 at the server; the browser shows the same page instead of redirecting. */
export default function Blog() {
  const { categoryId } = useParams();
  if (categoryId && (categoryId === 'all' || !getBlogCategory(categoryId))) return <NotFound />;
  return <BlogList categoryId={categoryId} />;
}

function BlogList({ categoryId }: { categoryId?: string }) {
  const ov = useOverridesVersion();
  const [query, setQuery] = useState('');
  const deferredQuery = useDeferredValue(query);
  const [searchParams, setSearchParams] = useSearchParams();
  const authorId = searchParams.get('author');
  const author = getPerson(authorId ?? undefined);

  const category = categoryId ? getBlogCategory(categoryId) : undefined;
  // One trail for the page and for its BreadcrumbList, so the two cannot differ.
  const crumbs: Crumb[] = [
    { name: 'Home', path: '/' },
    { name: 'Blog', path: '/blog' },
    ...(categoryId && category ? [{ name: category.label, path: `/blog/category/${categoryId}` }] : []),
  ];

  const { posts: allPosts, loading: postsLoading } = useAllBlogPosts();
  const listed = useMemo(
    () => (categoryId ? allPosts.filter((p) => p.category === categoryId) : allPosts),
    [categoryId, allPosts],
  );

  useSEO(
    categoryId && category
      ? {
          key: `blog-category:${categoryId}`,
          path: `/blog/category/${categoryId}`,
          title: `${category.label} Articles · VediCosmic Blog`,
          description: category.description,
          ready: !postsLoading,
          jsonLd: [
            breadcrumbList(crumbs, `${SITE_URL}/blog/category/${categoryId}#breadcrumb`),
            collectionPageSchema(
              { path: `/blog/category/${categoryId}`, name: `${category.label} Articles`, description: category.description },
              listed,
            ),
          ],
        }
      : {
          key: '/blog',
          path: '/blog',
          title: 'Blog: Vedic Astrology, Numerology & Practice · VediCosmic',
          description: 'In-depth guides on numerology, Vedic astrology, energy healing, cosmology, rituals, and meditation — free to read, grounded in tradition.',
          ready: !postsLoading,
          jsonLd: [
            breadcrumbList(crumbs, `${SITE_URL}/blog#breadcrumb`),
            collectionPageSchema(
              {
                path: '/blog', name: 'Blog: Vedic Astrology, Numerology & Practice',
                description: 'In-depth guides on numerology, Vedic astrology, energy healing, cosmology, rituals, and meditation.',
              },
              listed,
            ),
          ],
        },
  );

  const byCategory = useMemo(
    () => (categoryId ? allPosts.filter((p) => p.category === categoryId) : allPosts),
    [categoryId, allPosts, ov], // eslint-disable-line react-hooks/exhaustive-deps
  );
  const byAuthor = useMemo(
    () => (authorId ? byCategory.filter((p) => p.authorId === authorId) : byCategory),
    [byCategory, authorId],
  );
  const filtered = useMemo(() => {
    const terms = deferredQuery.trim().toLowerCase().split(/\s+/).filter(Boolean);
    if (!terms.length) return byAuthor;
    return byAuthor.filter((p) => {
      const haystack = [p.title, p.excerpt, p.category, ...p.tags].join(' ').toLowerCase();
      return terms.every((t) => haystack.includes(t));
    });
  }, [byAuthor, deferredQuery]);

  // The spotlight only makes sense on the plain, unfiltered hub — surfacing the newest
  // post to read first, before the utility of search/category filtering takes over.
  const showSpotlight = !categoryId && !authorId && !query.trim();
  const spotlight = showSpotlight ? filtered[0] : undefined;
  const gridPosts = spotlight ? filtered.slice(1) : filtered;

  // Counts reflect the author filter (if any) but neither the search box nor the category being viewed:
  // they read as a stable overview of "how many articles live in each category". (Counting from the
  // category's own list gave 0 for every other tab and the category's size for "All Posts".)
  const authorPosts = useMemo(
    () => (authorId ? allPosts.filter((p) => p.authorId === authorId) : allPosts),
    [allPosts, authorId],
  );
  const categoryCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const p of authorPosts) counts.set(p.category, (counts.get(p.category) ?? 0) + 1);
    return counts;
  }, [authorPosts]);

  return (
    <div className="container-vc pb-16 pt-20 sm:pb-24">
      <Breadcrumbs items={crumbs} className="mb-8 sm:mb-10" />
      <SectionHeading
        as="h1"
        eyebrow="The Blog"
        title={category ? <>{category.label} <span className="text-gradient-gold">articles</span></> : <>Guides for <span className="text-gradient-gold">the inner journey</span></>}
        subtitle={category ? category.description : 'In-depth, practical guides on numerology, Vedic astrology, energy healing, cosmology, rituals and meditation.'}
      />

      {author && (
        <div className="mx-auto mt-8 sm:mt-10 flex max-w-xl items-center justify-center gap-3 rounded-full border border-white/10 bg-cosmic-light/40 px-5 py-2.5 text-sm text-white/60">
          <span>Showing articles by <span className="text-white">{author.name}</span></span>
          <button
            onClick={() => setSearchParams((prev) => { prev.delete('author'); return prev; })}
            className="inline-flex items-center gap-1 text-brand-cyan-soft hover:underline"
          >
            <X className="h-3.5 w-3.5" /> Clear
          </button>
        </div>
      )}

      <div className="mx-auto mt-8 sm:mt-10 max-w-xl">
        <div className="relative">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-white/55" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search articles…"
            aria-label="Search blog articles"
            className="w-full rounded-full border border-white/12 bg-cosmic-darker/60 py-3 pl-11 pr-11 text-white placeholder-white/30 transition-colors focus:border-brand-cyan focus:outline-none"
          />
          {query && (
            <button onClick={() => setQuery('')} aria-label="Clear search"
              className="absolute right-4 top-1/2 -translate-y-1/2 text-white/60 hover:text-white">
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      <div className="mt-8 sm:mt-10 flex flex-wrap justify-center gap-2">
        {BLOG_CATEGORIES.map((c) => {
          const active = c.id === 'all' ? !categoryId : categoryId === c.id;
          const count = c.id === 'all' ? authorPosts.length : categoryCounts.get(c.id) ?? 0;
          return (
            <Link key={c.id} to={c.id === 'all' ? '/blog' : `/blog/category/${c.id}`} aria-current={active ? 'page' : undefined}
              className={`relative inline-flex items-center gap-1.5 rounded-full border px-5 py-2 text-sm transition-all ${
                active ? 'border-gold-soft/60 text-gold-pale' : 'border-white/10 text-white/60 hover:border-white/30'
              }`}>
              {active && <motion.span layoutId="blog-cat" className="absolute inset-0 -z-10 rounded-full bg-gold-bright/10" />}
              {c.label}
              <span className={`text-xs ${active ? 'text-gold-soft' : 'text-white/60'}`}>{count}</span>
            </Link>
          );
       })}
      </div>

      {/* Not the h1 again ("Numerology articles"): this is the list's own label. */}
      <h2 className="sr-only">{category ? 'In this category' : 'All articles'}</h2>

      {spotlight && (
        <div className="mt-12 sm:mt-16">
          <SpotlightPost post={spotlight} />
        </div>
      )}

      {gridPosts.length > 0 ? (
        <motion.div layout className="mt-12 sm:mt-16 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
          <AnimatePresence mode="popLayout">
            {gridPosts.map((post, i) => (
              <motion.div key={post.id} layout
                initial={enter({ opacity: 0, scale: 0.95, y: 18 })} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1], delay: Math.min(i * 0.05, 0.4) }}>
                <BlogPostCard post={post} />
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>
      ) : !spotlight ? (
        <div className="mt-12 sm:mt-16 text-center">
          <p className="text-white/50">{query ? <>No articles match “{query}”.</> : 'No articles in this category yet.'}</p>
          <div className="mt-4 flex justify-center gap-4">
            {query && <button onClick={() => setQuery('')} className="text-sm text-brand-cyan-soft hover:underline">Clear search</button>}
            {categoryId && <Link to="/blog" className="text-sm text-brand-cyan-soft hover:underline">View all posts</Link>}
          </div>
        </div>
      ) : null}
    </div>
  );
}
