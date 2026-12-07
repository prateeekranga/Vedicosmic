import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Clock } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { CategoryEmblem } from '@/components/blog/CategoryEmblem';
import { getBlogCategory } from '@/data/blogCategories';
import { getPerson } from '@/content/people';
import { formatPostDate } from '@/lib/postDate';
import type { BlogPostMeta, BlogCategoryId } from '@/types/blog.types';

const CATEGORY_ACCENT: Record<BlogCategoryId, 'gold' | 'cyan' | 'violet' | 'teal'> = {
  numerology: 'gold', astrology: 'cyan', energy: 'violet', cosmology: 'teal',
  'spiritual-living': 'gold', 'rituals-festivals': 'cyan', 'meditation-yoga': 'violet',
};

/** Post thumbnail: the real photo/OG art when set. The category's SVG emblem is drawn only when
 *  the post has no image or the image fails to load, so a card is never a bare gradient and the
 *  common case carries no hidden SVG. */
function CardThumb({ post }: { post: BlogPostMeta }) {
  const [failed, setFailed] = useState(false);
  const imgRef = useRef<HTMLImageElement>(null);
  // An image that already failed before hydration never fires onError in React, so look once on mount.
  useEffect(() => {
    const img = imgRef.current;
    if (img && img.complete && img.naturalWidth === 0) setFailed(true);
  }, []);
  const showImage = !!post.heroImage && !failed;
  return (
    <div className="relative aspect-[16/10] overflow-hidden bg-cosmic-light">
      {showImage ? (
        <img
          ref={imgRef}
          src={post.heroImage}
          // No dedicated hero-image alt field exists yet: the post title is a reasonable,
          // always-present description of what the image represents.
          alt={post.title}
          width={1200}
          height={750}
          loading="lazy"
          decoding="async"
          className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-110"
          onError={() => setFailed(true)}
        />
      ) : (
        <CategoryEmblem category={post.category} className="absolute inset-0 h-full w-full opacity-70" />
      )}
      <div className="absolute inset-0 bg-gradient-to-t from-cosmic-darker via-cosmic-darker/5 to-transparent" />
    </div>
  );
}

/** A post's card. It is given the post's list record, not the article (src/data/blog/meta.ts). */
export function BlogPostCard({ post }: { post: BlogPostMeta }) {
  const category = getBlogCategory(post.category);
  const author = getPerson(post.authorId);
  const readingTime = post.readingTimeMin;
  const date = formatPostDate(post.publishedAt, 'short');

  return (
    <Link to={`/blog/${post.slug}`}>
      <Card hover className="group flex h-full flex-col overflow-hidden p-0">
        <CardThumb post={post} />
        <div className="flex flex-1 flex-col p-6">
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone={CATEGORY_ACCENT[post.category]}>{category?.label ?? post.category}</Badge>
            {post.isFeatured && <Badge tone="neutral">Featured</Badge>}
          </div>
          <h3 className="mt-4 font-heading text-h4 text-white group-hover:text-gold-pale">{post.title}</h3>
          <p className="mt-2 line-clamp-3 flex-1 text-sm leading-relaxed text-white/55">{post.excerpt}</p>
          <div className="mt-5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-white/60">
            {author && <span>{author.name}</span>}
            {author && <span aria-hidden>·</span>}
            <span>{date}</span>
            <span aria-hidden>·</span>
            <span className="inline-flex items-center gap-1"><Clock className="h-3 w-3" /> {readingTime} min read</span>
          </div>
        </div>
      </Card>
    </Link>
  );
}
