import { store } from '../store.js';
import { openTaskForm } from './TaskForm.js';
import { renderStatusDisplay, renderStatusInput } from './StatusInput.js';
import { now } from '../utils.js';

export function renderTaskList(container, filter) {
  const { tasks, categories } = store.getState();
  container.innerHTML = '';

  const visible = tasks.filter(t => {
    if (filter.categoryId && t.categoryId !== filter.categoryId) return false;
    if (filter.tag && !t.tags.includes(filter.tag)) return false;
    return true;
  });

  if (visible.length === 0) {
    const empty = document.createElement('p');
    empty.className = 'empty-state';
    empty.textContent = 'タスクがありません。「＋ 追加」から作成しましょう。';
    container.appendChild(empty);
    return;
  }

  visible.forEach(task => {
    const cat = categories.find(c => c.id === task.categoryId);
    const item = document.createElement('div');
    item.className = `task-item ${task.statusType === 'checkbox' && task.checked ? 'completed' : ''}`;
    item.dataset.id = task.id;

    // Left: inline status control
    const statusWrap = document.createElement('div');
    statusWrap.className = 'task-status';
    const statusEl = renderStatusInput(task, patch => {
      store.updateTask(task.id, { ...patch, updatedAt: now() });
    });
    statusWrap.appendChild(statusEl);

    // Center: info
    const info = document.createElement('div');
    info.className = 'task-info';

    const titleRow = document.createElement('div');
    titleRow.className = 'task-title-row';

    const title = document.createElement('span');
    title.className = 'task-title';
    title.textContent = task.title;
    titleRow.appendChild(title);

    if (cat) {
      const catBadge = document.createElement('span');
      catBadge.className = 'cat-badge';
      catBadge.style.setProperty('--cat-color', cat.color);
      catBadge.textContent = cat.name;
      titleRow.appendChild(catBadge);
    }

    info.appendChild(titleRow);

    if (task.tags.length > 0) {
      const tagsEl = document.createElement('div');
      tagsEl.className = 'task-tags';
      task.tags.forEach(tag => {
        const t = document.createElement('span');
        t.className = 'tag';
        t.textContent = `#${tag}`;
        tagsEl.appendChild(t);
      });
      info.appendChild(tagsEl);
    }

    if (task.description) {
      const desc = document.createElement('p');
      desc.className = 'task-desc';
      desc.textContent = task.description;
      info.appendChild(desc);
    }

    // Right: actions
    const actions = document.createElement('div');
    actions.className = 'task-actions';

    const editBtn = document.createElement('button');
    editBtn.className = 'btn-icon';
    editBtn.title = '編集';
    editBtn.innerHTML = '<i data-lucide="pencil"></i>';
    editBtn.addEventListener('click', () => openTaskForm(task));

    const delBtn = document.createElement('button');
    delBtn.className = 'btn-icon danger';
    delBtn.title = '削除';
    delBtn.innerHTML = '<i data-lucide="trash-2"></i>';
    delBtn.addEventListener('click', () => {
      if (confirm(`「${task.title}」を削除しますか？`)) {
        store.deleteTask(task.id);
        store.syncTags();
      }
    });

    actions.appendChild(editBtn);
    actions.appendChild(delBtn);

    item.appendChild(statusWrap);
    item.appendChild(info);
    item.appendChild(actions);
    container.appendChild(item);
  });

  // Re-render lucide icons
  if (window.lucide) window.lucide.createIcons();
}
