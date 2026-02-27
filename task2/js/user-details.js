/**
 * @fileoverview user-details.js — User detail page
 * @description Reads ?id=<userId> from the URL, fetches the user's full
 *   profile from JSONPlaceholder, and renders all fields.
 *
 *   A "Posts of Current User" button (90 % wide, centred) fetches and
 *   displays the user's posts in a 5-column grid on click. Each post
 *   card links to post-details.html?id=<postId>.
 *
 * Okten School JS Exam · Task 2
 */

'use strict';

/** Base URL for the JSONPlaceholder REST API. @type {string} */
const API_BASE = 'https://jsonplaceholder.typicode.com';

/* ── URL Helpers ───────────────────────────────────────────────────────── */

/**
 * Returns the value of a query-string parameter from the current URL.
 *
 * @param {string} name - Parameter name (e.g. "id").
 * @returns {string|null} Value or null if absent.
 */
const getQueryParam = (name) =>
  new URLSearchParams(window.location.search).get(name);

/* ── Data Fetching ─────────────────────────────────────────────────────── */

/**
 * Fetches a single user by ID.
 *
 * @param {string|number} userId
 * @returns {Promise<Object>} Full user object.
 * @throws {Error}
 */
const fetchUser = async (userId) => {
  const response = await fetch(`${API_BASE}/users/${userId}`);
  if (!response.ok) {
    throw new Error(`Could not load user #${userId} (HTTP ${response.status})`);
  }
  return response.json();
};

/**
 * Fetches all posts authored by a given user.
 *
 * @param {string|number} userId
 * @returns {Promise<Array<Object>>} Array of post objects.
 * @throws {Error}
 */
const fetchUserPosts = async (userId) => {
  const response = await fetch(`${API_BASE}/users/${userId}/posts`);
  if (!response.ok) {
    throw new Error(`Could not load posts for user #${userId} (HTTP ${response.status})`);
  }
  return response.json();
};

/* ── DOM Builders ──────────────────────────────────────────────────────── */

/**
 * Creates a single detail row (label + value).
 *
 * @param {string} label - Field name shown on the left.
 * @param {string} value - HTML string (or plain text) shown on the right.
 * @returns {HTMLDivElement}
 */
const createDetailRow = (label, value) => {
  const row = document.createElement('div');
  row.className = 'detail-row';
  row.innerHTML = `
    <span class="detail-label">${label}</span>
    <span class="detail-value">${value}</span>
  `;
  return row;
};

/**
 * Creates a small sub-section title element.
 *
 * @param {string} text - Section heading.
 * @returns {HTMLParagraphElement}
 */
const createSectionTitle = (text) => {
  const p = document.createElement('p');
  p.className = 'detail-section-title';
  p.textContent = text;
  return p;
};

/**
 * Renders a <div class="detail-section"> wrapper.
 *
 * @param {string}      title    - Sub-section heading.
 * @param {HTMLElement[]} rows   - Row elements to append.
 * @returns {HTMLDivElement}
 */
const createDetailSection = (title, rows) => {
  const section = document.createElement('div');
  section.className = 'detail-section';
  section.appendChild(createSectionTitle(title));
  rows.forEach((row) => section.appendChild(row));
  return section;
};

/**
 * Builds and returns the full user detail card DOM tree.
 * All fields from the JSONPlaceholder user object are included:
 *   id, name, username, email, phone, website, address (+ geo), company.
 *
 * @param {Object} user - Complete user object from the API.
 * @returns {HTMLDivElement} The filled card element.
 */
const buildUserDetailCard = (user) => {
  const card = document.createElement('div');
  card.className = 'user-detail-card';

  // ── Top-level fields ───────────────────────────────────────────────────
  card.appendChild(createDetailRow('ID',       String(user.id)));
  card.appendChild(createDetailRow('Name',     user.name));
  card.appendChild(createDetailRow('Username', user.username));
  card.appendChild(createDetailRow('Email',
    `<a href="mailto:${user.email}">${user.email}</a>`
  ));
  card.appendChild(createDetailRow('Phone',   user.phone));
  card.appendChild(createDetailRow('Website',
    `<a href="https://${user.website}" target="_blank" rel="noopener">${user.website}</a>`
  ));

  // ── Address sub-section ────────────────────────────────────────────────
  const { address } = user;
  card.appendChild(createDetailSection('Address', [
    createDetailRow('Street',  address.street),
    createDetailRow('Suite',   address.suite),
    createDetailRow('City',    address.city),
    createDetailRow('Zipcode', address.zipcode),
    createDetailRow('Geo',     `Lat: ${address.geo.lat}, Lng: ${address.geo.lng}`),
  ]));

  // ── Company sub-section ────────────────────────────────────────────────
  const { company } = user;
  card.appendChild(createDetailSection('Company', [
    createDetailRow('Name',         company.name),
    createDetailRow('Catch Phrase', company.catchPhrase),
    createDetailRow('BS',           company.bs),
  ]));

  return card;
};

/**
 * Builds a post card element for the posts grid.
 *
 * @param {{id: number, title: string}} post
 * @returns {HTMLElement} <article> card.
 */
const createPostCard = (post) => {
  const card = document.createElement('article');
  card.className = 'post-card';
  card.innerHTML = `
    <span class="post-id">#${post.id}</span>
    <h3 class="post-title">${post.title}</h3>
    <a
      href="post-details.html?id=${post.id}"
      class="details-btn"
      aria-label="Read full post #${post.id}"
    >
      Read Post
    </a>
  `;
  return card;
};

/* ── Rendering ─────────────────────────────────────────────────────────── */

/**
 * Populates the #userInfo section with the user detail card.
 *
 * @param {Object} user
 * @returns {void}
 */
const renderUserDetails = (user) => {
  const container = document.getElementById('userInfo');
  container.innerHTML = '';
  container.appendChild(buildUserDetailCard(user));
};

/**
 * Populates the #postsGrid with post cards and reveals the section.
 *
 * @param {Array<Object>} posts
 * @returns {void}
 */
const renderPosts = (posts) => {
  const grid = document.getElementById('postsGrid');
  grid.innerHTML = '';

  if (posts.length === 0) {
    grid.innerHTML = '<p class="error">This user has no posts.</p>';
    return;
  }

  const fragment = document.createDocumentFragment();
  posts.forEach((post) => fragment.appendChild(createPostCard(post)));
  grid.appendChild(fragment);

  document.getElementById('postsSection').style.display = 'block';
};

/* ── Event Handlers ────────────────────────────────────────────────────── */

/**
 * Handles click on the "Posts of Current User" button.
 * Fetches posts, then either renders them or shows an error.
 *
 * @param {string|number} userId
 * @returns {Promise<void>}
 */
const handleShowPosts = async (userId) => {
  const btn  = document.getElementById('showPostsBtn');
  const grid = document.getElementById('postsGrid');

  // Prevent double-click while loading.
  btn.disabled    = true;
  btn.textContent = 'Loading posts…';
  document.getElementById('postsSection').style.display = 'block';
  grid.innerHTML  = '<div class="loading">Loading posts… <div class="spinner"></div></div>';

  try {
    const posts = await fetchUserPosts(userId);
    renderPosts(posts);
    btn.textContent = `Posts of Current User (${posts.length})`;
    // Prevent re-fetching on subsequent clicks by removing the listener.
    btn.replaceWith(btn.cloneNode(true)); // removes all listeners
    document.getElementById('showPostsBtn').textContent = `Posts of Current User (${posts.length})`;
    document.getElementById('showPostsBtn').disabled = true;
  } catch (error) {
    console.error('[user-details.js] Failed to load posts:', error);
    grid.innerHTML   = `<div class="error">Error: ${error.message}</div>`;
    btn.disabled     = false;
    btn.textContent  = 'Posts of Current User (retry)';
  }
};

/* ── Initialisation ────────────────────────────────────────────────────── */

/**
 * Entry point — resolves user ID from URL, fetches and renders the user.
 *
 * @returns {Promise<void>}
 */
const init = async () => {
  const userId = getQueryParam('id');

  if (!userId) {
    document.getElementById('userInfo').innerHTML =
      '<div class="error">No user ID found in the URL. Please go back and select a user.</div>';
    return;
  }

  try {
    const user = await fetchUser(userId);

    // Update page title to the user's name for context.
    document.title = `${user.name} — User Details`;
    document.getElementById('pageTitle').textContent = user.name;

    renderUserDetails(user);

    // Bind the posts button now that we know the userId.
    document.getElementById('showPostsBtn')
      .addEventListener('click', () => handleShowPosts(userId));

  } catch (error) {
    console.error('[user-details.js] Failed to load user:', error);
    document.getElementById('userInfo').innerHTML =
      `<div class="error">Error: ${error.message}</div>`;
  }
};

document.addEventListener('DOMContentLoaded', init);
