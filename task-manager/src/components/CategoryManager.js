import { store } from '../store.js';
import { generateId, now } from '../utils.js';

const COLORS = ['#6366f1', '#ec4899', '#f59e0b', '#10b981', '#3b82f6', '#8b5cf6', '#ef4444', '#14b8a6'];

let panel = null;
let backdrop = null;

function closePanel() {
  panel?.remove();
  backdrop?.remove();
  panel = null;
  backdrop = null;
}

export function openCategoryManager() {
  backdrop = document.createElement('div');
  backdrop.className = 'modal-backdrop';
  backdrop.addEventListener('click', closePanel);

  panel = document.createElement('div');
  panel.className = 'modal';
  panel.addEventListener('click', e => e.stopPropagation());

  document.body.appendChild(backdrop);
  document.body.appendChild(panel);
  renderPanel();
}

function renderPanel() {
  const { categories } = store.getState();
  panel.innerHTML = `
    <div class="modal-header">
      <h2>カテゴリ管理</h2>
      <button class="btn-icon close-btn" aria-label="閉じる">✕</button>
    </div>
    <div class="modal-body">
      <div id="cat-list"></div>
      <div class="cat-add-form">
        <input id="cat-name-input" type="text" placeholder="新しいカテゴリ名" maxlength="20" />
        <div class="color-picker" id="color-picker"></div>
        <button class="btn primary" id="cat-add-btn">追加</button>
      </div>
    </div>
    <div class="modal-footer">
      <button class="btn secondary close-btn">閉じる</button>
    </div>
  `;

  panel.querySelectorAll('.close-btn').forEach(b => b.addEventListener('click', closePanel));

  // Color picker
  let selectedColor = COLORS[0];
  const colorPicker = panel.querySelector('#color-picker');
  COLORS.forEach(color => {
    const swatch = document.createElement('button');
    swatch.className = `color-swatch ${color === selectedColor ? 'selected' : ''}`;
    swatch.style.background = color;
    swatch.title = color;
    swatch.addEventListener('click', () => {
      selectedColor = color;
      colorPicker.querySelectorAll('.color-swatch').forEach(s => s.classList.remove('selected'));
      swatch.classList.add('selected');
    });
    colorPicker.appendChild(swatch);
  });

  // Existing categories
  const list = panel.querySelector('#cat-list');
  if (categories.length === 0) {
    list.innerHTML = '<p class="empty-state" style="margin:0 0 1rem">カテゴリがありません。</p>';
  } else {
    categories.forEach(cat => {
      const row = document.createElement('div');
      row.className = 'cat-row';
      row.innerHTML = `
        <span class="cat-dot" style="background:${cat.color}"></span>
        <span class="cat-row-name">${escHtml(cat.name)}</span>
        <button class="btn-icon danger cat-del" data-id="${cat.id}" title="削除"><i data-lucide="trash-2"></i></button>
      `;
      row.querySelector('.cat-del').addEventListener('click', () => {
        if (confirm(`「${cat.name}」を削除しますか？（このカテゴリのタスクからは外れます）`)) {
          store.deleteCategory(cat.id);
          renderPanel();
        }
      });
      list.appendChild(row);
    });
  }

  if (window.lucide) window.lucide.createIcons();

  // Add
  panel.querySelector('#cat-add-btn').addEventListener('click', () => {
    const name = panel.querySelector('#cat-name-input').value.trim();
    if (!name) return;
    store.addCategory({ id: generateId(), name, color: selectedColor, createdAt: now() });
    renderPanel();
  });
  panel.querySelector('#cat-name-input').addEventListener('keydown', e => {
    if (e.key === 'Enter') panel.querySelector('#cat-add-btn').click();
  });
}

function escHtml(str) {
  return String(str).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}
