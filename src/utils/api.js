/**
 * Global API service with automatic authentication
 * Automatically adds Authorization header to all API requests
 */

import { getAuthToken, removeAuthToken } from './auth';
import { clearUserData } from './userStorage';

/**
 * Global fetch wrapper that automatically adds Authorization header
 * Use this instead of native fetch for all API calls
 * 
 * @param {string|Request} input - URL or Request object
 * @param {RequestInit} init - Fetch options
 * @returns {Promise<Response>} Fetch response
 */
export async function apiFetch(input, init = {}) {
  // Get token from localStorage
  const token = getAuthToken();
  
  // Create headers object
  const headers = new Headers(init.headers || {});
  
  // Add Authorization header if token exists
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }
  
  // Ensure Content-Type is set for JSON requests
  if (init.body && typeof init.body === 'object' && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  
  // Merge headers with existing options
  const options = {
    ...init,
    headers,
  };
  
  // Call native fetch
  const response = await fetch(input, options);

  // If token is stale/invalid, clear local auth state so UI stops treating user as logged in.
  if (response.status === 401 && token && typeof window !== 'undefined') {
    removeAuthToken();
    clearUserData();
    window.dispatchEvent(new CustomEvent('user:updated'));
  }

  return response;
}

/**
 * Convenience methods for common HTTP verbs
 */
export const api = {
  /**
   * GET request
   */
  get: (url, options = {}) => {
    return apiFetch(url, {
      ...options,
      method: 'GET',
    });
  },
  
  /**
   * POST request
   */
  post: (url, data, options = {}) => {
    return apiFetch(url, {
      ...options,
      method: 'POST',
      body: typeof data === 'string' ? data : JSON.stringify(data),
    });
  },
  
  /**
   * PUT request
   */
  put: (url, data, options = {}) => {
    return apiFetch(url, {
      ...options,
      method: 'PUT',
      body: typeof data === 'string' ? data : JSON.stringify(data),
    });
  },
  
  /**
   * PATCH request
   */
  patch: (url, data, options = {}) => {
    return apiFetch(url, {
      ...options,
      method: 'PATCH',
      body: typeof data === 'string' ? data : JSON.stringify(data),
    });
  },
  
  /**
   * DELETE request
   */
  delete: (url, options = {}) => {
    return apiFetch(url, {
      ...options,
      method: 'DELETE',
    });
  },
};

// Export default for convenience
export default apiFetch;

