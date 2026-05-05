const STORAGE_KEY = 'task-manager-data';

const defaultState = {
  tasks: [],
  categories: [],
  tags: [],
};

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? { ...defaultState, ...JSON.parse(raw) } : { ...defaultState };
  } catch {
    return { ...defaultState };
  }
}

function saveState(state) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

let state = loadState();
const listeners = new Set();

function notify() {
  listeners.forEach(fn => fn(state));
}

function setState(updater) {
  state = { ...state, ...updater(state) };
  saveState(state);
  notify();
}

export const store = {
  getState() {
    return state;
  },

  subscribe(fn) {
    listeners.add(fn);
    return () => listeners.delete(fn);
  },

  // Tasks
  addTask(task) {
    setState(s => ({ tasks: [...s.tasks, task] }));
  },
  updateTask(id, patch) {
    setState(s => ({
      tasks: s.tasks.map(t => t.id === id ? { ...t, ...patch } : t),
    }));
  },
  deleteTask(id) {
    setState(s => ({ tasks: s.tasks.filter(t => t.id !== id) }));
  },

  // Categories
  addCategory(cat) {
    setState(s => ({ categories: [...s.categories, cat] }));
  },
  updateCategory(id, patch) {
    setState(s => ({
      categories: s.categories.map(c => c.id === id ? { ...c, ...patch } : c),
    }));
  },
  deleteCategory(id) {
    setState(s => ({
      categories: s.categories.filter(c => c.id !== id),
      tasks: s.tasks.map(t => t.categoryId === id ? { ...t, categoryId: null } : t),
    }));
  },

  // Tags
  syncTags() {
    setState(s => {
      const all = new Set(s.tasks.flatMap(t => t.tags));
      return { tags: [...all] };
    });
  },
};
