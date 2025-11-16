// Check environment FIRST before any imports that might cause issues
const isServerless = !!(process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME);

import { readdir, stat } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Hono } from 'hono';
import type { Handler } from 'hono/types';
import updatedFetch from '../src/__create/fetch';

const API_BASENAME = '/api';
const api = new Hono();

// Get API directory based on environment
const getApiDir = async () => {
  // Check if we're in Vercel serverless environment FIRST
  // This prevents ANY filesystem operations in serverless
  if (isServerless) {
    console.log('[route-builder] Serverless environment detected - skipping filesystem scan');
    return null;
  }
  
  // Only do filesystem operations in development
  // Skip if we're in production build
  // @ts-ignore - Vite specific
  if (import.meta.env.PROD) {
    console.log('[route-builder] Production build detected - skipping filesystem scan');
    return null;
  }
  
  try {
    const currentFile = fileURLToPath(new URL(import.meta.url));
    
    // Development: find src/app/api
    let dir = currentFile;
    for (let i = 0; i < 10; i++) {
      const testPath = join(dir, 'src/app/api');
      try {
        const stats = await stat(testPath);
        if (stats.isDirectory()) {
          return testPath;
        }
      } catch {}
      dir = join(dir, '..');
    }
    
    return join(fileURLToPath(new URL('.', import.meta.url)), '../src/app/api');
  } catch (error) {
    console.error('[route-builder] Error in getApiDir:', error);
    return null;
  }
};

let __dirname: string | null;
if (globalThis.fetch) {
  globalThis.fetch = updatedFetch;
}

// Recursively find all route.js files
async function findRouteFiles(dir: string): Promise<string[]> {
  const files = await readdir(dir);
  let routes: string[] = [];

  for (const file of files) {
    try {
      const filePath = join(dir, file);
      const statResult = await stat(filePath);

      if (statResult.isDirectory()) {
        routes = routes.concat(await findRouteFiles(filePath));
      } else if (file === 'route.js') {
        if (filePath === join(__dirname!, 'route.js')) {
          routes.unshift(filePath);
        } else {
          routes.push(filePath);
        }
      }
    } catch (error) {
      console.error(`Error reading file ${file}:`, error);
    }
  }

  return routes;
}

// Helper function to transform file path to Hono route path
function getHonoPath(routeFile: string, apiDir: string): { name: string; pattern: string }[] {
  const relativePath = routeFile.replace(apiDir, '');
  const parts = relativePath.split('/').filter(Boolean);
  const routeParts = parts.slice(0, -1);
  if (routeParts.length === 0) {
    return [{ name: 'root', pattern: '' }];
  }
  const transformedParts = routeParts.map((segment) => {
    const match = segment.match(/^\[(\.{3})?([^\]]+)\]$/);
    if (match) {
      const [_, dots, param] = match;
      return dots === '...'
        ? { name: param, pattern: `:${param}{.+}` }
        : { name: param, pattern: `:${param}` };
    }
    return { name: segment, pattern: segment };
  });
  return transformedParts;
}

// Import and register all routes
async function registerRoutes() {
  // Check environment FIRST before any filesystem operations
  if (isServerless) {
    console.log('[route-builder] Serverless environment detected - skipping route registration');
    return;
  }
  
  __dirname = await getApiDir();
  
  // In production, skip filesystem scanning
  if (__dirname === null) {
    console.log('Production mode: Routes should be pre-registered during build');
    return;
  }
  
  const routeFiles = (
    await findRouteFiles(__dirname).catch((error) => {
      console.error('Error finding route files:', error);
      return [];
    })
  )
    .slice()
    .sort((a, b) => {
      return b.length - a.length;
    });

  api.routes = [];

  for (const routeFile of routeFiles) {
    try {
      const route = await import(/* @vite-ignore */ `${routeFile}?update=${Date.now()}`);

      const methods = ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'];
      for (const method of methods) {
        try {
          if (route[method]) {
            const parts = getHonoPath(routeFile, __dirname);
            const honoPath = `/${parts.map(({ pattern }) => pattern).join('/')}`;
            const handler: Handler = async (c) => {
              const params = c.req.param();
              
              if (params.id && (isNaN(Number(params.id)) || params.id.includes('.'))) {
                return c.json({ error: "Invalid ID parameter" }, 400);
              }
              
              // @ts-ignore - Vite specific
              if (import.meta.env.DEV) {
                const updatedRoute = await import(
                  /* @vite-ignore */ `${routeFile}?update=${Date.now()}`
                );
                return await updatedRoute[method](c.req.raw, { params });
              }
              return await route[method](c.req.raw, { params });
            };
            const methodLowercase = method.toLowerCase();
            switch (methodLowercase) {
              case 'get':
                api.get(honoPath, handler);
                break;
              case 'post':
                api.post(honoPath, handler);
                break;
              case 'put':
                api.put(honoPath, handler);
                break;
              case 'delete':
                api.delete(honoPath, handler);
                break;
              case 'patch':
                api.patch(honoPath, handler);
                break;
              default:
                console.warn(`Unsupported method: ${method}`);
                break;
            }
          }
        } catch (error) {
          console.error(`Error registering route ${routeFile} for method ${method}:`, error);
        }
      }
    } catch (error) {
      console.error(`Error importing route file ${routeFile}:`, error);
    }
  }
}

// Initial route registration - SAMO u development-u
// IMPORTANT: This top-level await will NOT execute in serverless because
// we check isServerless at the very top of the file before any imports
if (!isServerless) {
  await registerRoutes();
} else {
  // In serverless, we skip route registration completely
  // The api object will be empty, which is fine since we're not using Hono API routes
  console.log('[route-builder] Serverless environment: Skipping route registration - api object will be empty');
}

// Hot reload routes in development
// @ts-ignore - Vite specific
if (import.meta.env.DEV && !isServerless) {
  // @ts-ignore - Vite specific
  import.meta.glob('../src/app/api/**/route.js', {
    eager: true,
  });
  // @ts-ignore - Vite specific
  if (import.meta.hot) {
    // @ts-ignore - Vite specific
    import.meta.hot.accept((newSelf) => {
      registerRoutes().catch((err) => {
        console.error('Error reloading routes:', err);
      });
    });
  }
}

export { api, API_BASENAME };