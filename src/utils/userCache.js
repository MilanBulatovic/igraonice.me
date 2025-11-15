/**
 * User Cache Utility
 * Caches user profile data in localStorage to avoid unnecessary API calls
 */

const CACHE_KEY = 'playbnb_user_cache';
const CACHE_VERSION = '1.0';
const CACHE_EXPIRY = 24 * 60 * 60 * 1000; // 24 hours

/**
 * Get cached user data
 * @param {string} userId - User ID to get cache for
 * @returns {object|null} - Cached user data or null
 */
export function getUserCache(userId) {
  try {
    if (!userId || typeof window === 'undefined') {
      return null;
    }

    const cacheData = localStorage.getItem(CACHE_KEY);
    if (!cacheData) {
      return null;
    }

    const parsed = JSON.parse(cacheData);
    
    // Check if cache is for current user
    if (parsed.userId !== userId) {
      return null;
    }

    // Check if cache is expired
    const now = Date.now();
    if (now - parsed.timestamp > CACHE_EXPIRY) {
      // Cache expired, remove it
      localStorage.removeItem(CACHE_KEY);
      return null;
    }

    // Check cache version
    if (parsed.version !== CACHE_VERSION) {
      localStorage.removeItem(CACHE_KEY);
      return null;
    }

    return parsed.user;
  } catch (error) {
    console.error('Error reading user cache:', error);
    return null;
  }
}

/**
 * Save user data to cache
 * @param {string} userId - User ID
 * @param {object} userData - User data to cache
 */
export function setUserCache(userId, userData) {
  try {
    if (!userId || !userData || typeof window === 'undefined') {
      return;
    }

    const cacheData = {
      userId,
      user: userData,
      timestamp: Date.now(),
      version: CACHE_VERSION,
    };

    localStorage.setItem(CACHE_KEY, JSON.stringify(cacheData));
  } catch (error) {
    console.error('Error saving user cache:', error);
  }
}

/**
 * Clear user cache
 * @param {string} userId - Optional user ID to clear cache for specific user
 */
export function clearUserCache(userId = null) {
  try {
    if (typeof window === 'undefined') {
      return;
    }

    if (userId) {
      // Only clear if it's for this user
      const cacheData = localStorage.getItem(CACHE_KEY);
      if (cacheData) {
        const parsed = JSON.parse(cacheData);
        if (parsed.userId === userId) {
          localStorage.removeItem(CACHE_KEY);
        }
      }
    } else {
      // Clear all user cache
      localStorage.removeItem(CACHE_KEY);
    }
  } catch (error) {
    console.error('Error clearing user cache:', error);
  }
}

/**
 * Check if cache exists and is valid
 * @param {string} userId - User ID
 * @returns {boolean} - True if cache exists and is valid
 */
export function hasValidCache(userId) {
  return getUserCache(userId) !== null;
}

