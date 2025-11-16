import { AsyncLocalStorage } from 'node:async_hooks';
import { randomUUID } from 'node:crypto';
import nodeConsole from 'node:console';
import { skipCSRFCheck } from '@auth/core';
import Credentials from '@auth/core/providers/credentials';
import { authHandler, initAuthConfig } from '@hono/auth-js';
import { Pool, neonConfig } from '@neondatabase/serverless';
import { hash, verify } from 'argon2';
import { Hono } from 'hono';
import { contextStorage } from 'hono/context-storage';
import { cors } from 'hono/cors';
import { proxy } from 'hono/proxy';
import { requestId } from 'hono/request-id';
import { createHonoServer } from 'react-router-hono-server/node';
import { serializeError } from 'serialize-error';
import ws from 'ws';
import NeonAdapter from './adapter';
import { getHTMLForErrorPage } from './get-html-for-error-page';
import { isAuthAction } from './is-auth-action';
// Lazy load route-builder to avoid top-level await in serverless
let API_BASENAME = '/api';
let api: any = null;

// Import upload utility
let uploadFn: ((params: { url?: string; buffer?: Buffer; base64?: string }) => Promise<{ url: string; mimeType: string | null }>) | null = null;
try {
  const uploadModule = await import('../src/app/api/utils/upload.js');
  const rawUpload = uploadModule.upload || uploadModule.default;
  if (rawUpload) {
    // Wrap to match expected signature - upload function accepts optional params
    uploadFn = (params: { url?: string; buffer?: Buffer; base64?: string }) => {
      return rawUpload({ url: params.url, buffer: params.buffer, base64: params.base64 } as any);
    };
  }
} catch (importError) {
  // Will try again on first request
}
neonConfig.webSocketConstructor = ws;

const als = new AsyncLocalStorage<{ requestId: string }>();

for (const method of ['log', 'info', 'warn', 'error', 'debug'] as const) {
  const original = nodeConsole[method].bind(console);

  console[method] = (...args: unknown[]) => {
    const requestId = als.getStore()?.requestId;
    if (requestId) {
      original(`[traceId:${requestId}]`, ...args);
    } else {
      original(...args);
    }
  };
}

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});
const adapter = NeonAdapter(pool);

const app = new Hono();

app.use('*', requestId());

app.use('*', (c, next) => {
  const requestId = c.get('requestId');
  return als.run({ requestId }, () => next());
});

app.use(contextStorage());

app.onError((err, c) => {
  if (c.req.method !== 'GET') {
    return c.json(
      {
        error: 'An error occurred in your app',
        details: serializeError(err),
      },
      500
    );
  }
  return c.html(getHTMLForErrorPage(err), 200);
});

if (process.env.CORS_ORIGINS) {
  app.use(
    '/*',
    cors({
      origin: process.env.CORS_ORIGINS.split(',').map((origin) => origin.trim()),
    })
  );
}

let authConfigHandler: ReturnType<typeof initAuthConfig> | null = null;

if (process.env.AUTH_SECRET) {
  authConfigHandler = initAuthConfig((c) => ({
      secret: process.env.AUTH_SECRET || c.env?.AUTH_SECRET,
      adapter: adapter,
      trustHost: true,
      // Set AUTH_URL if available (required for production)
      ...(process.env.AUTH_URL && { baseURL: process.env.AUTH_URL }),
      pages: {
        signIn: '/account/signin',
        signOut: '/account/logout',
      },
      skipCSRFCheck,
      session: {
        strategy: 'jwt',
        maxAge: 24 * 60 * 60, // 1 day (reduced to prevent large cookies)
      },
      callbacks: {
        async jwt({ token, user }) {
          if (user) {
            token.sub = user.id;
            token.email = user.email ? user.email.substring(0, 100) : null;
            token.name = user.name ? user.name.substring(0, 30) : null;
            token.image = null;
            if ((user as any).role) {
              token.role = String((user as any).role).substring(0, 10);
            }
          }
          return token;
        },
        session({ session, token }) {
          if (token.sub) {
            session.user.id = token.sub;
          }
          if (token.email) {
            session.user.email = token.email as string;
          }
          if (token.name) {
            session.user.name = token.name as string;
          }
          session.user.image = null;
          if (token.role) {
            (session.user as any).role = token.role;
          }
          return session;
        },
      },
      providers: [
        Credentials({
          id: 'credentials-signin',
          name: 'Credentials Sign in',
          credentials: {
            email: {
              label: 'Email',
              type: 'email',
            },
            password: {
              label: 'Password',
              type: 'password',
            },
          },
          authorize: async (credentials) => {
            try {
            const { email, password } = credentials;
            if (!email || !password) {
              return null;
            }
            if (typeof email !== 'string' || typeof password !== 'string') {
              return null;
            }

            // logic to verify if user exists
            const user = await adapter.getUserByEmail(email);
            if (!user) {
              return null;
            }

            const matchingAccount = user.accounts?.find(
              (account) => account.provider === 'credentials'
            );
              
              if (!matchingAccount) {
                return null;
              }

            const accountPassword = matchingAccount?.password;
            if (!accountPassword) {
              return null;
            }

            const isValid = await verify(accountPassword, password);
            if (!isValid) {
              return null;
            }
            
            // Fetch role and image from auth_users table
            let role = 'user'; // default
            let userImage = null;
            try {
              const userResult = await pool.query(
                'SELECT COALESCE(role, \'user\') as role, image FROM auth_users WHERE id = $1',
                [user.id]
              );
              if (userResult.rows.length > 0) {
                role = userResult.rows[0].role || 'user';
                userImage = userResult.rows[0].image || null;
              }
            } catch (error) {
              // If role column doesn't exist, use default 'user'
            }
            
            // return user object with all profile data including role and image
            return {
              ...user,
              role,
              image: userImage || user.image || null,
            };
            } catch (error) {
              throw error;
            }
          },
        }),
        Credentials({
          id: 'credentials-signup',
          name: 'Credentials Sign up',
          credentials: {
            email: {
              label: 'Email',
              type: 'email',
            },
            password: {
              label: 'Password',
              type: 'password',
            },
          },
          authorize: async (credentials) => {
            try {
            const { email, password } = credentials;
            if (!email || !password) {
              return null;
            }
            if (typeof email !== 'string' || typeof password !== 'string') {
              return null;
            }

            // logic to verify if user exists
            const user = await adapter.getUserByEmail(email);
            if (!user) {
              const newUser = await adapter.createUser({
                  id: randomUUID(),
                emailVerified: null,
                email,
              });
                
                const hashedPassword = await hash(password);
              await adapter.linkAccount({
                extraData: {
                    password: hashedPassword,
                },
                type: 'credentials',
                userId: newUser.id,
                providerAccountId: newUser.id,
                provider: 'credentials',
              });
              return newUser;
            }
              return null;
            } catch (error) {
              throw error;
            }
          },
        }),
      ],
    }));
}

// Upload endpoint handler
app.post('/_create/api/upload/', async (c) => {
  try {
    const contentType = c.req.header('content-type') || '';
    const rawRequest = c.req.raw;
    
    
    // Get upload function (try to import if not already loaded)
    if (!uploadFn) {
      try {
        const uploadModule = await import('../src/app/api/utils/upload.js');
        const rawUpload = uploadModule.upload || uploadModule.default;
        if (rawUpload) {
          // Wrap to match expected signature - upload function accepts optional params
          uploadFn = (params: { url?: string; buffer?: Buffer; base64?: string }) => {
            return rawUpload({ url: params.url, buffer: params.buffer, base64: params.base64 } as any);
          };
        } else {
          throw new Error('Upload function not found in module');
        }
      } catch (importError) {
        return c.json({ 
          error: 'Failed to load upload utility',
          message: importError instanceof Error ? importError.message : 'Unknown import error',
          details: process.env.NODE_ENV === 'development' && importError instanceof Error ? importError.stack : undefined
        }, 500);
      }
    }
    
    if (!uploadFn) {
      return c.json({ 
        error: 'Upload utility not available',
        message: 'Upload function could not be loaded'
      }, 500);
    }
    
    // Handle FormData (file upload)
    if (contentType.includes('multipart/form-data')) {
      try {
        const formData = await rawRequest.formData();
        const file = formData.get('file') as File | null;
        
        if (!file) {
          return c.json({ error: 'No file provided' }, 400);
        }
        
        // Convert File to buffer
        const arrayBuffer = await file.arrayBuffer();
        const buffer = Buffer.from(arrayBuffer);
        const result = await uploadFn({ buffer });
        
        if (!result.url) {
          return c.json({ 
            error: 'Upload failed - no URL returned'
          }, 500);
        }
        
        return c.json({
          url: result.url,
          mimeType: result.mimeType || file.type || null,
        });
      } catch (uploadError) {
        return c.json({ 
          error: uploadError instanceof Error ? uploadError.message : 'Upload failed',
          details: process.env.NODE_ENV === 'development' && uploadError instanceof Error ? uploadError.stack : undefined
        }, 500);
      }
    }
    
    // Handle JSON (url or base64)
    if (contentType.includes('application/json')) {
      try {
        const body = await rawRequest.json();
        
        if (body.url) {
          const result = await uploadFn({ url: body.url });
          return c.json({
            url: result.url,
            mimeType: result.mimeType || null,
          });
        }
        
        // Try base64 first, then data field
        const base64Data = body.base64 || body.data;
        if (base64Data) {
          const result = await uploadFn({ base64: base64Data });
          return c.json({
            url: result.url,
            mimeType: result.mimeType || null,
          });
        }
        
        return c.json({ error: 'Missing url or base64 in request body' }, 400);
      } catch (uploadError) {
        return c.json({ 
          error: uploadError instanceof Error ? uploadError.message : 'Upload failed',
          details: process.env.NODE_ENV === 'development' && uploadError instanceof Error ? uploadError.stack : undefined
        }, 500);
      }
    }
    
    // Handle binary/octet-stream (buffer)
    if (contentType.includes('application/octet-stream')) {
      try {
        const arrayBuffer = await rawRequest.arrayBuffer();
        const result = await uploadFn({ buffer: Buffer.from(arrayBuffer) });
        
        return c.json({
          url: result.url,
          mimeType: result.mimeType || null,
        });
      } catch (uploadError) {
        return c.json({ 
          error: uploadError instanceof Error ? uploadError.message : 'Upload failed',
          details: process.env.NODE_ENV === 'development' && uploadError instanceof Error ? uploadError.stack : undefined
        }, 500);
      }
    }
    
    return c.json({ error: 'Unsupported content type', contentType }, 400);
  } catch (error) {
    return c.json(
      { 
        error: 'Upload failed',
        message: error instanceof Error ? error.message : 'Unknown error',
        details: process.env.NODE_ENV === 'development' && error instanceof Error ? error.stack : undefined
      },
      500
    );
  }
});

app.all('/integrations/:path{.+}', async (c, next) => {
  const queryParams = c.req.query();
  const url = `${process.env.NEXT_PUBLIC_CREATE_BASE_URL ?? 'https://www.create.xyz'}/integrations/${c.req.param('path')}${Object.keys(queryParams).length > 0 ? `?${new URLSearchParams(queryParams).toString()}` : ''}`;

  return proxy(url, {
    method: c.req.method,
    body: c.req.raw.body ?? null,
    // @ts-ignore - this key is accepted even if types not aware and is
    // required for streaming integrations
    duplex: 'half',
    redirect: 'manual',
    headers: {
      ...c.req.header(),
      'X-Forwarded-For': process.env.NEXT_PUBLIC_CREATE_HOST,
      'x-createxyz-host': process.env.NEXT_PUBLIC_CREATE_HOST,
      Host: process.env.NEXT_PUBLIC_CREATE_HOST,
      'x-createxyz-project-group-id': process.env.NEXT_PUBLIC_PROJECT_GROUP_ID,
    },
  });
});

if (authConfigHandler) {
  // Apply auth config middleware
  app.use('*', authConfigHandler);
  
  // Explicitly handle CSRF endpoint BEFORE authHandler to avoid 404 errors
  // This must be registered before the catch-all authHandler route
  // Since we're using skipCSRFCheck, we can return an empty token
  app.get('/api/auth/csrf', async (c) => {
    return c.json({ csrfToken: '' }, 200);
  });
  
  // Custom login endpoint (bypasses Auth.js handler)
  // This endpoint returns JWT token in response body
  // Note: Auth.js will handle session cookies automatically if using Auth.js signin flow
  app.post('/api/auth/login', async (c) => {
    try {
      const loginRoute = await import('../src/app/api/auth/login/route.js');
      const response = await loginRoute.POST(c.req.raw);
      return response;
    } catch (error) {
      return c.json(
        { error: "Login failed", message: error instanceof Error ? error.message : 'Unknown error' },
        500
      );
    }
  });

  // Custom signup endpoint - bypasses Auth.js handler
  // This endpoint returns JWT token in response body
  // Note: Auth.js will handle session cookies automatically if using Auth.js signin flow
  app.post('/api/auth/signup', async (c) => {
    try {
      const signupRoute = await import('../src/app/api/auth/signup/route.js');
      const response = await signupRoute.POST(c.req.raw);
      return response;
    } catch (error) {
      return c.json(
        { error: "Signup failed", message: error instanceof Error ? error.message : 'Unknown error' },
        500
      );
    }
  });
  
  // Handle session endpoint explicitly - return empty session since we use JWT tokens, not cookies
  // This prevents errors when SessionProvider tries to fetch session
  app.get('/api/auth/session', async (c) => {
    // Return empty session since we use JWT tokens from localStorage, not session cookies
    return c.json({
      user: null,
      expires: null,
    });
  });
  
  // Then apply auth handler for all other /api/auth/* routes (except /api/auth/login and /api/auth/signup)
  app.all('/api/auth/*', async (c, next) => {
    // Skip Auth.js handler for custom login and signup endpoints - they're handled above
    if ((c.req.path === '/api/auth/login' || c.req.path === '/api/auth/signup') && c.req.method === 'POST') {
      return next();
    }
    
    // Skip session endpoint - it's handled above
    if (c.req.path === '/api/auth/session' && c.req.method === 'GET') {
      return next();
    }
    
    try {
      return await authHandler()(c, next);
    } catch (error) {
      console.error('[Auth Handler] Error:', error);
      
      return c.json(
        { 
          error: 'Auth error',
          message: error instanceof Error ? error.message : 'Unknown error'
        },
        500
      );
    }
  });
}
// Load API routes - use production routes in serverless, dynamic routes in development
if (process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME) {
  // Use static route registration in serverless/production
  const productionRoutes = await import('./production-routes');
  await productionRoutes.registerProductionRoutes();
  API_BASENAME = productionRoutes.API_BASENAME;
  api = productionRoutes.api;
  app.route(API_BASENAME, api);
} else {
  // Use dynamic route registration in development
  const routeBuilder = await import('./route-builder');
  API_BASENAME = routeBuilder.API_BASENAME;
  api = routeBuilder.api;
app.route(API_BASENAME, api);
}

export default await createHonoServer({
  app,
  defaultLogger: false,
});
