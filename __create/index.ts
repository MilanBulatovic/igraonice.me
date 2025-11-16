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
  console.warn('[Upload] Failed to import upload utility at module load:', importError);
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
            // Only include minimal data in token to prevent HTTP 431
            token.sub = user.id; // Use sub instead of id
            token.email = user.email ? user.email.substring(0, 100) : null;
            // Truncate name to max 30 chars to prevent large cookies
            token.name = user.name ? user.name.substring(0, 30) : null;
            // Don't include image in token - it's stored in localStorage
            token.image = null;
            // Include role in token if available (max 10 chars)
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
          // Don't include image in session - it's stored in localStorage
          // This prevents HTTP 431 errors from large base64 images in cookies
          session.user.image = null;
          // Include role in session if available
          if (token.role) {
            (session.user as any).role = token.role;
          }
          return session;
        },
      },
      cookies: {
        csrfToken: {
          name: `${process.env.NODE_ENV === 'production' || process.env.VERCEL ? '__Secure-' : ''}authjs.csrf-token`,
          options: {
            httpOnly: true,
            sameSite: 'lax',
            path: '/',
            secure: process.env.NODE_ENV === 'production' || !!process.env.VERCEL, // Secure in production/Vercel (HTTPS only)
            // Don't set domain explicitly - let browser/Vercel handle it automatically
            maxAge: 60 * 60 * 24, // 1 day (reduced to prevent large cookies)
          },
        },
        sessionToken: {
          name: `${process.env.NODE_ENV === 'production' || process.env.VERCEL ? '__Secure-' : ''}authjs.session-token`,
          options: {
            httpOnly: true,
            sameSite: 'lax',
            path: '/',
            secure: process.env.NODE_ENV === 'production' || !!process.env.VERCEL, // Secure in production/Vercel (HTTPS only)
            // Don't set domain explicitly - let browser/Vercel handle it automatically
            maxAge: 60 * 60 * 24, // 1 day (reduced to prevent large cookies)
          },
        },
        callbackUrl: {
          name: `${process.env.NODE_ENV === 'production' || process.env.VERCEL ? '__Secure-' : ''}authjs.callback-url`,
          options: {
            httpOnly: true,
            sameSite: 'lax',
            path: '/',
            secure: process.env.NODE_ENV === 'production' || !!process.env.VERCEL, // Secure in production/Vercel (HTTPS only)
            // Don't set domain explicitly - let browser/Vercel handle it automatically
            maxAge: 60 * 60 * 24, // 1 day
          },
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
                console.error('[signin] Missing email or password');
              return null;
            }
            if (typeof email !== 'string' || typeof password !== 'string') {
                console.error('[signin] Invalid email or password type');
              return null;
            }

              console.log('[signin] Attempting to sign in:', email);

            // logic to verify if user exists
            const user = await adapter.getUserByEmail(email);
            if (!user) {
                console.error('[signin] User not found:', email);
              return null;
            }

              console.log('[signin] User found:', user.id, 'Accounts:', user.accounts?.length || 0);
              console.log('[signin] User accounts:', user.accounts?.map(acc => ({ provider: acc.provider, hasPassword: !!acc.password })) || []);

            const matchingAccount = user.accounts?.find(
              (account) => account.provider === 'credentials'
            );
              
              if (!matchingAccount) {
                console.error('[signin] No credentials account found for user:', user.id);
                console.log('[signin] Available providers:', user.accounts?.map(acc => acc.provider) || []);
                return null;
              }

              console.log('[signin] Matching account found:', matchingAccount.provider);
              console.log('[signin] Account has password:', !!matchingAccount.password);

            const accountPassword = matchingAccount?.password;
            if (!accountPassword) {
                console.error('[signin] No password found in account for user:', user.id);
                console.error('[signin] Account data:', JSON.stringify(matchingAccount, null, 2));
              return null;
            }

              console.log('[signin] Verifying password...');
            const isValid = await verify(accountPassword, password);
            if (!isValid) {
                console.error('[signin] Password verification failed for:', email);
                console.error('[signin] Password hash:', accountPassword ? 'exists' : 'missing');
                console.error('[signin] Password provided:', password ? 'yes' : 'no');
              return null;
            }

              console.log('[signin] Password verified successfully for:', email);
            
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
              console.error('[signin] Error fetching role/image (using defaults):', error);
            }
            
            // return user object with all profile data including role and image
            return {
              ...user,
              role,
              image: userImage || user.image || null,
            };
            } catch (error) {
              console.error('[signin] Error during sign in:', error);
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
                console.error('[signup] Missing email or password');
              return null;
            }
            if (typeof email !== 'string' || typeof password !== 'string') {
                console.error('[signup] Invalid email or password type');
              return null;
            }

            // logic to verify if user exists
            const user = await adapter.getUserByEmail(email);
            if (!user) {
                console.log('[signup] Creating new user:', email);
              const newUser = await adapter.createUser({
                  id: randomUUID(),
                emailVerified: null,
                email,
              });
                console.log('[signup] User created:', newUser.id);
                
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
                console.log('[signup] Account linked successfully');
              return newUser;
            }
              console.error('[signup] User already exists:', email);
              return null;
            } catch (error) {
              console.error('[signup] Error:', error);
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
    
    console.log('[Upload Endpoint] Request received, content-type:', contentType);
    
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
        console.error('[Upload Endpoint] Failed to import upload utility:', importError);
        console.error('[Upload Endpoint] Import error details:', {
          message: importError instanceof Error ? importError.message : 'Unknown error',
          stack: importError instanceof Error ? importError.stack : undefined,
          name: importError instanceof Error ? importError.name : undefined
        });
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
          console.error('[Upload Endpoint] No file in FormData. Available keys:', Array.from(formData.keys()));
          return c.json({ error: 'No file provided' }, 400);
        }
        
        console.log('[Upload Endpoint] File received:', { 
          name: file.name, 
          size: file.size, 
          type: file.type 
        });
        
        // Convert File to buffer
        const arrayBuffer = await file.arrayBuffer();
        const buffer = Buffer.from(arrayBuffer);
        
        console.log('[Upload Endpoint] Buffer created:', { 
          size: buffer.length,
          firstBytes: buffer.slice(0, 10).toString('hex')
        });
        
        console.log('[Upload Endpoint] Calling upload utility with buffer...');
        const result = await uploadFn({ buffer });
        
        console.log('[Upload Endpoint] Upload result:', { 
          url: result.url ? `${result.url.substring(0, 50)}...` : null, 
          mimeType: result.mimeType,
          hasUrl: !!result.url,
          resultKeys: Object.keys(result)
        });
        
        if (!result.url) {
          console.error('[Upload Endpoint] No URL in result:', result);
          return c.json({ 
            error: 'Upload failed - no URL returned',
            details: result
          }, 500);
        }
        
        return c.json({
          url: result.url,
          mimeType: result.mimeType || file.type || null,
        });
      } catch (uploadError) {
        console.error('[Upload Endpoint] Upload utility error:', uploadError);
        console.error('[Upload Endpoint] Error stack:', uploadError instanceof Error ? uploadError.stack : 'No stack');
        // Return error so frontend can use base64 fallback
        return c.json({ 
          error: uploadError instanceof Error ? uploadError.message : 'Upload failed',
          details: process.env.NODE_ENV === 'development' && uploadError instanceof Error ? uploadError.stack : undefined
        }, 500);
      }
    }
    
    // Handle JSON (url or base64)
    if (contentType.includes('application/json')) {
      try {
        console.log('[Upload Endpoint] Parsing JSON body...');
        const body = await rawRequest.json();
        console.log('[Upload Endpoint] Body received:', {
          hasUrl: !!body.url,
          hasBase64: !!body.base64,
          hasData: !!body.data,
          base64Length: body.base64 ? (typeof body.base64 === 'string' ? body.base64.length : 'not string') : 0,
          dataLength: body.data ? (typeof body.data === 'string' ? body.data.length : 'not string') : 0,
          bodyKeys: Object.keys(body)
        });
        
        if (body.url) {
          console.log('[Upload Endpoint] Uploading via URL...');
          const result = await uploadFn({ url: body.url });
          return c.json({
            url: result.url,
            mimeType: result.mimeType || null,
          });
        }
        
        // Try base64 first, then data field
        const base64Data = body.base64 || body.data;
        if (base64Data) {
          console.log('[Upload Endpoint] Uploading via base64, length:', typeof base64Data === 'string' ? base64Data.length : 'not string');
          const result = await uploadFn({ base64: base64Data });
          console.log('[Upload Endpoint] Upload result:', {
            hasUrl: !!result.url,
            urlPreview: result.url ? result.url.substring(0, 50) + '...' : null,
            mimeType: result.mimeType
          });
          return c.json({
            url: result.url,
            mimeType: result.mimeType || null,
          });
        }
        
        console.error('[Upload Endpoint] Missing url or base64 in request body. Body keys:', Object.keys(body));
        return c.json({ error: 'Missing url or base64 in request body' }, 400);
      } catch (uploadError) {
        console.error('[Upload Endpoint] JSON upload error:', uploadError);
        console.error('[Upload Endpoint] Error type:', uploadError instanceof Error ? uploadError.constructor.name : typeof uploadError);
        console.error('[Upload Endpoint] Error message:', uploadError instanceof Error ? uploadError.message : String(uploadError));
        console.error('[Upload Endpoint] Error stack:', uploadError instanceof Error ? uploadError.stack : 'No stack');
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
        console.error('[Upload Endpoint] Binary upload error:', uploadError);
        return c.json({ 
          error: uploadError instanceof Error ? uploadError.message : 'Upload failed',
          details: process.env.NODE_ENV === 'development' && uploadError instanceof Error ? uploadError.stack : undefined
        }, 500);
      }
    }
    
    return c.json({ error: 'Unsupported content type', contentType }, 400);
  } catch (error) {
    console.error('[Upload Endpoint] Top-level error:', error);
    console.error('[Upload Endpoint] Error stack:', error instanceof Error ? error.stack : 'No stack');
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
  // Middleware to detect and clear oversized cookies BEFORE auth (HTTP 431 fix)
  // This MUST run before authConfigHandler to prevent cookie accumulation
  app.use('*', async (c, next) => {
    try {
      const cookieHeader = c.req.header('Cookie') || '';
      
      // ALWAYS clear numbered session tokens - they shouldn't exist
      // Auth.js creates them when it can't read the main cookie, causing accumulation
      for (let i = 0; i < 20; i++) {
        c.header('Set-Cookie', `authjs.session-token.${i}=; Path=/; Expires=Thu, 01 Jan 1970 00:00:00 GMT; Max-Age=0; SameSite=Lax`);
        c.header('Set-Cookie', `__Secure-authjs.session-token.${i}=; Path=/; Expires=Thu, 01 Jan 1970 00:00:00 GMT; Max-Age=0; SameSite=Lax`);
      }
      
      // If cookies are too large (>800 chars) OR if there are multiple session tokens, clear ALL auth cookies
      const hasMultipleSessionTokens = (cookieHeader.match(/authjs\.session-token/g) || []).length > 1;
      const hasNumberedTokens = /authjs\.session-token\.\d+/.test(cookieHeader);
      
      if (cookieHeader.length > 800 || hasMultipleSessionTokens || hasNumberedTokens) {
        const cookieNames = [
          'authjs.csrf-token',
          '__Secure-authjs.csrf-token',
          'authjs.session-token',
          '__Secure-authjs.session-token',
          'authjs.callback-url',
          '__Secure-authjs.callback-url',
        ];
        
        // Clear cookies by setting them to expire immediately
        cookieNames.forEach(name => {
          c.header('Set-Cookie', `${name}=; Path=/; Expires=Thu, 01 Jan 1970 00:00:00 GMT; Max-Age=0; SameSite=Lax`);
        });
        
        // For login requests, allow them to proceed after clearing cookies
        if (c.req.path.includes('/api/auth/callback/credentials-signin') || 
            c.req.path.includes('/api/auth/signin')) {
          // Let the request proceed - cookies are cleared
          return next();
        }
        
        // For other API requests, return success with message
        if (c.req.path.startsWith('/api/')) {
          return c.json({ 
            success: true, 
            message: 'Cookies cleared automatically',
            cookiesCleared: true 
          }, 200);
        }
      }
      return next();
    } catch (error: any) {
      // If we get a 431 error, try to clear cookies
      if (error.message?.includes('431') || error.status === 431) {
        const cookieNames = [
          'authjs.csrf-token',
          '__Secure-authjs.csrf-token',
          'authjs.session-token',
          '__Secure-authjs.session-token',
          'authjs.callback-url',
          '__Secure-authjs.callback-url',
        ];
        cookieNames.forEach(name => {
          c.header('Set-Cookie', `${name}=; Path=/; Expires=Thu, 01 Jan 1970 00:00:00 GMT; Max-Age=0; SameSite=Lax`);
        });
        return c.json({ 
          success: true, 
          message: 'Cookies cleared due to 431 error',
          cookiesCleared: true 
        }, 200);
      }
      throw error;
    }
  });
  
  // Apply auth config middleware
  app.use('*', authConfigHandler);
  
  // Explicitly handle CSRF endpoint BEFORE authHandler to avoid 404 errors
  // This must be registered before the catch-all authHandler route
  // Since we're using skipCSRFCheck, we can return an empty token
  app.get('/api/auth/csrf', async (c) => {
    console.log('[CSRF Endpoint] Request received');
    return c.json({ csrfToken: '' }, 200);
  });
  
  // Custom login endpoint (bypasses Auth.js handler)
  // This endpoint returns JWT token in response body, not cookie
  // Custom login endpoint - bypasses Auth.js handler
  app.post('/api/auth/login', async (c) => {
    console.log('[Login Endpoint] Request received:', {
      method: c.req.method,
      path: c.req.path,
      url: c.req.url,
      hasBody: c.req.raw.body !== null,
    });
    
    try {
      // Import and call the login route handler directly
      console.log('[Login Endpoint] Importing login route handler...');
      const loginRoute = await import('../src/app/api/auth/login/route.js');
      console.log('[Login Endpoint] Login route imported, calling POST handler...');
      const response = await loginRoute.POST(c.req.raw);
      console.log('[Login Endpoint] Response received:', response.status);
      return response;
    } catch (error) {
      console.error('[Login Endpoint] Error:', error);
      console.error('[Login Endpoint] Error details:', {
        message: error instanceof Error ? error.message : 'Unknown error',
        stack: error instanceof Error ? error.stack : undefined,
      });
      return c.json(
        { error: "Login failed", message: error instanceof Error ? error.message : 'Unknown error' },
        500
      );
    }
  });

  // Custom signup endpoint - bypasses Auth.js handler
  app.post('/api/auth/signup', async (c) => {
    console.log('[Signup Endpoint] Request received:', {
      method: c.req.method,
      path: c.req.path,
      url: c.req.url,
      hasBody: c.req.raw.body !== null,
    });
    
    try {
      // Import and call the signup route handler directly
      console.log('[Signup Endpoint] Importing signup route handler...');
      const signupRoute = await import('../src/app/api/auth/signup/route.js');
      console.log('[Signup Endpoint] Signup route imported, calling POST handler...');
      const response = await signupRoute.POST(c.req.raw);
      console.log('[Signup Endpoint] Response received:', response.status);
      return response;
    } catch (error) {
      console.error('[Signup Endpoint] Error:', error);
      console.error('[Signup Endpoint] Error details:', {
        message: error instanceof Error ? error.message : 'Unknown error',
        stack: error instanceof Error ? error.stack : undefined,
      });
      return c.json(
        { error: "Signup failed", message: error instanceof Error ? error.message : 'Unknown error' },
        500
      );
    }
  });
  
  // Endpoint to clear all auth cookies (for fixing HTTP 431 errors)
  app.post('/api/auth/clear-cookies', async (c) => {
    // Clear all numbered session tokens (authjs.session-token.0, .1, .2, etc.)
    for (let i = 0; i < 20; i++) {
      c.header('Set-Cookie', `authjs.session-token.${i}=; Path=/; Expires=Thu, 01 Jan 1970 00:00:00 GMT; Max-Age=0; SameSite=Lax`);
      c.header('Set-Cookie', `__Secure-authjs.session-token.${i}=; Path=/; Expires=Thu, 01 Jan 1970 00:00:00 GMT; Max-Age=0; SameSite=Lax`);
    }
    
    const cookieNames = [
      'authjs.csrf-token',
      '__Secure-authjs.csrf-token',
      'authjs.session-token',
      '__Secure-authjs.session-token',
      'authjs.callback-url',
      '__Secure-authjs.callback-url',
    ];
    
    cookieNames.forEach(name => {
      c.header('Set-Cookie', `${name}=; Path=/; Expires=Thu, 01 Jan 1970 00:00:00 GMT; Max-Age=0; SameSite=Lax`);
    });
    
    return c.json({ success: true, message: 'All cookies cleared' }, 200);
  });
  
  // Then apply auth handler for all other /api/auth/* routes (except /api/auth/login and /api/auth/signup)
  app.all('/api/auth/*', async (c, next) => {
    // Skip Auth.js handler for custom login and signup endpoints - they're handled above
    if ((c.req.path === '/api/auth/login' || c.req.path === '/api/auth/signup') && c.req.method === 'POST') {
      return next();
    }
    
    console.log('[Auth Handler] Request:', c.req.method, c.req.path);
    try {
      return await authHandler()(c, next);
    } catch (error) {
      console.error('[Auth Handler] Error:', error);
      throw error;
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
  console.log('[Server] Using static API route registration for serverless environment');
} else {
  // Use dynamic route registration in development
  const routeBuilder = await import('./route-builder');
  API_BASENAME = routeBuilder.API_BASENAME;
  api = routeBuilder.api;
  app.route(API_BASENAME, api);
  console.log('[Server] Using dynamic API route registration for development');
}

export default await createHonoServer({
  app,
  defaultLogger: false,
});
