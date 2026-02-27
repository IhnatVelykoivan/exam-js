/**
 * @fileoverview index.js — Users list page
 * @description Fetches all users from JSONPlaceholder and renders them
 *   in a 2-column grid. Each card shows the user's ID and name and
 *   links to user-details.html?id=<userId>.
 *
 * Okten School JS Exam · Task 2
 */

'use strict';

/** Base URL for the JSONPlaceholder REST API. @type {string} */
const API_BASE = 'https://jsonplaceholder.typicode.com';

/* ── Data Fetching ─────────────────────────────────────────────────────── */

/**
 * Fetches the full list of users from the API.
 *
 * @returns {Promise<Array<Object>>} Resolves to an array of user objects.
 * @throws {Error} If the network response is not ok.
 */
const fetchUsers = async () => {
  const response = await fetch(`${API_BASE}/users`);
  if (!response.ok) {
    throw new Error(`Could not load users (HTTP ${response.status})`);
  }
  return response.json();
};

/* ── DOM Builders ──────────────────────────────────────────────────────── */

/**
 * Builds a loading placeholder element that spans the full grid width.
 *
 * @returns {HTMLDivElement}
 */
const createLoadingEl = () => {
  const el = document.createElement('div');
  el.className = 'loading';
  el.innerHTML = 'Loading users… <div class="spinner"></div>';
  return el;
};

/**
 * Builds an error placeholder element.
 *
 * @param {string} message - Human-readable error description.
 * @returns {HTMLDivElement}
 */
const createErrorEl = (message) => {
  const el = document.createElement('div');
  el.className = 'error';
  el.textContent = `Error: ${message}`;
  return el;
};

/**
 * Builds a user card element for one user.
 *
 * @param {{id: number, name: string}} user - User data from the API.
 * @returns {HTMLElement} <article> card element.
 */
const createUserCard = (user) => {
  const card = document.createElement('article');
  card.className = 'user-card';

  // Using innerHTML is safe here because all values come from
  // the trusted JSONPlaceholder API (numeric id, text name).
  card.innerHTML = `
    <div class="user-card-info">
      <span class="user-id">#${user.id}</span>
      <h2 class="user-name">${user.name}</h2>
    </div>
    <a
      href="user-details.html?id=${user.id}"
      class="details-btn"
      aria-label="View full details for ${user.name}"
    >
      View Details
    </a>
  `;

  return card;
};

/* ── Rendering ─────────────────────────────────────────────────────────── */

/**
 * Replaces the grid's content with user cards.
 *
 * @param {HTMLElement}      grid  - The grid container element.
 * @param {Array<Object>}    users - Array of user objects.
 * @returns {void}
 */
const renderUsers = (grid, users) => {
  grid.innerHTML = '';
  const fragment = document.createDocumentFragment();
  users.forEach((user) => fragment.appendChild(createUserCard(user)));
  grid.appendChild(fragment);
};

/* ── Initialisation ────────────────────────────────────────────────────── */

/**
 * Entry point — runs once the DOM is ready.
 * Fetches users and renders them, or shows an error on failure.
 *
 * @returns {Promise<void>}
 */
const init = async () => {
  const grid = document.getElementById('usersGrid');

  // Show spinner while fetching.
  grid.innerHTML = '';
  grid.appendChild(createLoadingEl());

  try {
    const users = await fetchUsers();
    renderUsers(grid, users);
  } catch (error) {
    console.error('[index.js] Failed to load users:', error);
    grid.innerHTML = '';
    grid.appendChild(createErrorEl(error.message));
  }
};

document.addEventListener('DOMContentLoaded', init);
