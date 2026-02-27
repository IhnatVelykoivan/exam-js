/**
 * @fileoverview app.js — Name/Value Pair Manager
 * @description Manages a list of name/value pairs with add, sort, and delete.
 *
 * Rules:
 *  - Format:  <name> = <value>
 *  - Both name and value must be alphanumeric (a-z, A-Z, 0-9).
 *  - Spaces around the equals-sign are allowed and ignored.
 *  - Sorting is ascending (locale-aware) by name or value.
 *  - Multi-select delete removes all selected items in one click.
 *
 * Okten School JS Exam · Task 1
 */

'use strict';

/* ── Constants ─────────────────────────────────────────────────────────── */

/**
 * Regex that validates the full input string.
 * Captures group 1 = name, group 2 = value.
 * Both must be alphanumeric; spaces around "=" are optional.
 * @type {RegExp}
 */
const PAIR_REGEX = /^([a-zA-Z0-9]+)\s*=\s*([a-zA-Z0-9]+)$/;

/** Duration (ms) before the feedback banner auto-hides. @type {number} */
const MESSAGE_TIMEOUT_MS = 3200;

/* ── Application State ─────────────────────────────────────────────────── */

/**
 * In-memory list of name/value pairs.
 * @type {Array<{name: string, value: string}>}
 */
let pairs = [];

/** Timer ID for the auto-hide message. @type {ReturnType<typeof setTimeout>|null} */
let messageTimer = null;

/* ── DOM References ────────────────────────────────────────────────────── */
// Resolved once after DOMContentLoaded — avoids repeated querySelector calls.

/** @type {HTMLInputElement} */
let pairInput;

/** @type {HTMLSelectElement} */
let pairList;

/** @type {HTMLElement} */
let messageEl;

/** @type {HTMLSpanElement} */
let countBadge;

/* ── Parsing & Validation ──────────────────────────────────────────────── */

/**
 * Parses and validates a raw input string into a name/value pair.
 *
 * @param {string} raw - Raw text entered by the user.
 * @returns {{name: string, value: string}|null} Parsed pair, or null if invalid.
 */
const parsePair = (raw) => {
  const match = raw.trim().match(PAIR_REGEX);
  if (!match) return null;
  return { name: match[1], value: match[2] };
};

/* ── Rendering ─────────────────────────────────────────────────────────── */

/**
 * Re-renders the <select> listbox from the current `pairs` array.
 * Attempts to restore the set of previously selected values so that
 * sorting doesn't unexpectedly clear the user's selection.
 *
 * @param {Set<string>} [selectedTexts=new Set()] - Display texts to re-select.
 * @returns {void}
 */
const renderList = (selectedTexts = new Set()) => {
  pairList.innerHTML = '';

  pairs.forEach(({ name, value }, index) => {
    const displayText = `${name} = ${value}`;
    const option = document.createElement('option');
    option.value = String(index);
    option.textContent = displayText;
    option.selected = selectedTexts.has(displayText);
    pairList.appendChild(option);
  });

  // Keep the count badge in sync.
  countBadge.textContent = `${pairs.length} item${pairs.length !== 1 ? 's' : ''}`;
};

/* ── Feedback ──────────────────────────────────────────────────────────── */

/**
 * Displays a short feedback message and hides it after a timeout.
 *
 * @param {string} text        - Message to show.
 * @param {'error'|'success'} type - Controls styling.
 * @returns {void}
 */
const showMessage = (text, type) => {
  // Cancel any pending hide timer.
  if (messageTimer !== null) {
    clearTimeout(messageTimer);
    messageTimer = null;
  }

  messageEl.textContent = text;
  messageEl.className = `message ${type} visible`;

  messageTimer = setTimeout(() => {
    messageEl.className = 'message';
    messageTimer = null;
  }, MESSAGE_TIMEOUT_MS);
};

/* ── Handlers ──────────────────────────────────────────────────────────── */

/**
 * Validates and appends a new pair from the input field.
 * Shows an error if the format is invalid.
 *
 * @returns {void}
 */
const handleAdd = () => {
  const parsed = parsePair(pairInput.value);

  if (!parsed) {
    showMessage(
      'Invalid format. Use: Name = Value  (alphanumeric characters only)',
      'error'
    );
    pairInput.select();
    return;
  }

  pairs.push(parsed);
  renderList();
  pairInput.value = '';
  pairInput.focus();
  showMessage(`Added: ${parsed.name} = ${parsed.value}`, 'success');
};

/**
 * Sorts `pairs` ascending by the "name" property (locale-aware).
 *
 * @returns {void}
 */
const handleSortByName = () => {
  const selected = getSelectedTexts();
  pairs = [...pairs].sort((a, b) => a.name.localeCompare(b.name));
  renderList(selected);
};

/**
 * Sorts `pairs` ascending by the "value" property (locale-aware).
 *
 * @returns {void}
 */
const handleSortByValue = () => {
  const selected = getSelectedTexts();
  pairs = [...pairs].sort((a, b) => a.value.localeCompare(b.value));
  renderList(selected);
};

/**
 * Deletes all currently selected items from `pairs`.
 * Shows an error if nothing is selected.
 *
 * @returns {void}
 */
const handleDelete = () => {
  const selectedIndices = new Set(
    Array.from(pairList.selectedOptions).map((opt) => Number(opt.value))
  );

  if (selectedIndices.size === 0) {
    showMessage('Select one or more items to delete.', 'error');
    return;
  }

  const count = selectedIndices.size;
  pairs = pairs.filter((_, idx) => !selectedIndices.has(idx));
  renderList();
  showMessage(`Deleted ${count} item${count !== 1 ? 's' : ''}.`, 'success');
};

/* ── Utilities ─────────────────────────────────────────────────────────── */

/**
 * Returns the display-text of all currently selected <option> elements.
 * Used to restore selection after a sort re-render.
 *
 * @returns {Set<string>}
 */
const getSelectedTexts = () =>
  new Set(Array.from(pairList.selectedOptions).map((opt) => opt.textContent));

/* ── Initialisation ────────────────────────────────────────────────────── */

/**
 * Wires up DOM references and event listeners after the document is ready.
 *
 * @returns {void}
 */
const init = () => {
  pairInput  = /** @type {HTMLInputElement}  */ (document.getElementById('pairInput'));
  pairList   = /** @type {HTMLSelectElement} */ (document.getElementById('pairList'));
  messageEl  = /** @type {HTMLElement}       */ (document.getElementById('message'));
  countBadge = /** @type {HTMLSpanElement}   */ (document.getElementById('pairCount'));

  document.getElementById('addBtn')      .addEventListener('click',   handleAdd);
  document.getElementById('sortNameBtn') .addEventListener('click',   handleSortByName);
  document.getElementById('sortValueBtn').addEventListener('click',   handleSortByValue);
  document.getElementById('deleteBtn')   .addEventListener('click',   handleDelete);

  // Allow pressing Enter inside the input field to add a pair.
  pairInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') handleAdd();
  });
};

document.addEventListener('DOMContentLoaded', init);
