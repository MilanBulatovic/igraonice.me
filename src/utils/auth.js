import { getUserData, saveUserData, clearUserData } from './userStorage';

const TOKEN_KEY = 'playbnb_auth_token';

/**
 * Get JWT token from localStorage
 * @returns {string|null} Token or null if not found
 */
export function getAuthToken() {
  if (typeof window === 'undefined') {
    return null;
  }
  return localStorage.getItem(TOKEN_KEY);
}

/**
 * Best-effort JWT expiration check.
 * Returns true when token is missing, malformed, or expired.
 *
 * @param {string|null} token
 * @returns {boolean}
 */
export function isTokenExpired(token = getAuthToken()) {
  if (!token || typeof token !== 'string') return true;

  try {
    const parts = token.split('.');
    if (parts.length !== 3) return true;

    const payloadRaw = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const payloadJson = atob(payloadRaw);
    const payload = JSON.parse(payloadJson);
    const exp = Number(payload?.exp);

    if (!Number.isFinite(exp)) return true;
    return Date.now() >= exp * 1000;
  } catch {
    return true;
  }
}

/**
 * Save JWT token to localStorage
 * @param {string} token - JWT token
 */
export function setAuthToken(token) {
  if (typeof window === 'undefined') {
    return;
  }
  localStorage.setItem(TOKEN_KEY, token);
}

/**
 * Remove JWT token from localStorage
 */
export function removeAuthToken() {
  if (typeof window === 'undefined') {
    return;
  }
  localStorage.removeItem(TOKEN_KEY);
}

/**
 * Login with email and password
 * @param {string} email - User email
 * @param {string} password - User password
 * @returns {Promise<Object>} User data and token
 */
export async function login(email, password) {
  const response = await fetch('/api/auth/login', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ email, password }),
  });

  if (!response.ok) {
    let errorData;
    try {
      errorData = await response.json();
    } catch (parseError) {
      // If response is not JSON, use status text
      throw new Error(`Login failed: ${response.status} ${response.statusText}`);
    }
    throw new Error(errorData.error || errorData.message || 'Login failed');
  }

  const data = await response.json();
  
  if (!data.token || !data.user) {
    throw new Error('Invalid response from server');
  }
  
  // Save token to localStorage
  setAuthToken(data.token);
  
  // Save user data to localStorage
  saveUserData(data.user);
  
  return data.user;
}

/**
 * Signup with email and password
 * @param {string} email - User email
 * @param {string} password - User password
 * @param {string} name - User name (optional)
 * @returns {Promise<Object>} User data and token
 */
export async function signup(email, password, name = null) {
  const response = await fetch('/api/auth/signup', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ email, password, name }),
  });

  if (!response.ok) {
    let errorData;
    try {
      errorData = await response.json();
    } catch (parseError) {
      // If response is not JSON, use status text
      throw new Error(`Signup failed: ${response.status} ${response.statusText}`);
    }
    throw new Error(errorData.error || errorData.message || 'Signup failed');
  }

  const data = await response.json();
  
  if (!data.token || !data.user) {
    throw new Error('Invalid response from server');
  }
  
  // Save token to localStorage
  setAuthToken(data.token);
  
  // Save user data to localStorage
  saveUserData(data.user);
  
  return data.user;
}

/**
 * Logout - clear token and user data
 */
export function logout() {
  removeAuthToken();
  clearUserData();
}

/**
 * Get current user from localStorage
 * @returns {Object|null} User data or null if not logged in
 */
export function getCurrentUser() {
  const token = getAuthToken();
  if (!token || isTokenExpired(token)) {
    return null;
  }
  
  const userData = getUserData();
  return userData;
}

/**
 * Check if user is authenticated
 * @returns {boolean} True if token exists
 */
export function isAuthenticated() {
  const token = getAuthToken();
  return !!token && !isTokenExpired(token);
}

/**
 * Get Authorization header value for API requests
 * @returns {string|null} Authorization header value or null
 */
export function getAuthHeader() {
  const token = getAuthToken();
  if (!token || isTokenExpired(token)) {
    return null;
  }
  return `Bearer ${token}`;
}

/**
 * Default export - auth object with all auth functions
 */
const auth = {
  getAuthToken,
  setAuthToken,
  removeAuthToken,
  login,
  signup,
  logout,
  getCurrentUser,
  isAuthenticated,
  isTokenExpired,
  getAuthHeader,
};

export default auth;

