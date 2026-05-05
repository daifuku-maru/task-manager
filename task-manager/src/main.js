import { store } from './store.js';
import { renderTaskList } from './components/TaskList.js';
import { renderFilterBar } from './components/FilterBar.js';
import { openTaskForm } from './components/TaskForm.js';
import { openCategoryManager } from './components/CategoryManager.js';

let filter = { categoryId: null, tag: null };

const taskListEl = document.getElementById('task-list');
const filterBarEl = document.getElementById('filter-bar');
const taskCountEl = document.getElementById('task-count');

function render() {
  renderFilterBar(filterBarEl, filter, newFilter => {
    filter = newFilter;
    render();
  });
  renderTaskList(taskListEl, filter);
  updateCount();
}

function updateCount() {
  const { tasks } = store.getState();
  const done = tasks.filter(t => t.statusType === 'checkbox' && t.checked).length;
  taskCountEl.textContent = `${tasks.length} タスク（完了: ${done}）`;
}

document.getElementById('add-task-btn').addEventListener('click', () => {
  openTaskForm();
});

document.getElementById('manage-cat-btn').addEventListener('click', () => {
  openCategoryManager();
});

store.subscribe(() => render());

render();
