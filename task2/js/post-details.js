/**
 * @fileoverview post-details.js — Post detail page
 * @description Reads ?id=<postId> from the URL, then fetches the post
 *   and its comments in parallel from JSONPlaceholder.
 *
 *   Layout:
 *   - Post info card at the top of the page (all fields: id, userId, title, body).
 *   - Comments section below, rendered in a 4-column responsive grid.
 *
 * Okten School JS Exam · Task 2
 */

'use strict';

/** Base URL for the JSONPlaceholder REST API. @type {string} */
const API_BASE = 'https://jsonplaceholder.typicode.com';

/* ── URL Helpers ───────────────────────────────────────────────────────── */

/**
 * Returns the value of a URL query-string parameter.
 *
 * @param {string} name - Parameter name.
 * @returns {string|null}
 */
const getQueryParam = (name) =>
  new URLSearchParams(window.location.search).get(name);

/* ── Data Fetching ─────────────────────────────────────────────────────── */

/**
 * Fetches a single post by ID.
 *
 * @param {string|number} postId
 * @returns {Promise<Object>} Post object { id, userId, title, body }.
 * @throws {Error}
 */
const fetchPost = async (postId) => {
  const response = await fetch(`${API_BASE}/posts/${postId}`);
  if (!response.ok) {
    throw new Error(`Could not load post #${postId} (HTTP ${response.status})`);
  }
  return response.json();
};

/**
 * Fetches all comments for a post.
 *
 * @param {string|number} postId
 * @returns {Promise<Array<Object>>} Array of comment objects.
 * @throws {Error}
 */
const fetchComments = async (postId) => {
  const response = await fetch(`${API_BASE}/posts/${postId}/comments`);
  if (!response.ok) {
    throw new Error(`Could not load comments for post #${postId} (HTTP ${response.status})`);
  }
  return response.json();
};

/* ── DOM Builders ──────────────────────────────────────────────────────── */

/**
 * Creates a detail row with a label on the left and content on the right.
 *
 * @param {string} label       - Field label.
 * @param {string} valueHtml   - Inner HTML for the value cell.
 * @param {string} [extraClass=''] - Optional extra class on the row.
 * @returns {HTMLDivElement}
 */
const createDetailRow = (label, valueHtml, extraClass = '') => {
  const row = document.createElement('div');
  row.className = `detail-row${extraClass ? ` ${extraClass}` : ''}`;
  row.innerHTML = `
    <span class="detail-label">${label}</span>
    <span class="detail-value">${valueHtml}</span>
  `;
  return row;
};

/**
 * Builds the post detail card containing all post fields.
 *
 * @param {{id: number, userId: number, title: string, body: string}} post
 * @returns {HTMLDivElement}
 */
const buildPostDetailCard = (post) => {
  const card = document.createElement('div');
  card.className = 'post-detail-card';

  card.appendChild(createDetailRow('Post ID', String(post.id)));
  card.appendChild(createDetailRow('User ID', String(post.userId)));
  card.appendChild(createDetailRow('Title', post.title));
  card.appendChild(createDetailRow(
    'Body',
    `<p class="post-body-text">${post.body}</p>`,
    'post-body-row'
  ));

  return card;
};

/**
 * Builds a comment card element.
 *
 * @param {{id: number, name: string, email: string, body: string}} comment
 * @returns {HTMLElement} <article> comment card.
 */
const createCommentCard = (comment) => {
  const card = document.createElement('article');
  card.className = 'comment-card';
  card.innerHTML = `
    <span class="comment-id">#${comment.id}</span>
    <h3 class="comment-name">${comment.name}</h3>
    <a href="mailto:${comment.email}" class="comment-email">${comment.email}</a>
    <p class="comment-body">${comment.body}</p>
  `;
  return card;
};

/* ── Rendering ─────────────────────────────────────────────────────────── */

/**
 * Populates the #postInfo section with the post detail card.
 *
 * @param {Object} post
 * @returns {void}
 */
const renderPostDetails = (post) => {
  const container = document.getElementById('postInfo');
  container.innerHTML = '';
  container.appendChild(buildPostDetailCard(post));
};

/**
 * Populates the #commentsGrid with comment cards.
 *
 * @param {Array<Object>} comments
 * @returns {void}
 */
const renderComments = (comments) => {
  const grid = document.getElementById('commentsGrid');
  grid.innerHTML = '';

  if (comments.length === 0) {
    grid.innerHTML = '<p>No comments for this post.</p>';
    return;
  }

  const fragment = document.createDocumentFragment();
  comments.forEach((comment) => fragment.appendChild(createCommentCard(comment)));
  grid.appendChild(fragment);
};

/* ── Initialisation ────────────────────────────────────────────────────── */

/**
 * Entry point — resolves post ID from URL, fetches post + comments in
 * parallel, then renders both sections.
 *
 * @returns {Promise<void>}
 */
const init = async () => {
  const postId = getQueryParam('id');

  if (!postId) {
    document.getElementById('postInfo').innerHTML =
      '<div class="error">No post ID found in the URL. Please go back and select a post.</div>';
    return;
  }

  // Show loading indicators in both sections while fetching.
  document.getElementById('postInfo').innerHTML =
    '<div class="loading">Loading post… <div class="spinner"></div></div>';
  document.getElementById('commentsGrid').innerHTML =
    '<div class="loading">Loading comments… <div class="spinner"></div></div>';

  try {
    // Fetch post and comments concurrently to minimise wait time.
    const [post, comments] = await Promise.all([
      fetchPost(postId),
      fetchComments(postId),
    ]);

    document.title = `Post #${post.id} — Post Details`;
    document.getElementById('pageTitle').textContent = `Post #${post.id}`;

    renderPostDetails(post);
    renderComments(comments);

  } catch (error) {
    console.error('[post-details.js] Failed to load post data:', error);
    document.getElementById('postInfo').innerHTML =
      `<div class="error">Error: ${error.message}</div>`;
    document.getElementById('commentsGrid').innerHTML = '';
  }
};

document.addEventListener('DOMContentLoaded', init);
