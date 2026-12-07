import { reloadOnce } from '@/lib/lazyRetry';
import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App, { preloadPage } from './App';
import { initAnalytics } from '@/lib/analytics';
import { initMonitoring } from '@/lib/monitoring';
import { markPrerendered } from '@/lib/hydration';
import { captureResultLink } from '@/lib/resultLink';
import { ToolContentContext } from '@/lib/toolContentSource';
import { preloadToolContent, readToolContent } from '@/content/toolContent/loader';
import { BlogPostContext } from '@/lib/blogPostSource';
import { preloadBlogPost, readBlogPost } from '@/data/blog/loader';
import { preloadTool } from '@/tools/registry';
import '@/styles/globals.css';

// After a deploy, a tab opened before it asks for page files that no longer exist. Reload once to
// pick up the new ones; the stamp in lazyRetry stops a second reload within ten seconds.
window.addEventListener('vite:preloadError', (event) => {
  event.preventDefault();
  reloadOnce();
});

// A shared result link carries a date of birth after "#". Read it and clean the address bar
// before anything else runs, so it is never part of a recorded page view.
captureResultLink();

// What the page at this address needs before React can take its pre-rendered HTML over in one go:
// the page's own code and, on a tool page, its written copy, or on an article page the article.
// Asked for now, so they download alongside each other. A failure here is not fatal: React then
// shows the page's own error state.
const toolPage = /^\/tools\/([a-z0-9-]+)\/?$/.exec(window.location.pathname);
// Not a category page (/blog/category/<id>), and nothing is fetched for a post that comes from the database.
const ARTICLE_PATH = /^\/blog\/([a-z0-9-]+)\/?$/;
const articlePage = ARTICLE_PATH.exec(window.location.pathname);
// The tool itself starts once React is running; its code can be on its way already.
if (toolPage) preloadTool(toolPage[1]);
const pageReady = Promise.all([
  preloadPage(window.location.pathname),
  toolPage ? preloadToolContent(toolPage[1]) : undefined,
  articlePage ? preloadBlogPost(articlePage[1]) : undefined,
]).then(() => undefined, () => undefined);

// Inside the app, an article is asked for the moment its link is pressed, so it downloads alongside
// the article page's code and not after that has arrived. Only a plain press that will open the
// article here counts: a speculative fetch that failed would reload the page (see lazyRetry).
document.addEventListener('click', (event) => {
  if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  const link = event.target instanceof Element ? event.target.closest('a[href]') : null;
  if (!(link instanceof HTMLAnchorElement) || link.target === '_blank' || link.origin !== window.location.origin) return;
  const article = ARTICLE_PATH.exec(link.pathname);
  if (article) void preloadBlogPost(article[1]);
}, { capture: true, passive: true });

const container = document.getElementById('root')!;
const app = (
  <StrictMode>
    <BrowserRouter future={{ v7_startTransition: true }}>
      <ToolContentContext.Provider value={readToolContent}>
        <BlogPostContext.Provider value={readBlogPost}>
          <App />
        </BlogPostContext.Provider>
      </ToolContentContext.Provider>
    </BrowserRouter>
  </StrictMode>
);

// Pre-rendered pages (scripts/ssg.mjs) arrive with their HTML in place: React takes it over rather
// than drawing the page again. Client-only pages (the admin, database posts) start empty.
if (container.hasChildNodes()) {
  markPrerendered();
  void pageReady.then(() => { hydrateRoot(container, app); });
} else {
  createRoot(container).render(app);
}

// Analytics and error reporting load only after the page has settled (and only if configured).
const startIntegrations = () => { initAnalytics(); initMonitoring(); };
if (typeof requestIdleCallback !== 'undefined') requestIdleCallback(startIntegrations, { timeout: 4000 });
else setTimeout(startIntegrations, 2000);
