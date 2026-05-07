import { STORAGE_KEY } from './config.js';

/**
 * Reads the stored API key from localStorage.
 * @returns {string} The stored key, or empty string if not set.
 */
export function getApiKey() {
  return localStorage.getItem(STORAGE_KEY) || '';
}

/**
 * Trims and writes the API key to localStorage.
 * @param {string} key
 */
export function setApiKey(key) {
  localStorage.setItem(STORAGE_KEY, key.trim());
}

/**
 * Returns true if a non-empty API key is stored.
 * @returns {boolean}
 */
export function hasApiKey() {
  return getApiKey().length > 0;
}
