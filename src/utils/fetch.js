/**
 * @deprecated Use global fetch instead - it automatically adds auth token
 * This function is kept for backward compatibility
 * 
 * Fetch wrapper that automatically adds Authorization header
 * @param {string} url - Request URL
 * @param {RequestInit} options - Fetch options
 * @returns {Promise<Response>} Fetch response
 */
export async function authFetch(url, options = {}) {
  // Global fetch is now overridden to automatically add auth token
  // So we can just use fetch directly
  return fetch(url, options);
}

