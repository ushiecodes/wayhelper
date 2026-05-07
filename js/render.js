import { DESC_LIMIT } from './config.js';

/**
 * Reveals the results section and populates it with the parsed API response.
 *
 * Expected shape of `data`:
 * {
 *   description: string,
 *   characterCount: number,
 *   tag1: string, tag1Category: string,
 *   tag2: string, tag2Category: string,
 *   tag3: string, tag3Category: string,
 *   warnings: string[]
 * }
 *
 * @param {Object} data
 */
export function showResults(data) {
  const resultsSection = document.getElementById('results-section');
  // FIX: was classList.remove('hidden') — results.css uses .visible to show
  resultsSection.classList.add('visible');

  // Description
  document.getElementById('result-description').textContent = data.description;

  // Character count indicator
  const charCountEl = document.getElementById('result-char-count');
  const count = data.characterCount ?? (data.description ? data.description.length : 0);
  charCountEl.textContent = `${count} / 256 characters`;
  charCountEl.classList.remove('under', 'over');
  if (count < DESC_LIMIT) {
    charCountEl.classList.add('under');
  } else {
    charCountEl.classList.add('over');
  }

  // Tags
  const tagsContainer = document.getElementById('result-tags');
  tagsContainer.innerHTML = '';

  const tagPairs = [
    { tag: data.tag1, category: data.tag1Category },
    { tag: data.tag2, category: data.tag2Category },
    { tag: data.tag3, category: data.tag3Category },
  ];

  tagPairs.forEach(({ tag, category }) => {
    if (!tag) return;
    const pill = document.createElement('div');
    pill.className = 'tag-pill';
    pill.textContent = category ? `${category} → ${tag}` : tag;
    tagsContainer.appendChild(pill);
  });

  // Warnings card
  const warningsCard = document.getElementById('warnings-card');
  const warningsList = document.getElementById('warnings-list');
  warningsList.innerHTML = '';

  if (data.warnings && data.warnings.length > 0) {
    warningsCard.classList.add('visible');
    data.warnings.forEach((warning) => {
      const item = document.createElement('div');
      item.className = 'warning-row';
      item.textContent = warning;
      warningsList.appendChild(item);
    });
  } else {
    warningsCard.classList.remove('visible');
  }

  // FIX: reveal "Start New Session" button after results are shown
  const newSessionArea = document.getElementById('new-session-area');
  if (newSessionArea) newSessionArea.style.display = '';
}

/**
 * Displays an error message.
 * @param {string} message
 */
export function showError(message) {
  const el = document.getElementById('error-display');
  el.textContent = message;
  // FIX: was classList.remove('hidden') — CSS uses .visible to show
  el.classList.add('visible');
}

/**
 * Clears and hides the error display.
 */
export function clearError() {
  const el = document.getElementById('error-display');
  el.textContent = '';
  // FIX: was classList.add('hidden') — CSS uses .visible to show/hide
  el.classList.remove('visible');
}

/**
 * Hides the results section.
 */
export function hideResults() {
  // FIX: was classList.add('hidden') — results.css uses .visible
  document.getElementById('results-section').classList.remove('visible');
}

/**
 * Shows a transient toast notification.
 * @param {string} message
 * @param {number} durationMs
 */
export function showToast(message, durationMs) {
  let toast = document.getElementById('toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'toast';
    // FIX: was missing class='toast' — CSS targets .toast, not #toast
    toast.className = 'toast';
    document.body.appendChild(toast);
  }
  toast.textContent = message;
  toast.classList.remove('hiding');
  toast.style.opacity = '';
  clearTimeout(toast._hideTimer);
  toast._hideTimer = setTimeout(() => {
    toast.classList.add('hiding');
  }, durationMs);
}

/**
 * Wires a copy button so clicking it writes textToCopy to the clipboard.
 * Replaces the element with a clone to remove any previously bound listeners.
 *
 * @param {HTMLElement} btnEl
 * @param {string} textToCopy
 */
export function setCopyButton(btnEl, textToCopy) {
  const clone = btnEl.cloneNode(true);
  btnEl.parentNode.replaceChild(clone, btnEl);
  clone.addEventListener('click', () => {
    navigator.clipboard.writeText(textToCopy).then(() => {
      showToast('Copied!', 2000);
    });
  });
}

/**
 * Toggles the loading state of the submit button and associated inputs.
 *
 * @param {boolean} isLoading
 * @param {HTMLButtonElement} submitBtn
 * @param {HTMLElement[]} allInputs
 */
export function setLoadingState(isLoading, submitBtn, allInputs) {
  // Find or create spinner inside submit button
  let spinner = submitBtn.querySelector('.btn-spinner');
  if (!spinner) {
    spinner = document.createElement('span');
    spinner.className = 'btn-spinner';
    submitBtn.appendChild(spinner);
  }

  if (isLoading) {
    submitBtn.disabled = true;

    // Update text node without removing the spinner element
    const textNode = Array.from(submitBtn.childNodes).find((n) => n.nodeType === Node.TEXT_NODE);
    if (textNode) {
      textNode.textContent = 'Analyzing...';
    } else {
      submitBtn.insertBefore(document.createTextNode('Analyzing...'), spinner);
    }

    spinner.style.display = '';

    allInputs.forEach((el) => {
      el.disabled = true;
    });
  } else {
    submitBtn.disabled = false;

    const textNode = Array.from(submitBtn.childNodes).find((n) => n.nodeType === Node.TEXT_NODE);
    if (textNode) {
      textNode.textContent = 'Generate Nomination ✦';
    } else {
      submitBtn.insertBefore(document.createTextNode('Generate Nomination ✦'), spinner);
    }

    spinner.style.display = 'none';

    allInputs.forEach((el) => {
      el.disabled = false;
    });
  }
}
