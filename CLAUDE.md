# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Running the App

No build step required. Open `task-manager/index.html` directly in a browser.

- **Standalone version**: `task-manager/index.html` — fully self-contained, all logic inline
- **Modular version**: `task-manager/src/` — ES6 modules; serve with a local HTTP server (e.g. `npx serve task-manager` or VS Code Live Server) since ES modules don't load over `file://`

## Architecture

The app is a vanilla JS task manager (Japanese UI) using localStorage for persistence. No framework, no build tool, no dependencies except Lucide icons (CDN) in the modular version.

### Two parallel implementations

| File | Description |
|------|-------------|
| `task-manager/index.html` | Original all-in-one implementation |
| `task-manager/src/` | Refactored modular version split into components |

Both share the same data schema and localStorage key (`task-manager-data`).

### Modular version layout (`task-manager/src/`)

- **`store.js`** — Central reactive store. Wraps localStorage. All state mutations go through here; components subscribe via listeners.
- **`main.js`** — App entry point. Wires up components and filter state.
- **`utils.js`** — `generateId()`, `formatTime()`, `parseTime()`, `now()`
- **`components/TaskList.js`** — Renders task items; edit/delete actions
- **`components/TaskForm.js`** — Create/edit modal
- **`components/CategoryManager.js`** — Category CRUD modal
- **`components/FilterBar.js`** — Category and tag filter pills
- **`components/StatusInput.js`** — Status controls (checkbox / percentage slider / HH:MM time input)

### Data model

```js
// Task
{ id, title, description, categoryId, tags: [],
  statusType: 'checkbox'|'percentage'|'time',
  checked, percentage, timeMinutes,
  createdAt, updatedAt }

// Category
{ id, name, color, createdAt }
```

### Key patterns

- **Reactive store**: pub/sub — mutate via store functions, UI re-renders on subscription callbacks
- **Component functions**: each component exports a function that creates/returns a DOM element; stateless
- **HTML escaping**: user content is escaped before being inserted as innerHTML to prevent XSS
