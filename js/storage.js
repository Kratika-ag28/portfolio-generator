/**
 * storage.js
 * Utility functions for saving/loading portfolio data to/from LocalStorage.
 */

const STORAGE_KEY = 'portfolioGen_data';
const THEME_KEY   = 'pg_theme';

/**
 * Save the full portfolio data object to LocalStorage.
 * @param {Object} data
 */
function savePortfolioData(data) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    return true;
  } catch (e) {
    console.error('PortfolioGen: Could not save data.', e);
    return false;
  }
}

/**
 * Load portfolio data from LocalStorage.
 * @returns {Object|null}
 */
function loadPortfolioData() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch (e) {
    console.error('PortfolioGen: Could not load data.', e);
    return null;
  }
}

/**
 * Clear all portfolio data from LocalStorage.
 */
function clearPortfolioData() {
  localStorage.removeItem(STORAGE_KEY);
}

/**
 * Apply the saved theme (light/dark) to the document root.
 * Should be called on DOMContentLoaded of every page.
 */
function applySavedTheme() {
  const t = localStorage.getItem(THEME_KEY) || 'light';
  document.documentElement.setAttribute('data-theme', t);
  return t;
}

/**
 * Toggle between light and dark theme and persist choice.
 * @param {HTMLElement} btn – the toggle button element
 */
function toggleTheme(btn) {
  const current = document.documentElement.getAttribute('data-theme');
  const next    = current === 'dark' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', next);
  localStorage.setItem(THEME_KEY, next);
  if (btn) {
    btn.innerHTML = next === 'dark'
      ? '<i class="bi bi-sun-fill"></i>'
      : '<i class="bi bi-moon-fill"></i>';
  }
}
