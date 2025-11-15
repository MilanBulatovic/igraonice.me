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
  if (!token) {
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
  return !!getAuthToken();
}

/**
 * Get Authorization header value for API requests
 * @returns {string|null} Authorization header value or null
 */
export function getAuthHeader() {
  const token = getAuthToken();
  if (!token) {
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
  getAuthHeader,
};

export default auth;

