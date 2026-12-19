/**
 * Scheduled publishing. A post whose `publishedAt` is after today (a calendar date in Asia/Kolkata)
 * is "scheduled": it is written and checked, but nothing public shows it until the first build on or
 * after its date. The daily rebuild (.github/workflows/ci.yml, 00:05 IST) is what makes it appear.
 *
 * "Today" is fixed when the build starts: vite.config.ts computes it once and bakes it in as
 * __BLOG_TODAY__, so the server build, the browser bundle and every build script agree. Set the
 * environment variable BLOG_TODAY=YYYY-MM-DD to build or preview as if it were another day.
 *
 * Keep this file free of "@/" imports: vite.config.ts loads it before the alias exists.
 */

declare const __BLOG_TODAY__: string | undefined;

const ISO_DAY = /^\d{4}-\d{2}-\d{2}$/;

/** Today's calendar date in India, as YYYY-MM-DD, whatever the zone of the machine building. */
export function todayInKolkata(now: Date = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata', year: 'numeric', month: '2-digit', day: '2-digit' }).format(now);
}

/** The build's "today": BLOG_TODAY when set (and valid), else the real date in Asia/Kolkata. */
export function blogToday(env: Record<string, string | undefined> = typeof process !== 'undefined' ? process.env : {}, now: Date = new Date()): string {
  const override = env.BLOG_TODAY?.trim();
  if (override) {
    if (!ISO_DAY.test(override)) throw new Error(`BLOG_TODAY must look like 2027-01-15, got "${override}"`);
    return override;
  }
  return todayInKolkata(now);
}

/** The date this build treats as today. */
export const BUILD_TODAY: string = typeof __BLOG_TODAY__ === 'string' ? __BLOG_TODAY__ : blogToday();

/** Whether a post is public on `today`: its date is today or earlier. Compares calendar dates (the first ten characters). */
export function isPublished(post: { publishedAt: string }, today: string = BUILD_TODAY): boolean {
  return post.publishedAt.slice(0, 10) <= today;
}

/** The posts that are public on `today`, in the order given. */
export function publishedOnly<T extends { publishedAt: string }>(posts: readonly T[], today: string = BUILD_TODAY): T[] {
  return posts.filter((p) => isPublished(p, today));
}
