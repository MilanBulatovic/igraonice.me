import { apiFetch } from "./api.js";

/**
 * Backward-compatible auth fetch wrapper.
 * Delegates to apiFetch so Authorization is always attached.
 *
 * @param {string|Request} url - Request URL or Request object
 * @param {RequestInit} options - Fetch options
 * @returns {Promise<Response>} Fetch response
 */
export async function authFetch(url, options = {}) {
  return apiFetch(url, options);
}

