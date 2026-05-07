import { hasApiKey } from './storage.js';

/**
 * Binds a live character counter to a text input or textarea.
 *
 * @param {HTMLInputElement|HTMLTextAreaElement} inputEl - The input to monitor.
 * @param {HTMLElement} counterEl - Element where the count string is displayed.
 * @param {number} max - The maximum character limit to display.
 */
export function initCharCounter(inputEl, counterEl, max) {
  // Set initial state
  counterEl.textContent = `${inputEl.value.length}/${max}`;

  inputEl.addEventListener('input', () => {
    counterEl.textContent = `${inputEl.value.length}/${max}`;
  });
}

/**
 * Guards the submit button, enabling it only when all required state is present.
 *
 * @param {HTMLButtonElement} submitBtn - The form submission button.
 * @param {Function} getState - Returns { hasKey, hasPrimary, hasSurrounding, hasTitle, hasCoords }.
 * @returns {Function} checkSubmitState — call this whenever relevant state changes.
 */
export function initSubmitGuard(submitBtn, getState) {
  function checkSubmitState() {
    const { hasKey, hasPrimary, hasSurrounding, hasTitle, hasCoords } = getState();

    // FIX: was missing hasCoords — a map pin is required to generate
    if (hasKey && hasPrimary && hasSurrounding && hasTitle && hasCoords) {
      submitBtn.removeAttribute('disabled');
    } else {
      submitBtn.setAttribute('disabled', 'disabled');
    }
  }

  // Run once on init to set correct initial state
  checkSubmitState();

  return checkSubmitState;
}
