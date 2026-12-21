import { Routes, Route, matchPath } from 'react-router-dom';
import { DeviceStoreProvider } from '@/contexts/DeviceStoreContext';
import { ToastProvider } from '@/contexts/ToastContext';
import { SoundProvider } from '@/contexts/SoundContext';
import { ChakraPlayerProvider } from '@/contexts/ChakraPlayerContext';
import { Layout } from '@/components/layout/Layout';
import { lazyRetry } from '@/lib/lazyRetry';

const Home = lazyRetry(() => import('@/pages/Home'));
const Tools = lazyRetry(() => import('@/pages/Tools'));
const ToolPage = lazyRetry(() => import('@/pages/ToolPage'));
const Courses = lazyRetry(() => import('@/pages/Courses'));
const Blog = lazyRetry(() => import('@/pages/Blog'));
const BlogPostPage = lazyRetry(() => import('@/pages/BlogPostPage'));
const About = lazyRetry(() => import('@/pages/About'));
const HowWeCalculate = lazyRetry(() => import('@/pages/HowWeCalculate'));
const Contact = lazyRetry(() => import('@/pages/Contact'));
const ReferencePage = lazyRetry(() => import('@/pages/ReferencePage'));
const NotFound = lazyRetry(() => import('@/pages/NotFound'));
const Admin = lazyRetry(() => import('@/pages/Admin'));
const PrivacyPolicy = lazyRetry(() => import('@/pages/legal/PrivacyPolicy'));
const TermsOfService = lazyRetry(() => import('@/pages/legal/TermsOfService'));
const RefundPolicy = lazyRetry(() => import('@/pages/legal/RefundPolicy'));
const Disclaimer = lazyRetry(() => import('@/pages/legal/Disclaimer'));
const Legal = lazyRetry(() => import('@/pages/legal/Legal'));
const EditorialPolicy = lazyRetry(() => import('@/pages/legal/EditorialPolicy'));

/**
 * Every page and the address pattern it answers. A new page goes here, before the last entry.
 * The order matters only to preloadPage below: the first pattern that fits an address wins.
 */
const PAGES = [
  ['/', Home],
  ['/tools', Tools],
  ['/tools/category/:categoryId', Tools],
  ['/tools/:slug', ToolPage],
  ['/courses', Courses],
  ['/blog', Blog],
  ['/blog/category/:categoryId', Blog],
  ['/blog/:slug', BlogPostPage],
  ['/about', About],
  ['/how-we-calculate', HowWeCalculate],
  // Reference pages: fixed answers built from the calculators' own data (src/content/reference).
  ['/numerology', ReferencePage],
  ['/numerology/:slug', ReferencePage],
  ['/calendar', ReferencePage],
  ['/calendar/:slug', ReferencePage],
  ['/panchang', ReferencePage],
  ['/panchang/:slug', ReferencePage],
  ['/nakshatra', ReferencePage],
  ['/nakshatra/:slug', ReferencePage],
  ['/contact', Contact],
  ['/privacy-policy', PrivacyPolicy],
  ['/terms', TermsOfService],
  ['/refund-policy', RefundPolicy],
  ['/disclaimer', Disclaimer],
  ['/editorial-policy', EditorialPolicy],
  ['/legal', Legal],
  ['/vc-portal-x7', Admin],
  ['*', NotFound],
] as const;

/**
 * Fetches the code of the page at an address. src/main.tsx waits for this before React starts on a
 * pre-rendered page, so the page is taken over in one go (see lazyRetry). Rejects if the code
 * cannot be fetched.
 */
export function preloadPage(pathname: string): Promise<void> {
  const path = pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname;
  const hit = PAGES.find(([pattern]) => pattern === '*' || matchPath({ path: pattern, end: true }, path) !== null);
  return hit ? hit[1].preload() : Promise.resolve();
}

export default function App() {
  return (
    <DeviceStoreProvider>
      <ToastProvider>
        <SoundProvider>
        <ChakraPlayerProvider>
          <Routes>
            <Route element={<Layout />}>
              {PAGES.map(([path, Page]) => <Route key={path} path={path} element={<Page />} />)}
            </Route>
          </Routes>
        </ChakraPlayerProvider>
        </SoundProvider>
      </ToastProvider>
    </DeviceStoreProvider>
  );
}
