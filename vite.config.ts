import path from 'node:path';
import { reactRouter } from '@react-router/dev/vite';
import { reactRouterHonoServer } from 'react-router-hono-server/dev';
import { defineConfig } from 'vite';
import babel from 'vite-plugin-babel';
import tsconfigPaths from 'vite-tsconfig-paths';
import { addRenderIds } from './plugins/addRenderIds';
import { fixDotlottieEmptyAnimationId } from './plugins/fixDotlottieEmptyAnimationId';
import { aliases } from './plugins/aliases';
import consoleToParent from './plugins/console-to-parent';
import { layoutWrapperPlugin } from './plugins/layouts';
import { loadFontsFromTailwindSource } from './plugins/loadFontsFromTailwindSource';
import { nextPublicProcessEnv } from './plugins/nextPublicProcessEnv';
import { restart } from './plugins/restart';
import { restartEnvFileChange } from './plugins/restartEnvFileChange';
import { stackAuthResolve } from './plugins/stackAuthResolve';
import type { LogLevel, LogOptions } from 'vite';

// Custom logger that filters out sourcemap warnings
const customLogger = {
  info: (msg: string, options?: LogOptions) => {
    if (!msg.includes('Error when using sourcemap')) {
      console.log(msg);
    }
  },
  warn: (msg: string, options?: LogOptions) => {
    if (!msg.includes('Error when using sourcemap')) {
      console.warn(msg);
    }
  },
  warnOnce: (msg: string, options?: LogOptions) => {
    if (!msg.includes('Error when using sourcemap')) {
      console.warn(msg);
    }
  },
  error: (msg: string, options?: LogOptions) => {
    console.error(msg);
  },
  clearScreen: () => {},
  hasErrorLogged: (error: Error | unknown) => false,
  hasWarned: false,
};

export default defineConfig({
  assetsInclude: ['**/*.lottie'],
  // Keep them available via import.meta.env.VITE_PUBLIC_* or NEXT_PUBLIC_*
  envPrefix: ['VITE_PUBLIC_', 'NEXT_PUBLIC_'],
  customLogger: process.env.NODE_ENV === 'production' ? customLogger : undefined,
  optimizeDeps: {
    // Explicitly include fast-glob, since it gets dynamically imported and we
    // don't want that to cause a re-bundle.
    include: ['fast-glob', 'lucide-react', '@stackframe/react', '@stackframe/stack-ui', 'react-idle-timer'],
    exclude: [
      '@hono/auth-js/react',
      '@hono/auth-js',
      '@auth/core',
      '@hono/auth-js',
      'hono/context-storage',
      '@auth/core/errors',
      'fsevents',
      'lightningcss',
      // Served through the Vite transform so the empty animationId call is stripped.
      '@lottiefiles/dotlottie-react',
    ],
  },
  logLevel: 'info', // Show build info but warnings are suppressed via sourceMaps: false
  plugins: [
    // React Router plugin must be first
    reactRouter(),
    {
      name: 'ssr-react-router-dom-alias',
      enforce: 'pre',
      async resolveId(source, importer, options) {
        if (!options?.ssr || source !== 'react-router-dom') return null;
        // Vercel resolves this package to dist/index.js, which is not shipped
        // with the function. useParams lives on react-router, which is.
        return this.resolve('react-router', importer, { ...options, skipSelf: true });
      },
    },
    stackAuthResolve(),
    nextPublicProcessEnv(),
    restartEnvFileChange(),
    reactRouterHonoServer({
      serverEntryPoint: './__create/index.ts',
      runtime: 'node',
    }),
    babel({
      include: ['src/**/*.{js,jsx,ts,tsx}'], // or RegExp: /src\/.*\.[tj]sx?$/
      exclude: /node_modules/, // skip everything else
      babelConfig: {
        babelrc: false, // don't merge other Babel files
        configFile: false,
        plugins: ['styled-jsx/babel'],
        sourceMaps: false, // Always disable sourcemaps to avoid warnings
      },
    }),
    restart({
      restart: [
        'src/**/page.jsx',
        'src/**/page.tsx',
        'src/**/layout.jsx',
        'src/**/layout.tsx',
        'src/**/route.js',
        'src/**/route.ts',
      ],
    }),
    consoleToParent(),
    fixDotlottieEmptyAnimationId(),
    loadFontsFromTailwindSource(),
    addRenderIds(),
    tsconfigPaths(),
    aliases(),
    layoutWrapperPlugin(),
  ],
  resolve: {
    alias: {
      lodash: 'lodash-es',
      'npm:stripe': 'stripe',
      stripe: path.resolve(__dirname, './src/__create/stripe'),
      '@auth/create/react': '@hono/auth-js/react',
      '@auth/create': path.resolve(__dirname, './src/__create/@auth/create'),
      '@': path.resolve(__dirname, 'src'),
      // Fix for Stack Auth module resolution - use wildcard pattern
      '@stackframe/stack-ui': path.resolve(__dirname, 'node_modules/@stackframe/stack-ui'),
    },
    dedupe: ['react', 'react-dom'],
  },
  clearScreen: false,
  build: {
    sourcemap: false, // Disable sourcemaps in production to avoid build warnings
    rollupOptions: {
      onwarn(warning, warn) {
        // Suppress "is imported but never used" warnings for ReactNode and other common unused imports
        if (warning.code === 'UNUSED_EXTERNAL_IMPORT' && 
            (warning.names?.includes('ReactNode') || 
             warning.names?.includes('Instagram') || 
             warning.names?.includes('Facebook') ||
             warning.names?.includes('AdvancedMarker'))) {
          return;
        }
        warn(warning);
      },
      // Handle CommonJS modules that don't export default
      external: (id) => {
        // Don't externalize react-idle-timer, let Vite handle it
        return false;
      },
    },
  },
  server: {
    allowedHosts: true,
    host: true, // Listen on all interfaces (0.0.0.0) but also allow localhost
    port: 4000,
    hmr: {
      overlay: false,
    },
    warmup: {
      clientFiles: ['./src/app/**/*', './src/app/root.tsx', './src/app/routes.js'],
    },
  },
});
