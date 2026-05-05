import { store } from '../store.js';
import { generateId, now } from '../utils.js';

let modal = null;
let backdrop = null;

function createModal() {
  backdrop = document.createElement('div');
  backdrop.className = 'modal-backdrop';
  backdrop.addEventListener('click', closeModal);

  modal = document.createElement('div');
  modal.className = 'modal';
  modal.addEventListener('click', e => e.stopPropagation());

  document.body.appendChild(backdrop);
  document.body.appendChild(modal);
}

function closeModal() {
  backdrop?.remove();
  modal?.remove();
  backdrop = null;
  modal = null;
}

export function openTaskForm(existing = null) {
  const { categories } = store.getState();
  createModal();

  const isEdit = !!existing;
  const task = existing ?? {
    title: '',
    description: '',
    categoryId: null,
    tags: [],
    statusType: 'checkbox',
  };

  modal.innerHTML = `
    <div class="modal-header">
      <h2>${isEdit ? 'タスクを編集' : '新しいタスク'}</h2>
      <button class="btn-icon close-btn" aria-label="閉じる">✕</button>
    </div>
    <div class="modal-body">
      <label class="field">
        <span>タイトル <span class="required">*</span></span>
        <input id="fm-title" type="text" value="${escHtml(task.title)}" placeholder="タスク名を入力" />
      </label>
      <label class="field">
        <span>説明</span>
        <textarea id="fm-desc" rows="2" placeholder="任意">${escHtml(task.description ?? '')}</textarea>
      </label>
      <div class="field-row">
        <label class="field">
          <span>カテゴリ</span>
          <select id="fm-cat">
            <option value="">なし</option>
            ${categories.map(c => `<option value="${c.id}" ${task.categoryId === c.id ? 'selected' : ''}>${escHtml(c.name)}</option>`).join('')}
          </select>
        </label>
        <label class="field">
          <span>ステータス種別</span>
          <select id="fm-status-type">
            <option value="checkbox" ${task.statusType === 'checkbox' ? 'selected' : ''}>完了/未完了</option>
            <option value="percentage" ${task.statusType === 'percentage' ? 'selected' : ''}>数値 (%)</option>
            <option value="time" ${task.statusType === 'time' ? 'selected' : ''}>時間</option>
          </select>
        </label>
      </div>
      <label class="field">
        <span>タグ <span class="hint">（カンマ区切り）</span></span>
        <input id="fm-tags" type="text" value="${task.tags.join(', ')}" placeholder="例: 仕事, 重要" />
      </label>
    </div>
    <div class="modal-footer">
      <button class="btn secondary" id="fm-cancel">キャンセル</button>
      <button class="btn primary" id="fm-submit">${isEdit ? '保存' : '追加'}</button>
    </div>
  `;

  modal.querySelector('.close-btn').addEventListener('click', closeModal);
  modal.querySelector('#fm-cancel').addEventListener('click', closeModal);
  modal.querySelector('#fm-submit').addEventListener('click', () => {
    const title = modal.querySelector('#fm-title').value.trim();
    if (!title) {
      modal.querySelector('#fm-title').focus();
      return;
    }
    const tags = modal.querySelector('#fm-tags').value
      .split(',').map(t => t.trim()).filter(Boolean);

    const data = {
      title,
      description: modal.querySelector('#fm-desc').value.trim(),
      categoryId: modal.querySelector('#fm-cat').value || null,
      statusType: modal.querySelector('#fm-status-type').value,
      tags,
      updatedAt: now(),
    };

    if (isEdit) {
      store.updateTask(existing.id, data);
    } else {
      store.addTask({ ...data, id: generateId(), checked: false, percentage: 0, timeMinutes: 0, createdAt: now() });
    }
    store.syncTags();
    closeModal();
  });
}

function escHtml(str) {
  return String(str).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
