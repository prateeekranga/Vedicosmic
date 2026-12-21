import { motion } from 'framer-motion';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { REDIRECTS } from '@/content/redirects';
import { HUB_LINKS } from '@/content/hubLinks';
import { Button } from '@/components/ui/Button';
import { SriYantra } from '@/components/effects/SriYantra';
import { useSEO } from '@/hooks/useSEO';
import { enter } from '@/lib/hydration';

export default function NotFound() {
  const { pathname, search, hash } = useLocation();
  useSEO({
    key: '404', path: pathname, title: 'Page not found · VediCosmic',
    description: 'The page you are looking for could not be found.', noindex: true,
  });
  // An address that moved (src/content/redirects.ts), reached by a link inside the app: the server
  // sends the same 301 to a fresh request. Keep ?query and #hash, shared result links end in #dob=...
  const moved = REDIRECTS.find((r) => r.from === pathname.replace(/\/+$/, ''));
  if (moved) return <Navigate to={{ pathname: moved.to, search, hash }} replace />;
  return (
    <div className="container-vc flex min-h-[80vh] flex-col items-center justify-center py-20 text-center">
      <motion.div
        initial={enter({ opacity: 0, scale: 0.8 })}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.8 }}
        className="relative mb-8 h-48 w-48"
      >
        <motion.div
          className="absolute inset-0"
          animate={{ rotate: 360 }}
          transition={{ duration: 60, repeat: Infinity, ease: 'linear' }}
        >
          <SriYantra className="h-full w-full opacity-50" />
        </motion.div>
        <div className="absolute inset-0 grid place-items-center">
          <span className="font-display text-[3.5rem] leading-none text-gradient-gold">404</span>
        </div>
      </motion.div>

      <motion.h1
        initial={enter({ opacity: 0, y: 20 })}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="font-heading text-h2 text-white"
      >
        This path is uncharted
      </motion.h1>
      <motion.p
        initial={enter({ opacity: 0, y: 20 })}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.32 }}
        className="mt-4 max-w-md text-body text-white/60"
      >
        The page you seek has drifted beyond the visible cosmos. Let us guide you back to familiar stars.
      </motion.p>
      <motion.div
        initial={enter({ opacity: 0, y: 20 })}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.44 }}
        className="mt-8 flex flex-wrap justify-center gap-4"
      >
        <Button to="/">Return home</Button>
        <Button to="/tools" variant="outline">Explore tools</Button>
      </motion.div>
      <motion.nav
        aria-label="Where to go next"
        initial={enter({ opacity: 0, y: 20 })}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.56 }}
        className="mt-10 w-full max-w-2xl border-t border-white/8 pt-8"
      >
        <p className="text-xs font-semibold uppercase tracking-wider text-gold-soft/80">Or start from here</p>
        <ul className="mt-4 grid grid-cols-1 gap-2 text-left sm:grid-cols-2">
          <li><Link to="/tools" className="block rounded-xl border border-white/10 px-4 py-3 text-sm text-white/80 transition-colors hover:border-gold-400/40 hover:text-white">All tools</Link></li>
          <li><Link to="/blog" className="block rounded-xl border border-white/10 px-4 py-3 text-sm text-white/80 transition-colors hover:border-gold-400/40 hover:text-white">Blog</Link></li>
          {HUB_LINKS.map((h) => (
            <li key={h.id}>
              <Link to={h.path} className="block rounded-xl border border-white/10 px-4 py-3 text-sm text-white/80 transition-colors hover:border-gold-400/40 hover:text-white">
                {h.label} tools
              </Link>
            </li>
          ))}
        </ul>
      </motion.nav>
    </div>
  );
}
