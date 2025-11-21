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
      return null;
    }

    const decoded = await verifyToken(token);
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

/**
 * Require playroom ownership - returns 403 if user is not the owner
 * @param {Request} request - HTTP request
 * @param {number} playroomId - Playroom ID to check ownership for
 * @returns {Promise<Object>} Decoded user data (guaranteed to be owner)
 * @throws {Response} 401 if not authenticated, 403 if not owner, 404 if playroom not found
 */
export async function requirePlayroomOwner(request, playroomId) {
  const authResult = await requireAuth(request);
  
  // If requireAuth returned a Response (error), return it
  if (authResult instanceof Response) {
    return authResult;
  }
  
  const user = authResult;
  
  // Check if playroom exists and user is the owner
  const playroomResult = await sql`
    SELECT user_id, id, name
    FROM playrooms
    WHERE id = ${playroomId}
    LIMIT 1
  `;
  
  if (playroomResult.length === 0) {
    return Response.json(
      { error: 'Playroom not found' },
      { status: 404 }
    );
  }
  
  const playroom = playroomResult[0];
  
  if (playroom.user_id !== user.id) {
    return Response.json(
      { error: 'Forbidden - You must be the playroom owner to perform this action' },
      { status: 403 }
    );
  }
  
  return user;
}

