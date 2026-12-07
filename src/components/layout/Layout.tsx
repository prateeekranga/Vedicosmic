import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { Outlet, useLocation, useNavigationType } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Navbar } from './Navbar';
import { Footer } from './Footer';
import { SiteJsonLd } from '@/components/seo/SiteJsonLd';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import { CosmicBackground } from '@/components/effects/CosmicBackground';
import { BackToTop } from './BackToTop';
import { ChakraMiniPlayer } from './ChakraMiniPlayer';
import { enter, markNavigated, useHydrated } from '@/lib/hydration';

// Lazy-load cosmetic-only components — they add no LCP value
const CosmicCursor = lazy(() => import('@/components/motion/CosmicCursor').then(m => ({ default: m.CosmicCursor })));

// The canvas starfield is cosmetic: load it after hydration, when the browser is idle.
const Starfield = lazy(() => import('@/components/effects/Starfield').then(m => ({ default: m.Starfield })));

/** Small in-page loader shown while a page's code loads; the header, footer and background stay. */
function PageLoader() {
  return (
    <div className="flex min-h-[50vh] items-center justify-center" role="status" aria-label="Loading">
      <div className="relative h-16 w-16">
        <div className="absolute inset-0 animate-spin-slow rounded-full border-2 border-transparent border-t-gold-400 border-r-gold-400/40" />
        <div className="absolute inset-2 animate-spin rounded-full border-2 border-transparent border-b-brand-cyan-300/60" />
        <div className="absolute inset-0 grid place-items-center text-gold-400" aria-hidden>✦</div>
      </div>
    </div>
  );
}

/** Scrolls to the element a #hash names, retrying briefly because lazy pages render late. */
function scrollToHash(hash: string): () => void {
  let id = hash.slice(1);
  try { id = decodeURIComponent(id); } catch { /* keep the raw id */ }
  let tries = 0;
  let timer = 0;
  const attempt = () => {
    const el = id ? document.getElementById(id) : null;
    if (el) { el.scrollIntoView({ block: 'start', behavior: 'instant' as ScrollBehavior }); return; }
    if (++tries < 25) timer = window.setTimeout(attempt, 80);
  };
  timer = window.setTimeout(() => requestAnimationFrame(attempt), 0);
  return () => window.clearTimeout(timer);
}

// Only mount the cursor effect on non-touch devices
const isDesktop = typeof window !== 'undefined' && window.matchMedia('(pointer: fine)').matches;

// The two cosmetic layers below keep their own state. The layout itself must not re-render on its
// own while the page inside it is still being taken over from the pre-rendered HTML (see lazyRetry).

/** The cursor effect: desktop only, mounted once the page is running in the browser. */
function CursorLayer() {
  const hydrated = useHydrated();
  if (!hydrated || !isDesktop) return null;
  return (
    <Suspense fallback={null}>
      <CosmicCursor />
    </Suspense>
  );
}

/** The canvas starfield: mounted after hydration and an idle moment, so nothing on the server or first pass. */
function StarsLayer() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    if (typeof requestIdleCallback === 'function') {
      const h = requestIdleCallback(() => setShow(true), { timeout: 2500 });
      return () => cancelIdleCallback(h);
    }
    const t = window.setTimeout(() => setShow(true), 800);
    return () => window.clearTimeout(t);
  }, []);
  if (!show) return null;
  return (
    <Suspense fallback={null}>
      <Starfield />
    </Suspense>
  );
}

export function Layout() {
  const { pathname, hash, key } = useLocation();
  const navType = useNavigationType();
  const mainRef = useRef<HTMLElement>(null);
  const firstKey = useRef(key);
  const firstPath = useRef(pathname);
  // From the first in-app navigation on, new pages animate in. Set during render (it only ever
  // switches off) so the incoming page already sees it.
  if (pathname !== firstPath.current) markNavigated();
  // After each navigation: a #hash scrolls to its element; a new page opens at the top; back/forward
  // keeps the position the browser restores. Focus moves to the main landmark (not on first load).
  useEffect(() => {
    const first = key === firstKey.current;
    if (!first) mainRef.current?.focus({ preventScroll: true });
    if (hash) return scrollToHash(hash);
    if (!first && navType !== 'POP') window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [pathname, hash, key, navType]);

  // The admin dashboard is its own self-contained "app" (WordPress-style admin bar + sidebar,
  // built inside Admin.tsx) — it doesn't wear the public site's marketing chrome, the same way
  // wp-admin never shows the active theme's header/footer. SiteJsonLd stays on everywhere — it's
  // invisible structured data, harmless either way — everything else here is public-site-only.
  const isAdmin = pathname.startsWith('/vc-portal-x7');

  return (
    <div className="relative min-h-screen">
      {!isAdmin && (
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-cosmic-darker focus:px-5 focus:py-2.5 focus:text-sm focus:font-medium focus:text-gold-pale focus:ring-2 focus:ring-gold-400"
        >
          Skip to content
        </a>
      )}
      {!isAdmin && (
        <>
          {/* Heavy cosmetic effect: lazy, desktop only */}
          <CursorLayer />

          {/* Background layers */}
          <CosmicBackground />
          <StarsLayer />
        </>
      )}
      <SiteJsonLd />
      {!isAdmin && <Navbar />}
      <main id="main" ref={mainRef} tabIndex={-1} className="relative focus:outline-none">
        <AnimatePresence mode="wait">
          <motion.div
            key={pathname}
            initial={enter({ opacity: 0, y: 12 })}
            animate={{ opacity: 1, y: 0, transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] } }}
            exit={{ opacity: 0, y: -8, transition: { duration: 0.25, ease: [0.22, 1, 0.36, 1] } }}
          >
            <ErrorBoundary resetKey={pathname}>
              <Suspense fallback={<PageLoader />}>
                <Outlet />
              </Suspense>
            </ErrorBoundary>
          </motion.div>
        </AnimatePresence>
      </main>
      {!isAdmin && <Footer />}
      {!isAdmin && <BackToTop />}
      {!isAdmin && <ChakraMiniPlayer />}
    </div>
  );
}
