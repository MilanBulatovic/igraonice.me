import { getTokenFromRequest, verifyToken } from '../../../utils/jwt.js';
import sql from './sql.js';

/**
 * Middleware to verify JWT token from Authorization header
 * @param {Request} request - HTTP request
 * @returns {Promise<Object|null>} Decoded user data or null if invalid
 */
export async function verifyAuth(request) {
  try {
    const token = getTokenFromRequest(request);
    
    if (!token) {
      // Log in development to debug
      if (process.env.NODE_ENV === 'development') {
        const authHeader = request.headers.get('Authorization');
        console.warn('[Auth Middleware] No token found. Authorization header:', authHeader ? `${authHeader.substring(0, 20)}...` : 'missing');
      }
      return null;
    }

    const decoded = await verifyToken(token);
    
    // Log in development to debug
    if (process.env.NODE_ENV === 'development') {
      console.log('[Auth Middleware] Token verified successfully for user:', decoded?.email);
    }
    
    return decoded;
  } catch (error) {
    console.error('[Auth Middleware] Error verifying token:', error);
    return null;
  }
}

/**
 * Require authentication - returns 401 if not authenticated
 * @param {Request} request - HTTP request
 * @returns {Promise<Object>} Decoded user data
 * @throws {Response} 401 response if not authenticated
 */
export async function requireAuth(request) {
  const user = await verifyAuth(request);
  
  if (!user) {
    // Return Response directly instead of throwing
    return Response.json(
      { error: 'Unauthorized' },
      { status: 401 }
    );
  }
  
  return user;
}

/**
 * Require admin role - returns 403 if not admin
 * @param {Request} request - HTTP request
 * @returns {Promise<Object>} Decoded user data (guaranteed to be admin)
 * @throws {Response} 401 if not authenticated, 403 if not admin
 */
export async function requireAdmin(request) {
  const authResult = await requireAuth(request);
  
  // If requireAuth returned a Response (error), return it
  if (authResult instanceof Response) {
    return authResult;
  }
  
  const user = authResult;
  
  // Check role from database (more reliable than token)
  const userResult = await sql`
    SELECT COALESCE(au.role, 'user') as role
    FROM auth_users au
    WHERE au.id = ${user.id}
    LIMIT 1
  `;
  
  if (userResult.length === 0 || userResult[0].role !== 'admin') {
    return Response.json(
      { error: 'Forbidden - Admin access required' },
      { status: 403 }
    );
  }
  
  return user;
}

