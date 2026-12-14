import { fileURLToPath, URL } from 'node:url';
import { defineConfig, loadEnv } from 'vite';
import tailwindcss from '@tailwindcss/vite';

/**
 * Supermart Premium — Vite configuration
 * -----------------------------------------------------------------------------
 * • Tailwind CSS v4 via the official `@tailwindcss/vite` plugin (no PostCSS
 *   config, no legacy gulp/webpack tooling).
 * • Single JS entry (`assets/src/js/app.js`) that imports `app.css`, so one
 *   `vite build` emits one JS chunk + one CSS asset, both recorded in
 *   `assets/dist/.vite/manifest.json`. `inc/enqueue.php` (Step 2) reads that
 *   manifest to enqueue, version and `defer` the compiled bundle, and to
 *   localize the WooCommerce Store API nonce.
 * • `base: './'` keeps every emitted URL relative so assets can be prefixed
 *   with `get_template_directory_uri()` regardless of site URL structure
 *   (subdirectory installs, staging domains, etc.).
 * • Optional WordPress proxy for local development: set `WP_PROXY` (e.g.
 *   `WP_PROXY=http://localhost:8000 npm run dev`) so `/wp-json`, `/wp-admin`
 *   and uploads resolve to a running WordPress instance during HMR.
 */
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const wpProxy = env.WP_PROXY || '';

  // Paths that must reach WordPress itself during `npm run dev`.
  const proxiedPaths = ['/wp-json', '/wp-admin', '/wp-login.php', '/wp-content', '/xmlrpc.php'];

  return {
    base: './',

    plugins: [tailwindcss()],

    server: {
      host: '0.0.0.0',
      port: 5173,
      strictPort: false,
      ...(wpProxy
        ? {
            proxy: Object.fromEntries(
              proxiedPaths.map((path) => [
                path,
                { target: wpProxy, changeOrigin: true, ws: true },
              ]),
            ),
          }
        : {}),
    },

    build: {
      outDir: 'assets/dist',
      emptyOutDir: true,
      // Emits assets/dist/.vite/manifest.json — the contract with enqueue.php.
      manifest: true,
      rollupOptions: {
        input: fileURLToPath(new URL('./assets/src/js/app.js', import.meta.url)),
        output: {
          entryFileNames: 'assets/[name]-[hash].js',
          chunkFileNames: 'assets/[name]-[hash].js',
          assetFileNames: 'assets/[name]-[hash][extname]',
        },
      },
    },
  };
});
