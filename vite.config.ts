import { defineConfig, transformWithEsbuild, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import fs from 'node:fs/promises';
import path from 'node:path';
import { toMeta } from './src/lib/blogMeta';
import { blogToday, isPublished } from './src/lib/blogSchedule';

/**
 * Answers `src/data/blog/posts/<slug>.ts?meta` with that post's list record (toMeta) and nothing
 * else. The lists of posts (src/data/blog/meta.ts) are made of these, so the home page, the blog
 * index and an article's "Related articles" carry titles and summaries but no article's text.
 *
 * The post file is read and run here, while building. It can be run on its own because a post file
 * is plain data whose only import is a type (tests/blog-data.test.ts checks that).
 */
function blogPostMeta(today: string): Plugin {
  const POST_FILE = /\/src\/data\/blog\/posts\/[^/]+\.ts$/;
  let building = false;
  return {
    name: 'vc-blog-post-meta',
    enforce: 'pre',
    configResolved(config) { building = config.command === 'build'; },
    async load(id) {
      const [file, query = ''] = id.split('?');
      if (!POST_FILE.test(file)) return null;
      const isMeta = new URLSearchParams(query).has('meta');
      // Only the plain file and its list record are answered here; any other query is Vite's own.
      if ((query && !isMeta) || (!isMeta && !building)) return null;
      this.addWatchFile(file); // an edit to the post rebuilds its record
      const { code } = await transformWithEsbuild(await fs.readFile(file, 'utf8'), file, { loader: 'ts', sourcemap: false });
      const post = (await import(`data:text/javascript;base64,${Buffer.from(code).toString('base64')}`)).default;
      // A scheduled post (src/lib/blogSchedule.ts) is left out of a production build altogether: neither
      // its text nor its title may sit in a public script file before its day. The lists skip the
      // empty entry (src/data/blog/meta.ts, index.ts). Dev server and tests keep every post in full.
      if (building && !isPublished(post, today)) return 'export default undefined;';
      return isMeta ? `export default ${JSON.stringify(toMeta(post))};` : null;
    },
  };
}

/** The package a module comes from (`@scope/name` or `name`), from the last node_modules in its id. */
function packageOf(id: string): string | undefined {
  const at = id.lastIndexOf('node_modules/');
  if (at < 0) return undefined;
  const parts = id.slice(at + 'node_modules/'.length).split('/');
  return parts[0].startsWith('@') ? `${parts[0]}/${parts[1]}` : parts[0];
}

/** Packages that only the charting library (recharts) uses. Check `vendor` after adding a chart library. */
const CHART_PACKAGES = new Set([
  'recharts', 'recharts-scale', 'react-smooth', 'lodash', 'decimal.js-light', 'fast-equals', 'eventemitter3',
  'tiny-invariant', 'react-is', 'prop-types', 'internmap', 'react-transition-group', 'dom-helpers',
]);

// Fixed once per build (BLOG_TODAY overrides it): see src/lib/blogSchedule.ts.
const BLOG_TODAY = blogToday();

export default defineConfig(({ isSsrBuild }) => ({
  define: { __BLOG_TODAY__: JSON.stringify(BLOG_TODAY) },
  plugins: [blogPostMeta(BLOG_TODAY), react()],
  resolve: {
    alias: { '@': path.resolve(__dirname, './src') },
  },
  // Bundled into the server build: Node 18 loads its package entry as CommonJS and loses the named exports.
  ssr: { noExternal: ['astronomy-engine'] },
  build: {
    target: 'es2020',
    // The server bundle (scripts/ssg.mjs) only renders pages; it needs no public files or hashed names.
    copyPublicDir: !isSsrBuild,
    // Which built file holds each page's code: scripts/ssg.mjs reads it to preload a page's own files, then removes it from dist/.
    manifest: !isSsrBuild,
    sourcemap: false,
    cssCodeSplit: true,
    chunkSizeWarningLimit: 600,
    reportCompressedSize: false, // faster builds
    rollupOptions: {
      output: isSsrBuild ? { entryFileNames: '[name].js', chunkFileNames: 'chunks/[name]-[hash].js' } : {
        manualChunks(id) {
          const pkg = packageOf(id);
          if (!pkg) return;
          // Core React runtime — always needed, cache forever. `scheduler` is react-dom's
          // internal dependency; without it here it falls into `vendor`, which creates a
          // vendor <-> react-core chunk cycle (Rollup warns "Circular chunk") whose load
          // order can leave `React` undefined at first access in whichever chunk runs first.
          if (pkg === 'react' || pkg === 'react-dom' || pkg === 'scheduler') return 'react-core';
          if (pkg === 'react-router-dom' || pkg === 'react-router' || pkg === '@remix-run/router') return 'router';
          // Animation — large but shared across many pages
          if (pkg === 'framer-motion' || pkg === 'motion-dom' || pkg === 'motion-utils') return 'motion';
          // Charts — recharts is used only by the admin dashboard (the Biorhythm chart is drawn by hand).
          // Its own dependencies go with it: left to `vendor`, they made up two thirds of a file every page downloads.
          if (CHART_PACKAGES.has(pkg) || pkg.startsWith('d3-') || pkg.startsWith('victory')) return 'charts';
          // Icons — lucide ships individual files, keep together
          if (pkg === 'lucide-react') return 'icons';
          // Calculation engine's astronomy library — only the tools that cast charts or panchang need it
          if (pkg === 'astronomy-engine') return 'astro';
          // Database client and image rasteriser: only the admin and the post fetch need them, never the entry.
          if (pkg.startsWith('@supabase/') || pkg === 'iceberg-js' || pkg === 'html-to-image') return 'supabase';
          // The QR encoder is used only by printed reports: left unassigned, it travels with them.
          if (pkg === 'uqr') return;
          // What the site's shell itself needs (class-name helpers) → vendor
          return 'vendor';
        },
        // Stable filenames for better CDN caching
        entryFileNames: 'assets/[name]-[hash].js',
        chunkFileNames: 'assets/[name]-[hash].js',
        assetFileNames: 'assets/[name]-[hash].[ext]',
      },
    },
  },
}));
