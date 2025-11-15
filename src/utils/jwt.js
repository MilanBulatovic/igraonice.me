import { SignJWT, jwtVerify } from 'jose';

// Get AUTH_SECRET from environment (works in both server and client)
function getAuthSecret() {
  // In Node.js/server environment
  if (typeof process !== 'undefined' && process.env) {
    return process.env.AUTH_SECRET;
  }
  // In browser environment (shouldn't be used, but fallback)
  if (typeof window !== 'undefined' && window.ENV) {
    return window.ENV.AUTH_SECRET;
  }
  return null;
}

/**
 * Sign a JWT token with user data
 * @param {Object} payload - User data to include in token
 * @param {string} payload.id - User ID
 * @param {string} payload.email - User email
 * @param {string} payload.name - User name
 * @param {string} payload.role - User role
 * @returns {Promise<string>} JWT token
 */
export async function signToken(payload) {
  const AUTH_SECRET = getAuthSecret();
  if (!AUTH_SECRET) {
    throw new Error('AUTH_SECRET is not configured');
  }

  // Ensure AUTH_SECRET is a string
  const secretString = String(AUTH_SECRET).trim();
  if (!secretString) {
    throw new Error('AUTH_SECRET is empty or invalid');
  }

  // Convert secret to Uint8Array for jose
  const secret = new TextEncoder().encode(secretString);

  // Create JWT using jose library
  const token = await new SignJWT({
    sub: String(payload.id),
    email: payload.email || null,
    name: payload.name || null,
    role: payload.role || 'user',
    image: null,
  })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('1d')
    .sign(secret);

  return token;
}

/**
 * Verify and decode a JWT token
 * @param {string} token - JWT token to verify
 * @returns {Promise<Object|null>} Decoded token payload or null if invalid
 */
export async function verifyToken(token) {
  const AUTH_SECRET = getAuthSecret();
  if (!AUTH_SECRET) {
    throw new Error('AUTH_SECRET is not configured');
  }

  if (!token) {
    return null;
  }

  try {
    // Convert secret to Uint8Array for jose
    const secret = new TextEncoder().encode(String(AUTH_SECRET));
    
    const { payload: decoded } = await jwtVerify(token, secret);

    if (!decoded || !decoded.sub) {
      return null;
    }

    return {
      id: decoded.sub,
      email: decoded.email,
      name: decoded.name,
      role: decoded.role || 'user',
      image: decoded.image || null,
    };
  } catch (error) {
    console.error('[JWT] Token verification failed:', error);
    return null;
  }
}

/**
 * Extract token from Authorization header
 * @param {Request} request - HTTP request
 * @returns {string|null} Token or null if not found
 */
export function getTokenFromRequest(request) {
  const authHeader = request.headers.get('Authorization');
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return null;
  }
  return authHeader.substring(7); // Remove 'Bearer ' prefix
}
