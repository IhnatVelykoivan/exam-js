# JavaScript Control Work

Vanilla JS · HTML · CSS — no frameworks, no libraries.
Two independent tasks, each in its own folder.

---

## Task 1 — Name/Value Pair Manager

**`task1/index.html`** — open directly in browser, no server needed.

**What it does:**
- Add name/value pairs to a list via text input
- Format: `Name = Value` (alphanumeric only, spaces around `=` are ignored)
- Invalid input is rejected with an error message
- Sort the list ascending by Name or by Value
- Select one or more items (Ctrl+click) and delete them
- Enter key triggers Add

**Files:**
```
task1/
├── index.html
├── style.css
└── app.js
```

---

## Task 2 — JSONPlaceholder Multi-page App

**`task2/index.html`** — requires internet (fetches from `jsonplaceholder.typicode.com`).

**Pages:**

| Page | URL param | What's shown |
|---|---|---|
| `index.html` | — | All 10 users, 2 per row. Click "View Details" to go deeper. |
| `user-details.html` | `?id=<userId>` | Full user info (all fields). Button loads user's posts (5 per row). |
| `post-details.html` | `?id=<postId>` | Full post info + all comments (4 per row). |

**Files:**
```
task2/
├── index.html
├── user-details.html
├── post-details.html
├── css/style.css
└── js/
    ├── index.js
    ├── user-details.js
    └── post-details.js
```

---

## Quick smoke test
1. `task1/index.html` → add `Hello = World` → sort → delete
2. `task2/index.html` → pick a user → load posts → open a post → check comments
