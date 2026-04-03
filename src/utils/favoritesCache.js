/**
 * Favorites Cache Utility
 * Caches user favorites in localStorage to persist across page refreshes
 */

const CACHE_KEY = 'playbnb_favorites_cache';
const CACHE_VERSION = '1.0';
const CACHE_EXPIRY = 24 * 60 * 60 * 1000; // 24 hours

/**
 * Get cached favorites
 * @param {string} userId - User ID to get cache for
 * @returns {Set<number>|null} - Cached favorites set or null
 */
export function getFavoritesCache(userId) {
  try {
    if (!userId || typeof window === 'undefined') {
      return null;
    }

    const cacheData = localStorage.getItem(CACHE_KEY);
    if (!cacheData) {
      return null;
    }

    const parsed = JSON.parse(cacheData);
    
    // Isti korisnik bez obzira na string vs number (npr. JWT sub vs DB id)
    if (String(parsed.userId) !== String(userId)) {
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

    // Convert array back to Set
    return new Set(parsed.favorites || []);
  } catch (error) {
    console.error('Error reading favorites cache:', error);
    return null;
  }
}

/**
 * Save favorites to cache
 * @param {string} userId - User ID
 * @param {Set<number>} favorites - Favorites set to cache
 */
export function setFavoritesCache(userId, favorites) {
  try {
    if (!userId || typeof window === 'undefined') {
      return;
    }

    // Convert Set to array for storage
    const favoritesArray = Array.from(favorites || []);

    const cacheData = {
      userId: String(userId),
      favorites: favoritesArray,
      timestamp: Date.now(),
      version: CACHE_VERSION,
    };

    localStorage.setItem(CACHE_KEY, JSON.stringify(cacheData));
  } catch (error) {
    console.error('Error saving favorites cache:', error);
  }
}

/**
 * Clear favorites cache
 * @param {string} userId - Optional user ID to clear cache for specific user
 */
export function clearFavoritesCache(userId = null) {
  try {
    if (typeof window === 'undefined') {
      return;
    }

    if (userId) {
      // Only clear if it's for this user
      const cacheData = localStorage.getItem(CACHE_KEY);
      if (cacheData) {
        const parsed = JSON.parse(cacheData);
        if (String(parsed.userId) === String(userId)) {
          localStorage.removeItem(CACHE_KEY);
        }
      }
    } else {
      // Clear all favorites cache
      localStorage.removeItem(CACHE_KEY);
    }
  } catch (error) {
    console.error('Error clearing favorites cache:', error);
  }
}

/**
 * Check if cache exists and is valid
 * @param {string} userId - User ID
 * @returns {boolean} - True if cache exists and is valid
 */
export function hasValidFavoritesCache(userId) {
  return getFavoritesCache(userId) !== null;
}

